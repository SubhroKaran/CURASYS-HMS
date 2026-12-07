import express from 'express';
import Prescription from '../models/Prescription.js';
import Appointment from '../models/Appointment.js';
import PatientProfile from '../models/PatientProfile.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

// 1. Doctor Creates a Prescription & Marks Appointment Completed
// POST /api/prescriptions
router.post('/', authorizeRoles('doctor'), async (req, res) => {
    try {
        const { appointmentId, diagnosis, medicines, labTestsRecommended, notes, followUpDate } = req.body;

        if (!appointmentId || !diagnosis) {
            return res.status(400).json({ message: 'appointmentId and diagnosis are required' });
        }

        const appointment = await Appointment.findById(appointmentId);
        if (!appointment) {
            return res.status(404).json({ message: 'Appointment not found' });
        }

        // Ensure only the assigned doctor can prescribe for this appointment
        if (appointment.doctor.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'You are not assigned to this appointment' });
        }

        const existingPrescription = await Prescription.findOne({ appointment: appointmentId });
        if (existingPrescription) {
            return res.status(400).json({ message: 'Prescription already exists for this appointment' });
        }

        const prescription = await Prescription.create({
            appointment: appointment._id,
            patient: appointment.patient,
            doctor: req.user._id,
            diagnosis,
            medicines,
            labTestsRecommended,
            notes,
            followUpDate
        });

        // Automatically mark the appointment as completed
        appointment.status = 'completed';
        await appointment.save();

        res.status(201).json({
            message: 'Prescription created and appointment marked completed',
            prescription
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// 2. Get Prescriptions (Scoped automatically: Patient sees theirs, Doctor sees ones they wrote)
// GET /api/prescriptions
router.get('/', authorizeRoles('patient', 'doctor', 'admin'), async (req, res) => {
    try {
        const filter = {};
        if (req.user.role === 'patient') filter.patient = req.user._id;
        if (req.user.role === 'doctor') filter.doctor = req.user._id;

        const prescriptions = await Prescription.find(filter)
            .populate('patient', 'name email phone')
            .populate('doctor', 'name email')
            .populate('appointment', 'appointmentDate timeSlot reason status')
            .sort({ createdAt: -1 });

        res.status(200).json(prescriptions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 3. Doctor Checks Patient Medical Profile & Allergies Before Prescribing
// GET /api/prescriptions/patient-history/:patientId
router.get('/patient-history/:patientId', authorizeRoles('doctor', 'admin'), async (req, res) => {
    try {
        const [profile, pastPrescriptions] = await Promise.all([
            PatientProfile.findOne({ user: req.params.patientId }).populate('user', 'name email phone'),
            Prescription.find({ patient: req.params.patientId })
                .populate('doctor', 'name')
                .sort({ createdAt: -1 })
        ]);

        if (!profile) return res.status(404).json({ message: 'Patient profile not found' });

        res.status(200).json({ profile, pastPrescriptions });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

export default router;
