/**
 * Admin Routes
 */

const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Course = require('../models/Course');
const Category = require('../models/Category');
const Notification = require('../models/Notification');
const { query } = require('../config/database');
const { asyncHandler } = require('../middleware/errorHandler');
const { verifyToken, authorize } = require('../middleware/auth');

// All routes require admin access
router.use(verifyToken, authorize('admin'));

// Dashboard stats
router.get('/dashboard', asyncHandler(async (req, res) => {
    const stats = await query(`
        SELECT 
            (SELECT COUNT(*) FROM users WHERE role = 'student') as total_students,
            (SELECT COUNT(*) FROM users WHERE role = 'instructor') as total_instructors,
            (SELECT COUNT(*) FROM courses) as total_courses,
            (SELECT COUNT(*) FROM courses WHERE is_published = true AND is_approved = true) as published_courses,
            (SELECT COUNT(*) FROM courses WHERE is_approved = false) as pending_courses,
            (SELECT COUNT(*) FROM enrollments) as total_enrollments,
            (SELECT COUNT(*) FROM certificates) as total_certificates,
            (SELECT COUNT(*) FROM users WHERE created_at > NOW() - INTERVAL '7 days') as new_users_week,
            (SELECT COUNT(*) FROM enrollments WHERE enrolled_at > NOW() - INTERVAL '7 days') as new_enrollments_week
    `);
    
    // Recent activity
    const recentActivity = await query(`
        SELECT 'enrollment' as type, u.first_name, u.last_name, c.title as course_title, e.enrolled_at as created_at
        FROM enrollments e
        JOIN users u ON e.user_id = u.id
        JOIN courses c ON e.course_id = c.id
        ORDER BY e.enrolled_at DESC LIMIT 10
    `);
    
    res.json({ success: true, data: { stats: stats.rows[0], recentActivity: recentActivity.rows } });
}));

// User management
router.get('/users', asyncHandler(async (req, res) => {
    const { role, search, page, limit, is_active } = req.query;
    const result = await User.findAll({
        role, search,
        page: parseInt(page) || 1,
        limit: parseInt(limit) || 20,
        is_active: is_active === 'true' ? true : is_active === 'false' ? false : undefined
    });
    res.json({ success: true, data: result });
}));

router.get('/users/:id', asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    const stats = await User.getStats(req.params.id);
    res.json({ success: true, data: { user, stats } });
}));

router.put('/users/:id', asyncHandler(async (req, res) => {
    const user = await User.update(req.params.id, req.body);
    res.json({ success: true, message: 'User updated', data: { user } });
}));

router.put('/users/:id/status', asyncHandler(async (req, res) => {
    const { is_active } = req.body;
    const user = await User.update(req.params.id, { is_active });
    res.json({ success: true, message: is_active ? 'User activated' : 'User deactivated', data: { user } });
}));

router.delete('/users/:id', asyncHandler(async (req, res) => {
    await User.delete(req.params.id);
    res.json({ success: true, message: 'User deleted' });
}));

// Course management
router.get('/courses', asyncHandler(async (req, res) => {
    const { is_approved, is_published, page, limit } = req.query;
    const result = await Course.findAll({
        is_approved: is_approved === 'true' ? true : is_approved === 'false' ? false : null,
        is_published: is_published === 'true' ? true : is_published === 'false' ? false : null,
        page: parseInt(page) || 1,
        limit: parseInt(limit) || 20
    });
    res.json({ success: true, data: result });
}));

router.get('/courses/pending', asyncHandler(async (req, res) => {
    const result = await Course.findAll({ is_approved: false, is_published: true });
    res.json({ success: true, data: result });
}));

router.put('/courses/:id/approve', asyncHandler(async (req, res) => {
    const course = await Course.update(req.params.id, { is_approved: true });
    // Notify instructor
    const fullCourse = await Course.findById(req.params.id);
    await Notification.create({
        user_id: fullCourse.instructor_id,
        title: 'Course Approved! 🎉',
        message: `Your course "${fullCourse.title}" has been approved and is now live.`,
        type: 'success',
        link: `/courses/${fullCourse.slug}`
    });
    res.json({ success: true, message: 'Course approved', data: { course } });
}));

router.put('/courses/:id/reject', asyncHandler(async (req, res) => {
    const { reason } = req.body;
    const course = await Course.update(req.params.id, { is_published: false });
    const fullCourse = await Course.findById(req.params.id);
    await Notification.create({
        user_id: fullCourse.instructor_id,
        title: 'Course Needs Revision',
        message: `Your course "${fullCourse.title}" requires changes: ${reason}`,
        type: 'warning'
    });
    res.json({ success: true, message: 'Course rejected', data: { course } });
}));

router.put('/courses/:id/feature', asyncHandler(async (req, res) => {
    const { is_featured } = req.body;
    const course = await Course.update(req.params.id, { is_featured });
    res.json({ success: true, message: is_featured ? 'Course featured' : 'Course unfeatured', data: { course } });
}));

// Category management
router.get('/categories', asyncHandler(async (req, res) => {
    const categories = await Category.findAll();
    res.json({ success: true, data: { categories } });
}));

router.post('/categories', asyncHandler(async (req, res) => {
    const category = await Category.create(req.body);
    res.status(201).json({ success: true, message: 'Category created', data: { category } });
}));

router.put('/categories/:id', asyncHandler(async (req, res) => {
    const category = await Category.update(req.params.id, req.body);
    res.json({ success: true, message: 'Category updated', data: { category } });
}));

// Send notification to all users
router.post('/notifications/broadcast', asyncHandler(async (req, res) => {
    const { title, message, type, role } = req.body;
    let userQuery = 'SELECT id FROM users WHERE is_active = true';
    if (role) userQuery += ` AND role = '${role}'`;
    
    const users = await query(userQuery);
    const userIds = users.rows.map(u => u.id);
    await Notification.createBulk(userIds, { title, message, type });
    
    res.json({ success: true, message: `Notification sent to ${userIds.length} users` });
}));

// Analytics
router.get('/analytics/enrollments', asyncHandler(async (req, res) => {
    const { days = 30 } = req.query;
    const result = await query(`
        SELECT DATE(enrolled_at) as date, COUNT(*) as count
        FROM enrollments
        WHERE enrolled_at > NOW() - INTERVAL '${parseInt(days)} days'
        GROUP BY DATE(enrolled_at) ORDER BY date
    `);
    res.json({ success: true, data: { enrollments: result.rows } });
}));

router.get('/analytics/popular-courses', asyncHandler(async (req, res) => {
    const result = await query(`
        SELECT c.id, c.title, c.total_enrollments, c.average_rating, u.first_name, u.last_name
        FROM courses c JOIN users u ON c.instructor_id = u.id
        ORDER BY c.total_enrollments DESC LIMIT 10
    `);
    res.json({ success: true, data: { courses: result.rows } });
}));

module.exports = router;
