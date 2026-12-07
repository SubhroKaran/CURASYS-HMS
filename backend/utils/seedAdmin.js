import User from '../models/user.js';

const seedAdmin = async () => {
    try {
        // 1. Check if ANY admin already exists in the database
        const adminExists = await User.findOne({ role: 'admin' });

        // 2. If none exists, create the Super Admin using .env credentials
        if (!adminExists) {
            await User.create({
                name: 'Super Admin',
                email: process.env.ADMIN_EMAIL,
                password: process.env.ADMIN_PASSWORD,
                role: 'admin'
            });
            console.log('Default Super Admin created!');
        }
    } catch (error) {
        console.error('Error seeding admin:', error.message);
    }
};

export default seedAdmin;

