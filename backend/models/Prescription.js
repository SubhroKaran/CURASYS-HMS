import mongoose from 'mongoose';

const prescriptionSchema = new mongoose.Schema({
    appointment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Appointment',
        required: true,
        unique: true // One prescription per appointment
    },
    patient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    doctor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    diagnosis: {
        type: String,
        required: true,
        trim: true
    },
    medicines: [{
        name: { type: String, required: true, trim: true },
        dosage: { type: String, required: true, trim: true },    // e.g., "500mg"
        frequency: { type: String, required: true, trim: true }, // e.g., "1-0-1 after food"
        duration: { type: String, required: true, trim: true }   // e.g., "5 days"
    }],
    labTestsRecommended: [{
        type: String,
        trim: true
    }],
    notes: {
        type: String,
        trim: true
    },
    followUpDate: {
        type: Date
    }
}, { timestamps: true });

const Prescription = mongoose.model('Prescription', prescriptionSchema);
export default Prescription;
