/**
 * Course Model
 */

const { query } = require('../config/database');

class Course {
    static async create(courseData) {
        const { instructor_id, category_id, title, description, short_description, price, difficulty, requirements, learning_outcomes, tags } = courseData;
        const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        
        const result = await query(
            `INSERT INTO courses (instructor_id, category_id, title, slug, description, short_description, price, difficulty, requirements, learning_outcomes, tags)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
             RETURNING *`,
            [instructor_id, category_id, title, slug, description, short_description, price || 0, difficulty, requirements, learning_outcomes, tags]
        );
        return result.rows[0];
    }
    
    static async findById(id) {
        const result = await query(
            `SELECT c.*, u.first_name as instructor_first_name, u.last_name as instructor_last_name, u.avatar_url as instructor_avatar, cat.name as category_name
             FROM courses c
             JOIN users u ON c.instructor_id = u.id
             LEFT JOIN categories cat ON c.category_id = cat.id
             WHERE c.id = $1`, [id]
        );
        return result.rows[0];
    }
    
    static async findBySlug(slug) {
        const result = await query(
            `SELECT c.*, u.first_name as instructor_first_name, u.last_name as instructor_last_name, u.avatar_url as instructor_avatar, cat.name as category_name
             FROM courses c
             JOIN users u ON c.instructor_id = u.id
             LEFT JOIN categories cat ON c.category_id = cat.id
             WHERE c.slug = $1`, [slug]
        );
        return result.rows[0];
    }
    
    static async findAll(options = {}) {
        const { category_id, instructor_id, difficulty, is_published = true, is_approved = true, search, page = 1, limit = 12, sort = 'newest' } = options;
        const offset = (page - 1) * limit;
        let whereClause = 'WHERE 1=1';
        const params = [];
        let paramCount = 0;
        
        if (is_published !== null) { paramCount++; whereClause += ` AND c.is_published = $${paramCount}`; params.push(is_published); }
        if (is_approved !== null) { paramCount++; whereClause += ` AND c.is_approved = $${paramCount}`; params.push(is_approved); }
        if (category_id) { paramCount++; whereClause += ` AND c.category_id = $${paramCount}`; params.push(category_id); }
        if (instructor_id) { paramCount++; whereClause += ` AND c.instructor_id = $${paramCount}`; params.push(instructor_id); }
        if (difficulty) { paramCount++; whereClause += ` AND c.difficulty = $${paramCount}`; params.push(difficulty); }
        if (search) { paramCount++; whereClause += ` AND (c.title ILIKE $${paramCount} OR c.description ILIKE $${paramCount})`; params.push(`%${search}%`); }
        
        const orderClause = sort === 'popular' ? 'ORDER BY c.total_enrollments DESC' : sort === 'rating' ? 'ORDER BY c.average_rating DESC' : 'ORDER BY c.created_at DESC';
        params.push(limit, offset);
        
        const result = await query(
            `SELECT c.id, c.title, c.slug, c.short_description, c.thumbnail_url, c.price, c.discount_price, c.difficulty, c.duration_hours, c.total_enrollments, c.average_rating, c.total_reviews,
                    u.first_name as instructor_first_name, u.last_name as instructor_last_name, cat.name as category_name
             FROM courses c
             JOIN users u ON c.instructor_id = u.id
             LEFT JOIN categories cat ON c.category_id = cat.id
             ${whereClause} ${orderClause}
             LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`, params
        );
        
        const countResult = await query(`SELECT COUNT(*) FROM courses c ${whereClause}`, params.slice(0, -2));
        return { courses: result.rows, total: parseInt(countResult.rows[0].count), page, totalPages: Math.ceil(countResult.rows[0].count / limit) };
    }
    
    static async update(id, updates) {
        const allowedFields = ['title', 'description', 'short_description', 'thumbnail_url', 'preview_video_url', 'price', 'discount_price', 'difficulty', 'category_id', 'is_published', 'is_approved', 'is_featured', 'requirements', 'learning_outcomes', 'tags'];
        const setClause = [];
        const params = [id];
        let paramCount = 1;
        
        for (const [key, value] of Object.entries(updates)) {
            if (allowedFields.includes(key)) { paramCount++; setClause.push(`${key} = $${paramCount}`); params.push(value); }
        }
        if (setClause.length === 0) return null;
        
        const result = await query(`UPDATE courses SET ${setClause.join(', ')} WHERE id = $1 RETURNING *`, params);
        return result.rows[0];
    }
    
    static async delete(id) { await query('DELETE FROM courses WHERE id = $1', [id]); }
    
    static async updateStats(id) {
        await query(`UPDATE courses SET total_lessons = (SELECT COUNT(*) FROM lessons WHERE course_id = $1), duration_hours = COALESCE((SELECT SUM(duration_minutes) / 60 FROM lessons WHERE course_id = $1), 0) WHERE id = $1`, [id]);
    }
    
    static async getFeatured(limit = 6) {
        const result = await query(
            `SELECT c.id, c.title, c.slug, c.short_description, c.thumbnail_url, c.price, c.average_rating, c.total_enrollments, u.first_name as instructor_first_name, u.last_name as instructor_last_name
             FROM courses c JOIN users u ON c.instructor_id = u.id
             WHERE c.is_published = true AND c.is_approved = true AND c.is_featured = true
             ORDER BY c.total_enrollments DESC LIMIT $1`, [limit]
        );
        return result.rows;
    }
}

module.exports = Course;
