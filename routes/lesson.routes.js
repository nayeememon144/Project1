/**
 * Lesson Routes
 */

const express = require('express');
const router = express.Router();
const Lesson = require('../models/Lesson');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const { asyncHandler } = require('../middleware/errorHandler');
const { verifyToken, authorize } = require('../middleware/auth');
const { validate, validationRules } = require('../middleware/validator');
const { uploadVideo, uploadPDF } = require('../middleware/upload');

// Get lesson by ID
router.get('/:id', verifyToken, asyncHandler(async (req, res) => {
    const lesson = await Lesson.findById(req.params.id);
    if (!lesson) {
        return res.status(404).json({ success: false, message: 'Lesson not found' });
    }
    
    // Check if user is enrolled or is the instructor
    const course = await Course.findById(lesson.course_id);
    const enrollment = await Enrollment.findByUserAndCourse(req.user.id, lesson.course_id);
    
    if (!enrollment && course.instructor_id !== req.user.id && req.user.role !== 'admin') {
        if (!lesson.is_preview) {
            return res.status(403).json({ success: false, message: 'Enroll to access this lesson' });
        }
    }
    
    res.json({ success: true, data: { lesson } });
}));

// Create lesson (instructor only)
router.post('/', verifyToken, authorize('instructor', 'admin'), validationRules.createLesson, validate, asyncHandler(async (req, res) => {
    const { course_id } = req.body;
    
    const course = await Course.findById(course_id);
    if (!course) {
        return res.status(404).json({ success: false, message: 'Course not found' });
    }
    
    if (req.user.role !== 'admin' && course.instructor_id !== req.user.id) {
        return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    
    const lesson = await Lesson.create(req.body);
    res.status(201).json({ success: true, message: 'Lesson created', data: { lesson } });
}));

// Update lesson
router.put('/:id', verifyToken, authorize('instructor', 'admin'), asyncHandler(async (req, res) => {
    const lesson = await Lesson.findById(req.params.id);
    if (!lesson) {
        return res.status(404).json({ success: false, message: 'Lesson not found' });
    }
    
    const course = await Course.findById(lesson.course_id);
    if (req.user.role !== 'admin' && course.instructor_id !== req.user.id) {
        return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    
    const updated = await Lesson.update(req.params.id, req.body);
    res.json({ success: true, message: 'Lesson updated', data: { lesson: updated } });
}));

// Upload video to lesson
router.post('/:id/video', verifyToken, authorize('instructor', 'admin'), uploadVideo, asyncHandler(async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ success: false, message: 'No file uploaded' });
    }
    
    const videoUrl = `/uploads/videos/${req.file.filename}`;
    await Lesson.update(req.params.id, { video_url: videoUrl });
    
    res.json({ success: true, message: 'Video uploaded', data: { video_url: videoUrl } });
}));

// Upload PDF to lesson
router.post('/:id/pdf', verifyToken, authorize('instructor', 'admin'), uploadPDF, asyncHandler(async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ success: false, message: 'No file uploaded' });
    }
    
    const pdfUrl = `/uploads/pdfs/${req.file.filename}`;
    await Lesson.update(req.params.id, { pdf_url: pdfUrl });
    
    res.json({ success: true, message: 'PDF uploaded', data: { pdf_url: pdfUrl } });
}));

// Mark lesson as complete
router.post('/:id/complete', verifyToken, asyncHandler(async (req, res) => {
    const lesson = await Lesson.findById(req.params.id);
    if (!lesson) {
        return res.status(404).json({ success: false, message: 'Lesson not found' });
    }
    
    const enrollment = await Enrollment.findByUserAndCourse(req.user.id, lesson.course_id);
    if (!enrollment) {
        return res.status(403).json({ success: false, message: 'Not enrolled in this course' });
    }
    
    await Lesson.markComplete(req.user.id, lesson.id);
    const progress = await Enrollment.updateProgress(req.user.id, lesson.course_id);
    
    res.json({ success: true, message: 'Lesson completed', data: { progress } });
}));

// Get lesson progress
router.get('/progress/:courseId', verifyToken, asyncHandler(async (req, res) => {
    const progress = await Lesson.getProgress(req.user.id, req.params.courseId);
    res.json({ success: true, data: { progress } });
}));

// Delete lesson
router.delete('/:id', verifyToken, authorize('instructor', 'admin'), asyncHandler(async (req, res) => {
    const lesson = await Lesson.findById(req.params.id);
    if (!lesson) {
        return res.status(404).json({ success: false, message: 'Lesson not found' });
    }
    
    const course = await Course.findById(lesson.course_id);
    if (req.user.role !== 'admin' && course.instructor_id !== req.user.id) {
        return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    
    await Lesson.delete(req.params.id);
    res.json({ success: true, message: 'Lesson deleted' });
}));

module.exports = router;
