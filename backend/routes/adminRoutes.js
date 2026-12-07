import express from 'express';
import User from '../models/user.js';
import Department from '../models/Department.js';
import DoctorProfile from '../models/DoctorProfile.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// Apply security guard to ALL routes in this file: must be logged in AND have role 'admin'
router.use(protect, authorizeRoles('admin'));

// 1. Create a Hospital Department
// POST /api/admin/departments
router.post('/departments', async (req, res) => {
    try {
        const { name, description } = req.body;
        if (!name) return res.status(400).json({ message: 'Department name is required' });

        const exists = await Department.findOne({ name: { $regex: new RegExp(`^${name.trim()}$`, 'i') } });
        if (exists) return res.status(400).json({ message: 'Department already exists' });

        const department = await Department.create({ name, description });
        res.status(201).json(department);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 2. Get All Departments
// GET /api/admin/departments
router.get('/departments', async (req, res) => {
    try {
        const departments = await Department.find().sort({ name: 1 });
        res.status(200).json(departments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 3. Create Staff (Doctor, Front-Desk Staff, or another Admin)
// POST /api/admin/staff
router.post('/staff', async (req, res) => {
    try {
        const {
            name, email, password, phone, role,
            department, specialization, consultationFee, experienceYears, availableDays
        } = req.body;

        if (!['doctor', 'staff', 'admin'].includes(role)) {
            return res.status(400).json({ message: 'Invalid role. Must be doctor, staff, or admin' });
        }

        const userExists = await User.findOne({ email: email?.toLowerCase().trim() });
        if (userExists) return res.status(400).json({ message: 'Email already registered' });

        // Create base User account
        const user = await User.create({ name, email, password, phone, role });

        // If creating a Doctor, also create their linked DoctorProfile
        let doctorProfile = null;
        if (role === 'doctor') {
            if (!department || !specialization || consultationFee === undefined) {
                await User.findByIdAndDelete(user._id); // Rollback user creation if profile fails
                return res.status(400).json({
                    message: 'Department ID, specialization, and consultationFee are required for doctors'
                });
            }

            try {
                doctorProfile = await DoctorProfile.create({
                    user: user._id,
                    department,
                    specialization,
                    consultationFee,
                    experienceYears,
                    availableDays
                });
            } catch (profileError) {
                await User.findByIdAndDelete(user._id); // Rollback if invalid department ID or validation error
                return res.status(400).json({ message: profileError.message });
            }
        }

        res.status(201).json({
            message: `${role} created successfully`,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role
            },
            doctorProfile
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// 4. Get All Staff (Optional filter: GET /api/admin/staff?role=doctor)
// GET /api/admin/staff
router.get('/staff', async (req, res) => {
    try {
        const filter = { role: { $in: ['doctor', 'staff', 'admin'] } };
        if (req.query.role) filter.role = req.query.role;

        const staff = await User.find(filter).select('-password').sort({ createdAt: -1 });
        res.status(200).json(staff);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 5. Activate or Deactivate Staff Account
// PATCH /api/admin/staff/:id/status
router.patch('/staff/:id/status', async (req, res) => {
    try {
        if (req.params.id === req.user._id.toString()) {
            return res.status(400).json({ message: 'You cannot deactivate your own admin account' });
        }

        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        user.isActive = !user.isActive;
        await user.save();

        res.status(200).json({
            message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
            isActive: user.isActive
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 6. Admin Dashboard Analytics
// GET /api/admin/dashboard
router.get('/dashboard', async (req, res) => {
    try {
        const [totalDoctors, totalStaff, totalPatients, totalDepartments] = await Promise.all([
            User.countDocuments({ role: 'doctor', isActive: true }),
            User.countDocuments({ role: 'staff', isActive: true }),
            User.countDocuments({ role: 'patient' }),
            Department.countDocuments({ isActive: true })
        ]);

        res.status(200).json({
            totalDoctors,
            totalStaff,
            totalPatients,
            totalDepartments
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

export default router;
