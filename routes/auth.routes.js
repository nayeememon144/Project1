/**
 * Authentication Routes
 */

const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/jwt');
const User = require('../models/User');
const { asyncHandler } = require('../middleware/errorHandler');
const { verifyToken } = require('../middleware/auth');
const { validate, validationRules } = require('../middleware/validator');
const { sendEmail } = require('../config/email');

// Register
router.post('/register', validationRules.register, validate, asyncHandler(async (req, res) => {
    const { email, password, first_name, last_name, role } = req.body;
    
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
        return res.status(409).json({ success: false, message: 'Email already registered' });
    }
    
    const user = await User.create({ email, password, first_name, last_name, role: role || 'student' });
    
    const token = jwt.sign({ userId: user.id, role: user.role }, jwtConfig.secret, { expiresIn: jwtConfig.expiresIn });
    
    // Send welcome email
    sendEmail(email, 'welcome', first_name);
    
    res.status(201).json({
        success: true,
        message: 'Registration successful',
        data: { user, token }
    });
}));

// Login
router.post('/login', validationRules.login, validate, asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    
    const user = await User.findByEmail(email);
    if (!user) {
        return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    
    if (!user.is_active) {
        return res.status(401).json({ success: false, message: 'Account is deactivated' });
    }
    
    const isValid = await User.validatePassword(user, password);
    if (!isValid) {
        return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    
    await User.updateLoginTime(user.id);
    
    const token = jwt.sign({ userId: user.id, role: user.role }, jwtConfig.secret, { expiresIn: jwtConfig.expiresIn });
    
    const { password_hash, ...userWithoutPassword } = user;
    
    res.json({
        success: true,
        message: 'Login successful',
        data: { user: userWithoutPassword, token }
    });
}));

// Get current user
router.get('/me', verifyToken, asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id);
    const stats = await User.getStats(req.user.id);
    
    res.json({
        success: true,
        data: { user, stats }
    });
}));

// Update profile
router.put('/profile', verifyToken, asyncHandler(async (req, res) => {
    const { first_name, last_name, bio, phone } = req.body;
    
    const user = await User.update(req.user.id, { first_name, last_name, bio, phone });
    
    res.json({
        success: true,
        message: 'Profile updated successfully',
        data: { user }
    });
}));

// Change password
router.put('/password', verifyToken, asyncHandler(async (req, res) => {
    const { current_password, new_password } = req.body;
    
    const user = await User.findByEmail(req.user.email);
    const isValid = await User.validatePassword(user, current_password);
    
    if (!isValid) {
        return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    }
    
    await User.updatePassword(req.user.id, new_password);
    
    res.json({ success: true, message: 'Password changed successfully' });
}));

// Forgot password
router.post('/forgot-password', asyncHandler(async (req, res) => {
    const { email } = req.body;
    
    const user = await User.findByEmail(email);
    if (user) {
        const resetToken = jwt.sign({ userId: user.id, type: 'reset' }, jwtConfig.secret, { expiresIn: '1h' });
        const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
        sendEmail(email, 'resetPassword', user.first_name, resetLink);
    }
    
    res.json({ success: true, message: 'If the email exists, a reset link has been sent' });
}));

// Reset password
router.post('/reset-password', asyncHandler(async (req, res) => {
    const { token, new_password } = req.body;
    
    try {
        const decoded = jwt.verify(token, jwtConfig.secret);
        if (decoded.type !== 'reset') throw new Error('Invalid token');
        
        await User.updatePassword(decoded.userId, new_password);
        res.json({ success: true, message: 'Password reset successfully' });
    } catch (error) {
        res.status(400).json({ success: false, message: 'Invalid or expired token' });
    }
}));

// Logout (client-side token removal, but we can track it)
router.post('/logout', verifyToken, (req, res) => {
    res.json({ success: true, message: 'Logged out successfully' });
});

module.exports = router;
