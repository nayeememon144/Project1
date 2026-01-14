/**
 * Exam Model
 */

const { query } = require('../config/database');

class Exam {
    static async create(examData) {
        const { course_id, title, description, time_limit_minutes, passing_score, total_marks, max_attempts, start_date, end_date } = examData;
        
        const result = await query(
            `INSERT INTO exams (course_id, title, description, time_limit_minutes, passing_score, total_marks, max_attempts, start_date, end_date)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
            [course_id, title, description, time_limit_minutes, passing_score || 60, total_marks || 100, max_attempts || 1, start_date, end_date]
        );
        return result.rows[0];
    }
    
    static async findById(id) {
        const result = await query(
            `SELECT e.*, c.title as course_title FROM exams e LEFT JOIN courses c ON e.course_id = c.id WHERE e.id = $1`, [id]
        );
        return result.rows[0];
    }
    
    static async findByCourseId(courseId) {
        const result = await query('SELECT * FROM exams WHERE course_id = $1 ORDER BY created_at', [courseId]);
        return result.rows;
    }
    
    static async getWithQuestions(id) {
        const exam = await this.findById(id);
        if (!exam) return null;
        
        const questions = await query(
            `SELECT eq.marks, q.*, json_agg(json_build_object('id', qo.id, 'option_text', qo.option_text, 'order_index', qo.order_index) ORDER BY qo.order_index) as options
             FROM exam_questions eq
             JOIN questions q ON eq.question_id = q.id
             LEFT JOIN question_options qo ON q.id = qo.question_id
             WHERE eq.exam_id = $1 GROUP BY eq.id, q.id ORDER BY eq.order_index`, [id]
        );
        exam.questions = questions.rows;
        return exam;
    }
    
    static async addQuestion(examId, questionId, marks, orderIndex) {
        const result = await query(
            `INSERT INTO exam_questions (exam_id, question_id, marks, order_index) VALUES ($1, $2, $3, $4) RETURNING *`,
            [examId, questionId, marks || 1, orderIndex]
        );
        return result.rows[0];
    }
    
    static async startAttempt(userId, examId) {
        const exam = await this.findById(examId);
        if (!exam || !exam.is_active) throw new Error('Exam not available');
        
        // Check max attempts
        const attempts = await query('SELECT COUNT(*) FROM exam_attempts WHERE user_id = $1 AND exam_id = $2', [userId, examId]);
        if (parseInt(attempts.rows[0].count) >= exam.max_attempts) throw new Error('Maximum attempts reached');
        
        const result = await query('INSERT INTO exam_attempts (user_id, exam_id) VALUES ($1, $2) RETURNING *', [userId, examId]);
        return result.rows[0];
    }
    
    static async submitAttempt(attemptId, answers) {
        const attemptResult = await query('SELECT * FROM exam_attempts WHERE id = $1', [attemptId]);
        const attempt = attemptResult.rows[0];
        if (!attempt || attempt.completed_at) throw new Error('Invalid attempt');
        
        const exam = await this.getWithQuestions(attempt.exam_id);
        let score = 0, totalMarks = 0;
        
        for (const question of exam.questions) {
            totalMarks += question.marks;
            const userAnswer = answers.find(a => a.question_id === question.id);
            
            if (userAnswer) {
                let isCorrect = false;
                if (question.question_type === 'multiple_choice' || question.question_type === 'true_false') {
                    const correctOption = await query('SELECT id FROM question_options WHERE question_id = $1 AND is_correct = true', [question.id]);
                    isCorrect = correctOption.rows[0]?.id === userAnswer.selected_option_id;
                }
                if (isCorrect) score += question.marks;
                
                await query(
                    `INSERT INTO user_answers (attempt_id, question_id, selected_option_id, text_answer, is_correct, points_earned)
                     VALUES ($1, $2, $3, $4, $5, $6)`,
                    [attemptId, question.id, userAnswer.selected_option_id, userAnswer.text_answer, isCorrect, isCorrect ? question.marks : 0]
                );
            }
        }
        
        const percentage = totalMarks > 0 ? (score / totalMarks) * 100 : 0;
        const isPassed = percentage >= exam.passing_score;
        const timeTaken = Math.floor((Date.now() - new Date(attempt.started_at).getTime()) / 1000);
        
        const finalResult = await query(
            `UPDATE exam_attempts SET score = $1, total_marks = $2, percentage = $3, is_passed = $4, completed_at = CURRENT_TIMESTAMP, time_taken_seconds = $5 WHERE id = $6 RETURNING *`,
            [score, totalMarks, percentage, isPassed, timeTaken, attemptId]
        );
        
        // Update leaderboard
        if (isPassed) {
            await query(`UPDATE leaderboard SET exams_passed = exams_passed + 1, total_points = total_points + $1 WHERE user_id = $2`, [score, attempt.user_id]);
        }
        
        return finalResult.rows[0];
    }
    
    static async getLeaderboard(examId, limit = 10) {
        const result = await query(
            `SELECT ea.*, u.first_name, u.last_name, u.avatar_url
             FROM exam_attempts ea JOIN users u ON ea.user_id = u.id
             WHERE ea.exam_id = $1 AND ea.completed_at IS NOT NULL
             ORDER BY ea.percentage DESC, ea.time_taken_seconds ASC LIMIT $2`, [examId, limit]
        );
        return result.rows;
    }
    
    static async getUserAttempts(userId, examId) {
        const result = await query('SELECT * FROM exam_attempts WHERE user_id = $1 AND exam_id = $2 ORDER BY started_at DESC', [userId, examId]);
        return result.rows;
    }
}

module.exports = Exam;
