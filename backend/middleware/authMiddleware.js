import jwt from 'jsonwebtoken';
import User from '../models/user.js';

// 1. Verify JWT Token (Authentication)
export const protect = async (req, res, next) => {
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            // Header format is "Bearer <token>" -> grab the second word
            const token = req.headers.authorization.split(' ').pop();

            // Verify token signature & expiration using your .env secret
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // Fetch user from DB (excluding password) and attach to req.user
            req.user = await User.findById(decoded.id).select('-password');

            if (!req.user || !req.user.isActive) {
                return res.status(401).json({ message: 'Account inactive or not found' });
            }

            next(); // Token is valid -> proceed to the route
        } catch (error) {
            return res.status(401).json({ message: 'Not authorized, invalid token' });
        }
    } else {
        return res.status(401).json({ message: 'Not authorized, no token provided' });
    }
};

// 2. Check User Role (Authorization)
export const authorizeRoles = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                message: `Role (${req.user.role}) is not allowed to access this resource`
            });
        }
        next(); // Role matches -> proceed to the route
    };
};
