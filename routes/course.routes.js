/**
 * Course Routes
 */

const express = require('express');
const router = express.Router();
const Course = require('../models/Course');
const Lesson = require('../models/Lesson');
const Enrollment = require('../models/Enrollment');
const Category = require('../models/Category');
const Review = require('../models/Review');
const { asyncHandler } = require('../middleware/errorHandler');
const { verifyToken, authorize, optionalAuth } = require('../middleware/auth');
const { validate, validationRules } = require('../middleware/validator');
const { uploadImage } = require('../middleware/upload');
const { query } = require('../config/database');

// Get all categories
router.get('/categories', asyncHandler(async (req, res) => {
    const categories = await Category.findAll();
    res.json({ success: true, data: { categories } });
}));

// Get all courses (with filters)
router.get('/', optionalAuth, asyncHandler(async (req, res) => {
    const { category, difficulty, search, page, limit, sort } = req.query;
    
    const result = await Course.findAll({
        category_id: category,
        difficulty,
        search,
        page: parseInt(page) || 1,
        limit: parseInt(limit) || 12,
        sort
    });
    
    res.json({ success: true, data: result });
}));

// Get featured courses
router.get('/featured', asyncHandler(async (req, res) => {
    const courses = await Course.getFeatured(6);
    res.json({ success: true, data: { courses } });
}));

// Get course by slug
router.get('/slug/:slug', optionalAuth, asyncHandler(async (req, res) => {
    const course = await Course.findBySlug(req.params.slug);
    if (!course) {
        return res.status(404).json({ success: false, message: 'Course not found' });
    }
    
    const lessons = await Lesson.findByCourseId(course.id);
    let enrollment = null;
    let progress = null;
    
    if (req.user) {
        enrollment = await Enrollment.findByUserAndCourse(req.user.id, course.id);
        if (enrollment) {
            progress = await Lesson.getProgress(req.user.id, course.id);
        }
    }
    
    // Get reviews
    const reviews = await query(
        `SELECT r.*, u.first_name, u.last_name, u.avatar_url FROM reviews r
         JOIN users u ON r.user_id = u.id WHERE r.course_id = $1 ORDER BY r.created_at DESC LIMIT 10`,
        [course.id]
    );
    
    res.json({
        success: true,
        data: { course, lessons: enrollment ? lessons : lessons.filter(l => l.is_preview), enrollment, progress, reviews: reviews.rows }
    });
}));

// Get course by ID
router.get('/:id', optionalAuth, asyncHandler(async (req, res) => {
    const course = await Course.findById(req.params.id);
    if (!course) {
        return res.status(404).json({ success: false, message: 'Course not found' });
    }
    
    const lessons = await Lesson.findByCourseId(course.id);
    let enrollment = null;
    
    if (req.user) {
        enrollment = await Enrollment.findByUserAndCourse(req.user.id, course.id);
    }
    
    res.json({
        success: true,
        data: { course, lessons: enrollment ? lessons : lessons.filter(l => l.is_preview), enrollment }
    });
}));

// Create course (instructor only)
router.post('/', verifyToken, authorize('instructor', 'admin'), validationRules.createCourse, validate, asyncHandler(async (req, res) => {
    const courseData = { ...req.body, instructor_id: req.user.id };
    const course = await Course.create(courseData);
    
    res.status(201).json({
        success: true,
        message: 'Course created successfully',
        data: { course }
    });
}));

// Update course
router.put('/:id', verifyToken, authorize('instructor', 'admin'), asyncHandler(async (req, res) => {
    const course = await Course.findById(req.params.id);
    if (!course) {
        return res.status(404).json({ success: false, message: 'Course not found' });
    }
    
    if (req.user.role !== 'admin' && course.instructor_id !== req.user.id) {
        return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    
    const updated = await Course.update(req.params.id, req.body);
    res.json({ success: true, message: 'Course updated', data: { course: updated } });
}));

// Upload course thumbnail
router.post('/:id/thumbnail', verifyToken, authorize('instructor', 'admin'), uploadImage, asyncHandler(async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ success: false, message: 'No file uploaded' });
    }
    
    const thumbnailUrl = `/uploads/images/${req.file.filename}`;
    await Course.update(req.params.id, { thumbnail_url: thumbnailUrl });
    
    res.json({ success: true, data: { thumbnail_url: thumbnailUrl } });
}));

// Enroll in course
router.post('/:id/enroll', verifyToken, asyncHandler(async (req, res) => {
    const course = await Course.findById(req.params.id);
    if (!course || !course.is_published) {
        return res.status(404).json({ success: false, message: 'Course not found' });
    }
    
    const enrollment = await Enrollment.create(req.user.id, course.id);
    if (!enrollment) {
        return res.status(409).json({ success: false, message: 'Already enrolled' });
    }
    
    res.status(201).json({ success: true, message: 'Enrolled successfully', data: { enrollment } });
}));

// Add review
router.post('/:id/reviews', verifyToken, asyncHandler(async (req, res) => {
    const { rating, comment } = req.body;
    const courseId = req.params.id;
    
    const enrollment = await Enrollment.findByUserAndCourse(req.user.id, courseId);
    if (!enrollment) {
        return res.status(403).json({ success: false, message: 'Must be enrolled to review' });
    }
    
    const result = await query(
        `INSERT INTO reviews (user_id, course_id, rating, comment) VALUES ($1, $2, $3, $4)
         ON CONFLICT (user_id, course_id) DO UPDATE SET rating = $3, comment = $4 RETURNING *`,
        [req.user.id, courseId, rating, comment]
    );
    
    // Update course rating
    await query(
        `UPDATE courses SET average_rating = (SELECT AVG(rating) FROM reviews WHERE course_id = $1),
         total_reviews = (SELECT COUNT(*) FROM reviews WHERE course_id = $1) WHERE id = $1`,
        [courseId]
    );
    
    res.json({ success: true, data: { review: result.rows[0] } });
}));

// Delete course
router.delete('/:id', verifyToken, authorize('instructor', 'admin'), asyncHandler(async (req, res) => {
    const course = await Course.findById(req.params.id);
    if (!course) {
        return res.status(404).json({ success: false, message: 'Course not found' });
    }
    
    if (req.user.role !== 'admin' && course.instructor_id !== req.user.id) {
        return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    
    await Course.delete(req.params.id);
    res.json({ success: true, message: 'Course deleted' });
}));

module.exports = router;
