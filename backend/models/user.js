
// // import mongoose from 'mongoose';

// // const userSchema = new mongoose.Schema({

// //     name: {
// //         type: String,
// //         required: true,
// //         trim: true
// //     },

// //     email: {
// //         type: String,
// //         required: true,
// //         unique: true,
// //         lowercase: true,
// //         trim: true
// //     },

// //     password: {
// //         type: String,
// //         required: true
// //     },

// //     role: {
// //         type: String,
// //         enum: ['admin', 'doctor', 'staff', 'patient'],
// //         required: true
// //     }

// // }, { timestamps: true });

// // const User = mongoose.model('User', userSchema);

// // export default User;

// import mongoose from 'mongoose';
// import bcrypt from 'bcryptjs'; // Used to scramble (hash) passwords before saving them and verify them during login.

// //New Schema in MongoDB
// const userSchema = new mongoose.Schema({
//     name: {
//         type: String,
//         required: true,
//         trim: true
//     },
//     email: {
//         type: String,
//         required: true,
//         unique: true,
//         lowercase: true,
//         trim: true
//     },
//     password: {
//         type: String,
//         required: true
//     },
//     phone: {
//         type: String
//     },
//     role: {
//         type: String,
//         enum: ['admin', 'doctor', 'staff', 'patient'],
//         required: true
//     },
//     isActive: {
//         type: Boolean,
//         default: true
//     }
// }, { timestamps: true });

// // Hash password automatically before saving
// userSchema.pre('save', async function () {
//     if (!this.isModified('password')) return;
//     const salt = await bcrypt.genSalt(10);
//     this.password = await bcrypt.hash(this.password, salt);
// });

// // Compare password during login
// userSchema.methods.matchPassword = async function (enteredPassword) {
//     return await bcrypt.compare(enteredPassword, this.password);
// };

// const User = mongoose.model('User', userSchema);
// export default User;




import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dns from 'dns';

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email format'],
        validate: {
            validator: async function (email) {
                const domain = email.split('@').pop();
                if (!domain) return false;
                try {
                    const records = await dns.promises.resolveMx(domain);
                    return records && records.length > 0;
                } catch (err) {
                    return false;
                }
            },
            message: 'Email domain does not exist or cannot receive emails'
        }
    },
    password: {
        type: String,
        required: true
    },
    phone: {
        type: String,
        trim: true,
        match: [/^[6-9]\d{9}$/, 'Please enter a valid 10-digit mobile number']
    },
    role: {
        type: String,
        enum: ['admin', 'doctor', 'staff', 'patient'],
        required: true
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, { timestamps: true });

// Hash password automatically before saving
userSchema.pre('save', async function () {
    if (!this.isModified('password')) return;
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Compare password during login
userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);
export default User;
