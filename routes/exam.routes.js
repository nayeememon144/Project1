/**
 * Exam Routes
 */

const express = require('express');
const router = express.Router();
const Exam = require('../models/Exam');
const Enrollment = require('../models/Enrollment');
const { asyncHandler } = require('../middleware/errorHandler');
const { verifyToken, authorize } = require('../middleware/auth');

// Get exam by ID
router.get('/:id', verifyToken, asyncHandler(async (req, res) => {
    const exam = await Exam.findById(req.params.id);
    if (!exam) {
        return res.status(404).json({ success: false, message: 'Exam not found' });
    }
    
    const attempts = await Exam.getUserAttempts(req.user.id, exam.id);
    res.json({
        success: true,
        data: { exam, attempts, canAttempt: attempts.length < exam.max_attempts }
    });
}));

// Get exam with questions (for taking)
router.get('/:id/start', verifyToken, asyncHandler(async (req, res) => {
    const exam = await Exam.getWithQuestions(req.params.id);
    if (!exam || !exam.is_active) {
        return res.status(404).json({ success: false, message: 'Exam not available' });
    }
    
    // Check enrollment
    if (exam.course_id) {
        const enrollment = await Enrollment.findByUserAndCourse(req.user.id, exam.course_id);
        if (!enrollment) {
            return res.status(403).json({ success: false, message: 'Must be enrolled' });
        }
    }
    
    // Start attempt
    const attempt = await Exam.startAttempt(req.user.id, exam.id);
    
    // Remove correct answers
    const questions = exam.questions.map(q => ({
        ...q,
        options: q.options.map(o => ({ id: o.id, option_text: o.option_text }))
    }));
    
    res.json({
        success: true,
        data: { exam: { ...exam, questions }, attempt }
    });
}));

// Submit exam
router.post('/:id/submit', verifyToken, asyncHandler(async (req, res) => {
    const { attempt_id, answers } = req.body;
    const result = await Exam.submitAttempt(attempt_id, answers);
    
    res.json({
        success: true,
        message: result.is_passed ? 'Congratulations! You passed!' : 'Keep studying!',
        data: { result }
    });
}));

// Get leaderboard
router.get('/:id/leaderboard', asyncHandler(async (req, res) => {
    const leaderboard = await Exam.getLeaderboard(req.params.id);
    res.json({ success: true, data: { leaderboard } });
}));

// Create exam (instructor)
router.post('/', verifyToken, authorize('instructor', 'admin'), asyncHandler(async (req, res) => {
    const exam = await Exam.create(req.body);
    res.status(201).json({ success: true, data: { exam } });
}));

// Add question to exam
router.post('/:id/questions', verifyToken, authorize('instructor', 'admin'), asyncHandler(async (req, res) => {
    const { question_id, marks, order_index } = req.body;
    const result = await Exam.addQuestion(req.params.id, question_id, marks, order_index);
    res.status(201).json({ success: true, data: { examQuestion: result } });
}));

module.exports = router;
