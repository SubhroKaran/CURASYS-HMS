import express from 'express';
import User from '../models/user.js';
import PatientProfile from '../models/PatientProfile.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// Allow both 'staff' (receptionists) and 'admin' to access front-desk routes
router.use(protect, authorizeRoles('staff', 'admin'));

// 1. Register a Walk-In Patient
// POST /api/staff/patients
router.post('/patients', async (req, res) => {
    try {
        const {
            name, email, password, phone,
            dateOfBirth, gender, bloodGroup, address, emergencyContact, allergies
        } = req.body;

        if (!name || !email || !phone || !dateOfBirth || !gender) {
            return res.status(400).json({
                message: 'Name, email, phone, dateOfBirth, and gender are required'
            });
        }

        const userExists = await User.findOne({ email: email.toLowerCase().trim() });
        if (userExists) {
            return res.status(400).json({ message: 'Patient with this email already exists' });
        }

        // If receptionist doesn't set a custom password, default to their 10-digit phone number
        const user = await User.create({
            name,
            email,
            password: password || phone,
            phone,
            role: 'patient'
        });

        try {
            const patientProfile = await PatientProfile.create({
                user: user._id,
                dateOfBirth,
                gender,
                bloodGroup,
                address,
                emergencyContact,
                allergies
            });

            res.status(201).json({
                message: 'Walk-in patient registered successfully',
                patient: {
                    _id: user._id,
                    name: user.name,
                    email: user.email,
                    phone: user.phone,
                    role: user.role
                },
                patientProfile
            });
        } catch (profileError) {
            await User.findByIdAndDelete(user._id);
            return res.status(400).json({ message: profileError.message });
        }
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// 2. Search / List All Patients (Optional query: ?search=rahul or ?search=98765)
// GET /api/staff/patients
router.get('/patients', async (req, res) => {
    try {
        const query = { role: 'patient' };
        if (req.query.search) {
            const searchRegex = new RegExp(req.query.search.trim(), 'i');
            query.$or = [
                { name: searchRegex },
                { email: searchRegex },
                { phone: searchRegex }
            ];
        }

        const patients = await User.find(query).select('-password').sort({ createdAt: -1 });
        res.status(200).json(patients);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

export default router;
