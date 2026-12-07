
// import express from 'express';

// import {
//     registerUser,
//     loginUser
// } from '../controllers/authController.js';

// const router = express.Router();

// // Register a new patient
// router.post('/register', registerUser);

// // Login an existing user
// router.post('/login', loginUser);

// export default router;


import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/user.js';
import PatientProfile from '../models/PatientProfile.js';

const router = express.Router();

// POST /api/auth/register (Public Patient Self-Registration)
router.post('/register', async (req, res) => {
    try {
        const {
            name, email, password, phone,
            dateOfBirth, gender, bloodGroup, address, emergencyContact, allergies
        } = req.body;

        if (!name || !email || !password || !phone || !dateOfBirth || !gender) {
            return res.status(400).json({
                message: 'Name, email, password, phone, dateOfBirth, and gender are required'
            });
        }

        const userExists = await User.findOne({ email: email.toLowerCase().trim() });
        if (userExists) {
            return res.status(400).json({ message: 'Email is already registered' });
        }

        // 1. Create base User strictly as 'patient'
        const user = await User.create({
            name,
            email,
            password,
            phone,
            role: 'patient'
        });

        // 2. Create linked PatientProfile (rollback User if profile validation fails)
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

            const token = jwt.sign(
                { id: user._id, role: user.role },
                process.env.JWT_SECRET,
                { expiresIn: '1d' }
            );

            res.status(201).json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                patientProfile,
                token
            });
        } catch (profileError) {
            await User.findByIdAndDelete(user._id);
            return res.status(400).json({ message: profileError.message });
        }
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// POST /api/auth/login (Universal Login for Admin, Doctor, Staff, Patient)
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Please provide both email and password' });
        }

        const user = await User.findOne({ email: email.toLowerCase().trim() });
        if (!user || !(await user.matchPassword(password))) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        if (!user.isActive) {
            return res.status(403).json({ message: 'Your account has been deactivated. Contact Admin.' });
        }

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.status(200).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

export default router;
