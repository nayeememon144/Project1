/**
 * Results Routes
 */

const express = require('express');
const router = express.Router();
const { query } = require('../config/database');
const { asyncHandler } = require('../middleware/errorHandler');
const { verifyToken } = require('../middleware/auth');

// Get all quiz results for user
router.get('/quizzes', verifyToken, asyncHandler(async (req, res) => {
    const result = await query(
        `SELECT qa.*, q.title as quiz_title, c.title as course_title
         FROM quiz_attempts qa
         JOIN quizzes q ON qa.quiz_id = q.id
         LEFT JOIN courses c ON q.course_id = c.id
         WHERE qa.user_id = $1 ORDER BY qa.completed_at DESC`,
        [req.user.id]
    );
    res.json({ success: true, data: { results: result.rows } });
}));

// Get all exam results for user
router.get('/exams', verifyToken, asyncHandler(async (req, res) => {
    const result = await query(
        `SELECT ea.*, e.title as exam_title, c.title as course_title
         FROM exam_attempts ea
         JOIN exams e ON ea.exam_id = e.id
         LEFT JOIN courses c ON e.course_id = c.id
         WHERE ea.user_id = $1 ORDER BY ea.completed_at DESC`,
        [req.user.id]
    );
    res.json({ success: true, data: { results: result.rows } });
}));

// Get detailed result for a quiz attempt
router.get('/quizzes/:attemptId', verifyToken, asyncHandler(async (req, res) => {
    const attempt = await query(
        `SELECT qa.*, q.title, q.show_answers FROM quiz_attempts qa
         JOIN quizzes q ON qa.quiz_id = q.id WHERE qa.id = $1 AND qa.user_id = $2`,
        [req.params.attemptId, req.user.id]
    );
    
    if (!attempt.rows[0]) {
        return res.status(404).json({ success: false, message: 'Result not found' });
    }
    
    const answers = await query(
        `SELECT ua.*, q.question_text, q.explanation, qo.option_text as selected_option
         FROM user_answers ua
         JOIN questions q ON ua.question_id = q.id
         LEFT JOIN question_options qo ON ua.selected_option_id = qo.id
         WHERE ua.attempt_id = $1`,
        [req.params.attemptId]
    );
    
    res.json({ success: true, data: { attempt: attempt.rows[0], answers: answers.rows } });
}));

// Get summary stats
router.get('/summary', verifyToken, asyncHandler(async (req, res) => {
    const stats = await query(
        `SELECT 
            (SELECT COUNT(*) FROM quiz_attempts WHERE user_id = $1) as total_quizzes,
            (SELECT COUNT(*) FROM quiz_attempts WHERE user_id = $1 AND is_passed = true) as quizzes_passed,
            (SELECT AVG(percentage) FROM quiz_attempts WHERE user_id = $1) as avg_quiz_score,
            (SELECT COUNT(*) FROM exam_attempts WHERE user_id = $1) as total_exams,
            (SELECT COUNT(*) FROM exam_attempts WHERE user_id = $1 AND is_passed = true) as exams_passed,
            (SELECT AVG(percentage) FROM exam_attempts WHERE user_id = $1) as avg_exam_score`,
        [req.user.id]
    );
    res.json({ success: true, data: { stats: stats.rows[0] } });
}));

module.exports = router;
