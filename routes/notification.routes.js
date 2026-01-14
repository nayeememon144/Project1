/**
 * Notification Routes
 */

const express = require('express');
const router = express.Router();
const Notification = require('../models/Notification');
const { asyncHandler } = require('../middleware/errorHandler');
const { verifyToken } = require('../middleware/auth');

// Get notifications
router.get('/', verifyToken, asyncHandler(async (req, res) => {
    const { page, limit, unread } = req.query;
    const notifications = await Notification.findByUserId(req.user.id, {
        page: parseInt(page) || 1,
        limit: parseInt(limit) || 20,
        unreadOnly: unread === 'true'
    });
    const unreadCount = await Notification.getUnreadCount(req.user.id);
    
    res.json({ success: true, data: { notifications, unreadCount } });
}));

// Mark as read
router.put('/:id/read', verifyToken, asyncHandler(async (req, res) => {
    await Notification.markAsRead(req.params.id, req.user.id);
    res.json({ success: true, message: 'Marked as read' });
}));

// Mark all as read
router.put('/read-all', verifyToken, asyncHandler(async (req, res) => {
    await Notification.markAllAsRead(req.user.id);
    res.json({ success: true, message: 'All marked as read' });
}));

// Delete notification
router.delete('/:id', verifyToken, asyncHandler(async (req, res) => {
    await Notification.delete(req.params.id, req.user.id);
    res.json({ success: true, message: 'Notification deleted' });
}));

module.exports = router;
