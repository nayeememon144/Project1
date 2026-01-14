/**
 * Enrollment Model
 */

const { query } = require('../config/database');

class Enrollment {
    static async create(userId, courseId) {
        const result = await query(
            `INSERT INTO enrollments (user_id, course_id) VALUES ($1, $2)
             ON CONFLICT (user_id, course_id) DO NOTHING RETURNING *`,
            [userId, courseId]
        );
        
        if (result.rows[0]) {
            await query('UPDATE courses SET total_enrollments = total_enrollments + 1 WHERE id = $1', [courseId]);
        }
        return result.rows[0];
    }
    
    static async findByUserAndCourse(userId, courseId) {
        const result = await query('SELECT * FROM enrollments WHERE user_id = $1 AND course_id = $2', [userId, courseId]);
        return result.rows[0];
    }
    
    static async findByUserId(userId, options = {}) {
        const { page = 1, limit = 10, is_completed } = options;
        const offset = (page - 1) * limit;
        
        let whereClause = 'WHERE e.user_id = $1';
        const params = [userId];
        if (is_completed !== undefined) { whereClause += ` AND e.is_completed = $2`; params.push(is_completed); }
        
        params.push(limit, offset);
        const result = await query(
            `SELECT e.*, c.title, c.slug, c.thumbnail_url, c.total_lessons, u.first_name as instructor_first_name, u.last_name as instructor_last_name
             FROM enrollments e
             JOIN courses c ON e.course_id = c.id
             JOIN users u ON c.instructor_id = u.id
             ${whereClause} ORDER BY e.last_accessed_at DESC NULLS LAST
             LIMIT $${params.length - 1} OFFSET $${params.length}`, params
        );
        return result.rows;
    }
    
    static async updateProgress(userId, courseId) {
        const progressResult = await query(
            `SELECT COUNT(*) as completed FROM lesson_progress lp
             JOIN lessons l ON lp.lesson_id = l.id
             WHERE lp.user_id = $1 AND l.course_id = $2 AND lp.is_completed = true`, [userId, courseId]
        );
        const totalResult = await query('SELECT COUNT(*) as total FROM lessons WHERE course_id = $1', [courseId]);
        
        const completed = parseInt(progressResult.rows[0].completed);
        const total = parseInt(totalResult.rows[0].total);
        const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
        const isCompleted = percentage === 100;
        
        await query(
            `UPDATE enrollments SET progress_percentage = $1, completed_lessons = $2, is_completed = $3, 
             last_accessed_at = CURRENT_TIMESTAMP, completed_at = CASE WHEN $3 AND completed_at IS NULL THEN CURRENT_TIMESTAMP ELSE completed_at END
             WHERE user_id = $4 AND course_id = $5`,
            [percentage, completed, isCompleted, userId, courseId]
        );
        
        if (isCompleted) {
            await query('UPDATE leaderboard SET courses_completed = courses_completed + 1, total_points = total_points + 100 WHERE user_id = $1', [userId]);
        }
        
        return { completed, total, percentage, isCompleted };
    }
    
    static async getByCourseId(courseId, page = 1, limit = 20) {
        const offset = (page - 1) * limit;
        const result = await query(
            `SELECT e.*, u.first_name, u.last_name, u.email, u.avatar_url
             FROM enrollments e JOIN users u ON e.user_id = u.id
             WHERE e.course_id = $1 ORDER BY e.enrolled_at DESC LIMIT $2 OFFSET $3`, [courseId, limit, offset]
        );
        return result.rows;
    }
}

module.exports = Enrollment;
