/**
 * User Model
 */

const { query, transaction } = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
    static async create(userData) {
        const { email, password, first_name, last_name, role = 'student' } = userData;
        
        const passwordHash = await bcrypt.hash(password, 10);
        
        const result = await query(
            `INSERT INTO users (email, password_hash, first_name, last_name, role)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING id, email, first_name, last_name, role, created_at`,
            [email, passwordHash, first_name, last_name, role]
        );
        
        // Initialize leaderboard entry for students
        if (role === 'student') {
            await query(
                'INSERT INTO leaderboard (user_id) VALUES ($1) ON CONFLICT DO NOTHING',
                [result.rows[0].id]
            );
        }
        
        return result.rows[0];
    }
    
    static async findById(id) {
        const result = await query(
            `SELECT id, email, first_name, last_name, role, avatar_url, bio, phone,
                    is_active, is_verified, learning_streak, last_login_at, created_at
             FROM users WHERE id = $1`,
            [id]
        );
        return result.rows[0];
    }
    
    static async findByEmail(email) {
        const result = await query(
            'SELECT * FROM users WHERE email = $1',
            [email]
        );
        return result.rows[0];
    }
    
    static async findAll(options = {}) {
        const { role, is_active, page = 1, limit = 20, search } = options;
        const offset = (page - 1) * limit;
        
        let whereClause = 'WHERE 1=1';
        const params = [];
        let paramCount = 0;
        
        if (role) {
            paramCount++;
            whereClause += ` AND role = $${paramCount}`;
            params.push(role);
        }
        
        if (is_active !== undefined) {
            paramCount++;
            whereClause += ` AND is_active = $${paramCount}`;
            params.push(is_active);
        }
        
        if (search) {
            paramCount++;
            whereClause += ` AND (first_name ILIKE $${paramCount} OR last_name ILIKE $${paramCount} OR email ILIKE $${paramCount})`;
            params.push(`%${search}%`);
        }
        
        params.push(limit, offset);
        
        const result = await query(
            `SELECT id, email, first_name, last_name, role, avatar_url, is_active, is_verified, created_at
             FROM users ${whereClause}
             ORDER BY created_at DESC
             LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`,
            params
        );
        
        const countResult = await query(
            `SELECT COUNT(*) FROM users ${whereClause}`,
            params.slice(0, -2)
        );
        
        return {
            users: result.rows,
            total: parseInt(countResult.rows[0].count),
            page,
            totalPages: Math.ceil(countResult.rows[0].count / limit)
        };
    }
    
    static async update(id, updates) {
        const allowedFields = ['first_name', 'last_name', 'avatar_url', 'bio', 'phone', 'is_active', 'is_verified'];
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
            `UPDATE users SET ${setClause.join(', ')}
             WHERE id = $1
             RETURNING id, email, first_name, last_name, role, avatar_url, bio, phone, is_active, is_verified`,
            params
        );
        
        return result.rows[0];
    }
    
    static async updatePassword(id, newPassword) {
        const passwordHash = await bcrypt.hash(newPassword, 10);
        await query(
            'UPDATE users SET password_hash = $1 WHERE id = $2',
            [passwordHash, id]
        );
    }
    
    static async validatePassword(user, password) {
        return bcrypt.compare(password, user.password_hash);
    }
    
    static async updateLoginTime(id) {
        await query(
            'UPDATE users SET last_login_at = CURRENT_TIMESTAMP WHERE id = $1',
            [id]
        );
    }
    
    static async updateStreak(id) {
        // Update learning streak logic
        await query(
            `UPDATE users SET learning_streak = learning_streak + 1 WHERE id = $1`,
            [id]
        );
    }
    
    static async delete(id) {
        await query('DELETE FROM users WHERE id = $1', [id]);
    }
    
    static async getStats(id) {
        const result = await query(
            `SELECT 
                (SELECT COUNT(*) FROM enrollments WHERE user_id = $1) as enrolled_courses,
                (SELECT COUNT(*) FROM enrollments WHERE user_id = $1 AND is_completed = true) as completed_courses,
                (SELECT COUNT(*) FROM quiz_attempts WHERE user_id = $1) as quizzes_taken,
                (SELECT COUNT(*) FROM certificates WHERE user_id = $1) as certificates_earned,
                (SELECT COALESCE(total_points, 0) FROM leaderboard WHERE user_id = $1) as total_points,
                (SELECT learning_streak FROM users WHERE id = $1) as learning_streak`,
            [id]
        );
        return result.rows[0];
    }
}

module.exports = User;
