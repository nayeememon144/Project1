/**
 * Lesson Model
 */

const { query } = require('../config/database');

class Lesson {
    static async create(lessonData) {
        const { course_id, title, content, video_url, pdf_url, duration_minutes, order_index, is_preview } = lessonData;
        
        const result = await query(
            `INSERT INTO lessons (course_id, title, content, video_url, pdf_url, duration_minutes, order_index, is_preview)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
             RETURNING *`,
            [course_id, title, content, video_url, pdf_url, duration_minutes || 0, order_index, is_preview || false]
        );
        
        // Update course stats
        await query(
            `UPDATE courses SET 
             total_lessons = (SELECT COUNT(*) FROM lessons WHERE course_id = $1),
             duration_hours = COALESCE((SELECT SUM(duration_minutes) / 60 FROM lessons WHERE course_id = $1), 0)
             WHERE id = $1`,
            [course_id]
        );
        
        return result.rows[0];
    }
    
    static async findById(id) {
        const result = await query('SELECT * FROM lessons WHERE id = $1', [id]);
        return result.rows[0];
    }
    
    static async findByCourseId(courseId) {
        const result = await query(
            'SELECT * FROM lessons WHERE course_id = $1 ORDER BY order_index ASC',
            [courseId]
        );
        return result.rows;
    }
    
    static async update(id, updates) {
        const allowedFields = ['title', 'content', 'video_url', 'pdf_url', 'duration_minutes', 'order_index', 'is_preview', 'is_published'];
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
        
        const result = await query(
            `UPDATE lessons SET ${setClause.join(', ')} WHERE id = $1 RETURNING *`,
            params
        );
        return result.rows[0];
    }
    
    static async delete(id) {
        const lesson = await this.findById(id);
        if (lesson) {
            await query('DELETE FROM lessons WHERE id = $1', [id]);
            // Update course stats
            await query(
                `UPDATE courses SET 
                 total_lessons = (SELECT COUNT(*) FROM lessons WHERE course_id = $1),
                 duration_hours = COALESCE((SELECT SUM(duration_minutes) / 60 FROM lessons WHERE course_id = $1), 0)
                 WHERE id = $1`,
                [lesson.course_id]
            );
        }
    }
    
    static async markComplete(userId, lessonId) {
        const result = await query(
            `INSERT INTO lesson_progress (user_id, lesson_id, is_completed, completed_at)
             VALUES ($1, $2, true, CURRENT_TIMESTAMP)
             ON CONFLICT (user_id, lesson_id) DO UPDATE SET is_completed = true, completed_at = CURRENT_TIMESTAMP
             RETURNING *`,
            [userId, lessonId]
        );
        return result.rows[0];
    }
    
    static async getProgress(userId, courseId) {
        const result = await query(
            `SELECT l.id, l.title, l.order_index, lp.is_completed, lp.completed_at
             FROM lessons l
             LEFT JOIN lesson_progress lp ON l.id = lp.lesson_id AND lp.user_id = $1
             WHERE l.course_id = $2
             ORDER BY l.order_index`,
            [userId, courseId]
        );
        return result.rows;
    }
}

module.exports = Lesson;
