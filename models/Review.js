/**
 * Review Model
 */

const { query } = require('../config/database');

class Review {
    static async create(userId, courseId, rating, comment) {
        const result = await query(
            `INSERT INTO reviews (user_id, course_id, rating, comment)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (user_id, course_id) DO UPDATE SET rating = $3, comment = $4, updated_at = CURRENT_TIMESTAMP
             RETURNING *`,
            [userId, courseId, rating, comment]
        );
        await this.updateCourseRating(courseId);
        return result.rows[0];
    }
    
    static async findByCourseId(courseId, page = 1, limit = 10) {
        const offset = (page - 1) * limit;
        const result = await query(
            `SELECT r.*, u.first_name, u.last_name, u.avatar_url
             FROM reviews r JOIN users u ON r.user_id = u.id
             WHERE r.course_id = $1 AND r.is_approved = true
             ORDER BY r.created_at DESC LIMIT $2 OFFSET $3`,
            [courseId, limit, offset]
        );
        return result.rows;
    }
    
    static async updateCourseRating(courseId) {
        await query(
            `UPDATE courses SET 
             average_rating = (SELECT COALESCE(AVG(rating), 0) FROM reviews WHERE course_id = $1 AND is_approved = true),
             total_reviews = (SELECT COUNT(*) FROM reviews WHERE course_id = $1 AND is_approved = true)
             WHERE id = $1`,
            [courseId]
        );
    }
    
    static async delete(id) {
        const review = await query('SELECT course_id FROM reviews WHERE id = $1', [id]);
        await query('DELETE FROM reviews WHERE id = $1', [id]);
        if (review.rows[0]) await this.updateCourseRating(review.rows[0].course_id);
    }
}

module.exports = Review;
