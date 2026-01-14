/**
 * Quiz Model
 */

const { query, transaction } = require('../config/database');

class Quiz {
    static async create(quizData) {
        const { course_id, lesson_id, title, description, time_limit_minutes, passing_score, max_attempts, shuffle_questions, show_answers } = quizData;
        
        const result = await query(
            `INSERT INTO quizzes (course_id, lesson_id, title, description, time_limit_minutes, passing_score, max_attempts, shuffle_questions, show_answers)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
             RETURNING *`,
            [course_id, lesson_id, title, description, time_limit_minutes, passing_score || 70, max_attempts || 3, shuffle_questions !== false, show_answers !== false]
        );
        return result.rows[0];
    }
    
    static async findById(id) {
        const result = await query('SELECT * FROM quizzes WHERE id = $1', [id]);
        return result.rows[0];
    }
    
    static async findByCourseId(courseId) {
        const result = await query('SELECT * FROM quizzes WHERE course_id = $1 ORDER BY created_at', [courseId]);
        return result.rows;
    }
    
    static async findByLessonId(lessonId) {
        const result = await query('SELECT * FROM quizzes WHERE lesson_id = $1', [lessonId]);
        return result.rows[0];
    }
    
    static async getWithQuestions(id) {
        const quiz = await this.findById(id);
        if (!quiz) return null;
        
        const questions = await query(
            `SELECT q.*, json_agg(json_build_object('id', qo.id, 'option_text', qo.option_text, 'order_index', qo.order_index) ORDER BY qo.order_index) as options
             FROM questions q
             LEFT JOIN question_options qo ON q.id = qo.question_id
             WHERE q.quiz_id = $1
             GROUP BY q.id
             ORDER BY q.order_index`,
            [id]
        );
        
        quiz.questions = questions.rows;
        return quiz;
    }
    
    static async update(id, updates) {
        const allowedFields = ['title', 'description', 'time_limit_minutes', 'passing_score', 'max_attempts', 'shuffle_questions', 'show_answers', 'is_active'];
        const setClause = [];
        const params = [id];
        let paramCount = 1;
        
        for (const [key, value] of Object.entries(updates)) {
            if (allowedFields.includes(key)) {
                paramCount++;
                setClause.push(`${key} = $${paramCount}`);
                params.push(value);
            }
        }
        
        if (setClause.length === 0) return null;
        const result = await query(`UPDATE quizzes SET ${setClause.join(', ')} WHERE id = $1 RETURNING *`, params);
        return result.rows[0];
    }
    
    static async delete(id) {
        await query('DELETE FROM quizzes WHERE id = $1', [id]);
    }
    
    static async addQuestion(questionData) {
        const { quiz_id, question_text, question_type, points, order_index, explanation, options } = questionData;
        
        const questionResult = await query(
            `INSERT INTO questions (quiz_id, question_text, question_type, points, order_index, explanation)
             VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
            [quiz_id, question_text, question_type || 'multiple_choice', points || 1, order_index, explanation]
        );
        
        const question = questionResult.rows[0];
        
        if (options && options.length > 0) {
            for (let i = 0; i < options.length; i++) {
                await query(
                    `INSERT INTO question_options (question_id, option_text, is_correct, order_index)
                     VALUES ($1, $2, $3, $4)`,
                    [question.id, options[i].option_text, options[i].is_correct || false, i + 1]
                );
            }
        }
        
        return question;
    }
    
    static async getUserAttempts(userId, quizId) {
        const result = await query(
            'SELECT * FROM quiz_attempts WHERE user_id = $1 AND quiz_id = $2 ORDER BY started_at DESC',
            [userId, quizId]
        );
        return result.rows;
    }
    
    static async submitAttempt(userId, quizId, answers) {
        const quiz = await this.getWithQuestions(quizId);
        if (!quiz) throw new Error('Quiz not found');
        
        let score = 0;
        let totalPoints = 0;
        
        // Create attempt
        const attemptResult = await query(
            'INSERT INTO quiz_attempts (user_id, quiz_id) VALUES ($1, $2) RETURNING *',
            [userId, quizId]
        );
        const attempt = attemptResult.rows[0];
        
        // Grade answers
        for (const question of quiz.questions) {
            totalPoints += question.points;
            const userAnswer = answers.find(a => a.question_id === question.id);
            
            if (userAnswer) {
                let isCorrect = false;
                
                if (question.question_type === 'multiple_choice' || question.question_type === 'true_false') {
                    const correctOption = await query('SELECT id FROM question_options WHERE question_id = $1 AND is_correct = true', [question.id]);
                    isCorrect = correctOption.rows[0]?.id === userAnswer.selected_option_id;
                }
                
                if (isCorrect) score += question.points;
                
                await query(
                    `INSERT INTO user_answers (attempt_id, question_id, selected_option_id, text_answer, is_correct, points_earned)
                     VALUES ($1, $2, $3, $4, $5, $6)`,
                    [attempt.id, question.id, userAnswer.selected_option_id, userAnswer.text_answer, isCorrect, isCorrect ? question.points : 0]
                );
            }
        }
        
        const percentage = totalPoints > 0 ? (score / totalPoints) * 100 : 0;
        const isPassed = percentage >= quiz.passing_score;
        
        // Update attempt
        const finalResult = await query(
            `UPDATE quiz_attempts SET score = $1, total_points = $2, percentage = $3, is_passed = $4, completed_at = CURRENT_TIMESTAMP
             WHERE id = $5 RETURNING *`,
            [score, totalPoints, percentage, isPassed, attempt.id]
        );
        
        return finalResult.rows[0];
    }
}

module.exports = Quiz;
