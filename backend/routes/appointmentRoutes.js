import express from 'express';
import Appointment from '../models/Appointment.js';
import DoctorProfile from '../models/DoctorProfile.js';
import Department from '../models/Department.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// All appointment routes require a valid login token
router.use(protect);

// 1. Browse Active Departments & Doctors (Optional filter: ?department=DEPT_ID)
// GET /api/appointments/doctors
router.get('/doctors', async (req, res) => {
    try {
        const filter = {};
        if (req.query.department) filter.department = req.query.department;

        const doctors = await DoctorProfile.find(filter)
            .populate({
                path: 'user',
                select: 'name email phone isActive',
                match: { isActive: true }
            })
            .populate('department', 'name description');

        // Filter out any doctors whose base User account was deactivated
        const activeDoctors = doctors.filter((doc) => doc.user !== null);
        res.status(200).json(activeDoctors);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 2. Book an Appointment (Patient books for self; Staff/Admin passes patientId)
// POST /api/appointments
router.post('/', authorizeRoles('patient', 'staff', 'admin'), async (req, res) => {
    try {
        const { patientId, doctorId, appointmentDate, timeSlot, reason } = req.body;

        // Determine which patient is being booked
        const targetPatientId = req.user.role === 'patient' ? req.user._id : patientId;
        if (!targetPatientId) {
            return res.status(400).json({ message: 'patientId is required when booking as staff/admin' });
        }

        if (!doctorId || !appointmentDate || !timeSlot) {
            return res.status(400).json({ message: 'doctorId, appointmentDate, and timeSlot are required' });
        }

        // Fetch DoctorProfile to verify doctor exists and grab department + consultationFee
        const doctorProfile = await DoctorProfile.findOne({ user: doctorId }).populate('user', 'isActive');
        if (!doctorProfile || !doctorProfile.user?.isActive) {
            return res.status(404).json({ message: 'Doctor not found or inactive' });
        }

        // Normalize date to midnight UTC so same-day slot duplicate check works cleanly
        const normalizedDate = new Date(appointmentDate);
        normalizedDate.setUTCHours(0, 0, 0, 0);

        const appointment = await Appointment.create({
            patient: targetPatientId,
            doctor: doctorId,
            department: doctorProfile.department,
            appointmentDate: normalizedDate,
            timeSlot,
            reason,
            consultationFee: doctorProfile.consultationFee
        });

        res.status(201).json({
            message: 'Appointment booked successfully',
            appointment
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: 'This time slot is already booked for the selected doctor' });
        }
        res.status(400).json({ message: error.message });
    }
});

// 3. View Appointments (Automatically scoped by user role!)
// GET /api/appointments
router.get('/', async (req, res) => {
    try {
        const filter = {};

        if (req.user.role === 'patient') {
            filter.patient = req.user._id;
        } else if (req.user.role === 'doctor') {
            filter.doctor = req.user._id;
        }
        // 'staff' and 'admin' see all appointments (optional status filter: ?status=scheduled)
        if (req.query.status) filter.status = req.query.status;

        const appointments = await Appointment.find(filter)
            .populate('patient', 'name email phone')
            .populate('doctor', 'name email phone')
            .populate('department', 'name')
            .sort({ appointmentDate: 1, timeSlot: 1 });

        res.status(200).json(appointments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 4. Update Appointment Status / Payment (Check-in, Cancel, Mark Paid)
// PATCH /api/appointments/:id/status
router.patch('/:id/status', async (req, res) => {
    try {
        const { status, paymentStatus } = req.body;
        const appointment = await Appointment.findById(req.params.id);

        if (!appointment) {
            return res.status(404).json({ message: 'Appointment not found' });
        }

        // Patients can only cancel their own appointments
        if (req.user.role === 'patient') {
            if (appointment.patient.toString() !== req.user._id.toString()) {
                return res.status(403).json({ message: 'Not authorized to modify this appointment' });
            }
            if (status && status !== 'cancelled') {
                return res.status(403).json({ message: 'Patients can only cancel appointments' });
            }
        }

        if (status) appointment.status = status;
        if (paymentStatus && ['staff', 'admin'].includes(req.user.role)) {
            appointment.paymentStatus = paymentStatus;
        }

        await appointment.save();
        res.status(200).json({ message: 'Appointment updated', appointment });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

export default router;
