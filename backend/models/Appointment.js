import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema({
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
    department: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Department',
        required: true
    },
    appointmentDate: {
        type: Date,
        required: true
    },
    timeSlot: {
        type: String,
        required: true,
        trim: true // e.g., "10:00 AM", "10:30 AM"
    },
    reason: {
        type: String,
        trim: true
    },
    status: {
        type: String,
        enum: ['scheduled', 'checked-in', 'completed', 'cancelled'],
        default: 'scheduled'
    },
    consultationFee: {
        type: Number,
        required: true
    },
    paymentStatus: {
        type: String,
        enum: ['pending', 'paid'],
        default: 'pending'
    }
}, { timestamps: true });

// Prevent double-booking the same doctor at the exact same date & time slot
appointmentSchema.index(
    { doctor: 1, appointmentDate: 1, timeSlot: 1 },
    { unique: true, partialFilterExpression: { status: { $ne: 'cancelled' } } }
);

const Appointment = mongoose.model('Appointment', appointmentSchema);
export default Appointment;
