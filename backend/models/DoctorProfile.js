
// import mongoose from 'mongoose';

// const doctorSchema = new mongoose.Schema({

//     name: {
//         type: String,
//         required: true,
//         trim: true
//     },

//     email: {
//         type: String,
//         required: true,
//         unique: true,
//         lowercase: true
//     },

//     specialization: {
//         type: String,
//         required: true
//     },

//     qualification: {
//         type: String,
//         required: true
//     },

//     experience: {
//         type: Number,
//         required: true,
//         min: 0
//     },

//     department: {
//         type: String,
//         required: true
//     },

//     consultationFee: {
//         type: Number,
//         required: true,
//         min: 0
//     },

//     availability: {
//         type: String,
//         enum: ['Available', 'Unavailable'],
//         default: 'Available'
//     },

//     userId: {
//         type: mongoose.Schema.Types.ObjectId,
//         ref: 'User'
//     }

// }, { timestamps: true });

// const Doctor = mongoose.model('Doctor', doctorSchema);

// export default Doctor;



import mongoose from 'mongoose';

const doctorProfileSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    department: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Department',
        required: true
    },
    specialization: {
        type: String,
        required: true,
        trim: true
    },
    consultationFee: {
        type: Number,
        required: true,
        min: 0
    },
    experienceYears: {
        type: Number,
        default: 0
    },
    availableDays: [{
        type: String,
        enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    }]
}, { timestamps: true });

const DoctorProfile = mongoose.model('DoctorProfile', doctorProfileSchema);
export default DoctorProfile;
