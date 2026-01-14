/**
 * Notification Model
 */

const { query } = require('../config/database');

class Notification {
    static async create(data) {
        const { user_id, title, message, type = 'info', link } = data;
        const result = await query(
            'INSERT INTO notifications (user_id, title, message, type, link) VALUES ($1, $2, $3, $4, $5) RETURNING *',
            [user_id, title, message, type, link]
        );
        return result.rows[0];
    }
    
    static async findByUserId(userId, options = {}) {
        const { page = 1, limit = 20, unreadOnly = false } = options;
        const offset = (page - 1) * limit;
        
        let whereClause = 'WHERE user_id = $1';
        if (unreadOnly) whereClause += ' AND is_read = false';
        
        const result = await query(
            `SELECT * FROM notifications ${whereClause} ORDER BY created_at DESC LIMIT $2 OFFSET $3`,
            [userId, limit, offset]
        );
        return result.rows;
    }
    
    static async getUnreadCount(userId) {
        const result = await query('SELECT COUNT(*) FROM notifications WHERE user_id = $1 AND is_read = false', [userId]);
        return parseInt(result.rows[0].count);
    }
    
    static async markAsRead(id, userId) {
        await query('UPDATE notifications SET is_read = true WHERE id = $1 AND user_id = $2', [id, userId]);
    }
    
    static async markAllAsRead(userId) {
        await query('UPDATE notifications SET is_read = true WHERE user_id = $1', [userId]);
    }
    
    static async delete(id, userId) {
        await query('DELETE FROM notifications WHERE id = $1 AND user_id = $2', [id, userId]);
    }
    
    static async createBulk(userIds, notification) {
        const { title, message, type, link } = notification;
        for (const userId of userIds) {
            await this.create({ user_id: userId, title, message, type, link });
        }
    }
}

module.exports = Notification;
