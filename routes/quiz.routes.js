/**
 * Quiz Routes
 */

const express = require('express');
const router = express.Router();
const Quiz = require('../models/Quiz');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const { asyncHandler } = require('../middleware/errorHandler');
const { verifyToken, authorize } = require('../middleware/auth');
const { validate, validationRules } = require('../middleware/validator');

// Get quiz by ID (with questions for taking)
router.get('/:id', verifyToken, asyncHandler(async (req, res) => {
    const quiz = await Quiz.getWithQuestions(req.params.id);
    if (!quiz) {
        return res.status(404).json({ success: false, message: 'Quiz not found' });
    }
    
    // Check enrollment
    if (quiz.course_id) {
        const enrollment = await Enrollment.findByUserAndCourse(req.user.id, quiz.course_id);
        const course = await Course.findById(quiz.course_id);
        
        if (!enrollment && course.instructor_id !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Enroll to access this quiz' });
        }
    }
    
    // Remove correct answers if taking quiz
    const questionsForStudent = quiz.questions.map(q => ({
        ...q,
        options: q.options.map(o => ({ id: o.id, option_text: o.option_text, order_index: o.order_index }))
    }));
    
    // Get user attempts
    const attempts = await Quiz.getUserAttempts(req.user.id, quiz.id);
    
    res.json({
        success: true,
        data: { 
            quiz: { ...quiz, questions: questionsForStudent },
            attempts,
            canAttempt: attempts.length < quiz.max_attempts
        }
    });
}));

// Get quizzes for a course
router.get('/course/:courseId', verifyToken, asyncHandler(async (req, res) => {
    const quizzes = await Quiz.findByCourseId(req.params.courseId);
    res.json({ success: true, data: { quizzes } });
}));

// Create quiz
router.post('/', verifyToken, authorize('instructor', 'admin'), validationRules.createQuiz, validate, asyncHandler(async (req, res) => {
    if (req.body.course_id) {
        const course = await Course.findById(req.body.course_id);
        if (!course) {
            return res.status(404).json({ success: false, message: 'Course not found' });
        }
        if (req.user.role !== 'admin' && course.instructor_id !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }
    }
    
    const quiz = await Quiz.create(req.body);
    res.status(201).json({ success: true, message: 'Quiz created', data: { quiz } });
}));

// Update quiz
router.put('/:id', verifyToken, authorize('instructor', 'admin'), asyncHandler(async (req, res) => {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
        return res.status(404).json({ success: false, message: 'Quiz not found' });
    }
    
    const updated = await Quiz.update(req.params.id, req.body);
    res.json({ success: true, message: 'Quiz updated', data: { quiz: updated } });
}));

// Add question to quiz
router.post('/:id/questions', verifyToken, authorize('instructor', 'admin'), validationRules.createQuestion, validate, asyncHandler(async (req, res) => {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
        return res.status(404).json({ success: false, message: 'Quiz not found' });
    }
    
    const question = await Quiz.addQuestion({ ...req.body, quiz_id: quiz.id });
    res.status(201).json({ success: true, message: 'Question added', data: { question } });
}));

// Submit quiz attempt
router.post('/:id/submit', verifyToken, asyncHandler(async (req, res) => {
    const { answers } = req.body;
    
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
        return res.status(404).json({ success: false, message: 'Quiz not found' });
    }
    
    // Check attempts
    const attempts = await Quiz.getUserAttempts(req.user.id, quiz.id);
    if (attempts.length >= quiz.max_attempts) {
        return res.status(400).json({ success: false, message: 'Maximum attempts reached' });
    }
    
    const result = await Quiz.submitAttempt(req.user.id, quiz.id, answers);
    
    // Get correct answers if quiz allows showing them
    let correctAnswers = null;
    if (quiz.show_answers) {
        const fullQuiz = await Quiz.getWithQuestions(quiz.id);
        correctAnswers = fullQuiz.questions.map(q => ({
            question_id: q.id,
            correct_option: q.options?.find(o => o.is_correct)?.id,
            explanation: q.explanation
        }));
    }
    
    res.json({
        success: true,
        message: result.is_passed ? 'Congratulations! You passed!' : 'Keep practicing!',
        data: { result, correctAnswers }
    });
}));

// Get quiz results
router.get('/:id/results', verifyToken, asyncHandler(async (req, res) => {
    const attempts = await Quiz.getUserAttempts(req.user.id, req.params.id);
    res.json({ success: true, data: { attempts } });
}));

// Delete quiz
router.delete('/:id', verifyToken, authorize('instructor', 'admin'), asyncHandler(async (req, res) => {
    await Quiz.delete(req.params.id);
    res.json({ success: true, message: 'Quiz deleted' });
}));

module.exports = router;
