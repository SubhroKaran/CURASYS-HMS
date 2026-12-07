import express from 'express';
import { GoogleGenAI } from '@google/genai';
import Department from '../models/Department.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

const getAiClient = () => new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Automatically tries primary model and falls back if a temporary 503 traffic spike occurs
const generateWithFallback = async (prompt) => {
    const ai = getAiClient();
    const models = ['gemini-3.5-flash-lite', 'gemini-3.5-flash'];
    let lastError;

    for (const model of models) {
        try {
            return await ai.models.generateContent({ model, contents: prompt });
        } catch (err) {
            lastError = err;
            // Only retry on temporary 503/429 overload errors
            if (!err.message?.includes('503') && !err.message?.includes('429')) {
                throw err;
            }
        }
    }
    throw lastError;
};

router.use(protect);

// 1. Patient Symptom Triage & Department Recommender
// POST /api/ai/triage
router.post('/triage', authorizeRoles('patient', 'staff', 'admin'), async (req, res) => {
    try {
        const { symptoms } = req.body;
        if (!symptoms || symptoms.trim().length < 3) {
            return res.status(400).json({ message: 'Please describe your symptoms in a bit more detail.' });
        }

        const departments = await Department.find({ isActive: true }).select('name description');
        const deptNames = departments.map((d) => d.name).join(', ') || 'General Medicine';

        const prompt = `
You are CURASYS AI, a hospital symptom triage assistant.
Available hospital departments: [${deptNames}].
Patient symptoms: "${symptoms}"

Respond strictly in valid JSON format with these exact keys (no markdown backticks):
{
  "recommendedDepartment": "Best matching department name from the available list (or General Medicine)",
  "urgencyLevel": "Low | Moderate | High | Emergency",
  "summary": "2-sentence plain-English explanation of possible causes",
  "precautions": ["Safe precaution 1", "Safe precaution 2"],
  "disclaimer": "AI triage is for guidance only and is not a medical diagnosis."
}`;

        const response = await generateWithFallback(prompt);
        const cleaned = response.text.replace(/```json|```/g, '').trim();
        res.status(200).json(JSON.parse(cleaned));
    } catch (error) {
        console.error('AI Triage Error:', error.message);
        res.status(503).json({ message: 'AI Triage is experiencing high traffic. Please try again in a few seconds.' });
    }
});

// 2. Doctor Clinical Co-Pilot (Allergy-Safe Prescription Suggestions)
// POST /api/ai/clinical-assist
router.post('/clinical-assist', authorizeRoles('doctor'), async (req, res) => {
    try {
        const { symptoms, allergies, gender, bloodGroup } = req.body;
        if (!symptoms) {
            return res.status(400).json({ message: 'Patient symptoms/complaint is required.' });
        }

        const allergyList = allergies?.length > 0 ? allergies.join(', ') : 'None reported';

        const prompt = `
You are a clinical decision-support assistant for a licensed physician at CURASYS Hospital.
Patient Profile: Gender=${gender || 'Unknown'}, Blood Group=${bloodGroup || 'Unknown'}, Known Allergies=[${allergyList}].
Chief Complaint / Symptoms: "${symptoms}"

CRITICAL SAFETY RULE: Do NOT suggest any medication that conflicts with the patient's Known Allergies.

Respond strictly in valid JSON format with these exact keys (no markdown backticks):
{
  "suggestedDiagnosis": "Most likely provisional diagnosis",
  "suggestedMedicines": [
    { "name": "Generic Drug Name", "dosage": "e.g., 500mg", "frequency": "1-0-1 after food", "duration": "5 days" }
  ],
  "recommendedLabTests": ["Test 1", "Test 2"],
  "clinicalNotes": "Brief dietary/lifestyle advice and allergy safety confirmation"
}`;

        const response = await generateWithFallback(prompt);
        const cleaned = response.text.replace(/```json|```/g, '').trim();
        res.status(200).json(JSON.parse(cleaned));
    } catch (error) {
        console.error('AI Clinical Assist Error:', error.message);
        res.status(503).json({ message: 'AI Clinical Co-Pilot is experiencing high traffic. Please try again in a few seconds.' });
    }
});

export default router;
