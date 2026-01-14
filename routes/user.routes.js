/**
 * User Routes
 */

const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Enrollment = require('../models/Enrollment');
const Certificate = require('../models/Certificate');
const Leaderboard = require('../models/Leaderboard');
const { asyncHandler } = require('../middleware/errorHandler');
const { verifyToken, authorize } = require('../middleware/auth');
const { uploadAvatar, deleteFile } = require('../middleware/upload');

// Get user profile
router.get('/profile', verifyToken, asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id);
    const stats = await User.getStats(req.user.id);
    const leaderboardStats = await Leaderboard.getUserStats(req.user.id);
    
    res.json({
        success: true,
        data: { user, stats, leaderboard: leaderboardStats }
    });
}));

// Update avatar
router.post('/avatar', verifyToken, uploadAvatar, asyncHandler(async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ success: false, message: 'No file uploaded' });
    }
    
    const avatarUrl = `/uploads/avatars/${req.file.filename}`;
    const user = await User.update(req.user.id, { avatar_url: avatarUrl });
    
    res.json({
        success: true,
        message: 'Avatar updated successfully',
        data: { avatar_url: avatarUrl }
    });
}));

// Get enrolled courses
router.get('/enrollments', verifyToken, asyncHandler(async (req, res) => {
    const { page, limit, completed } = req.query;
    const enrollments = await Enrollment.findByUserId(req.user.id, {
        page: parseInt(page) || 1,
        limit: parseInt(limit) || 10,
        is_completed: completed === 'true' ? true : completed === 'false' ? false : undefined
    });
    
    res.json({ success: true, data: { enrollments } });
}));

// Get certificates
router.get('/certificates', verifyToken, asyncHandler(async (req, res) => {
    const certificates = await Certificate.findByUser(req.user.id);
    res.json({ success: true, data: { certificates } });
}));

// Verify certificate (public)
router.get('/certificates/verify/:certificateNumber', asyncHandler(async (req, res) => {
    const result = await Certificate.verify(req.params.certificateNumber);
    res.json({ success: true, data: result });
}));

// Get leaderboard
router.get('/leaderboard', asyncHandler(async (req, res) => {
    const { limit } = req.query;
    const leaderboard = await Leaderboard.getGlobal(parseInt(limit) || 50);
    res.json({ success: true, data: { leaderboard } });
}));

// Get weekly leaderboard
router.get('/leaderboard/weekly', asyncHandler(async (req, res) => {
    const leaderboard = await Leaderboard.getWeeklyTop(10);
    res.json({ success: true, data: { leaderboard } });
}));

// Get user's rank
router.get('/rank', verifyToken, asyncHandler(async (req, res) => {
    const stats = await Leaderboard.getUserStats(req.user.id);
    res.json({ success: true, data: { stats } });
}));

module.exports = router;
