/**
 * Leaderboard Model
 */

const { query } = require('../config/database');

class Leaderboard {
    static async getGlobal(limit = 50) {
        const result = await query(
            `SELECT l.*, u.first_name, u.last_name, u.avatar_url
             FROM leaderboard l JOIN users u ON l.user_id = u.id
             ORDER BY l.total_points DESC LIMIT $1`, [limit]
        );
        return result.rows.map((row, index) => ({ ...row, rank: index + 1 }));
    }
    
    static async getUserRank(userId) {
        const result = await query(
            `SELECT COUNT(*) + 1 as rank FROM leaderboard WHERE total_points > (SELECT total_points FROM leaderboard WHERE user_id = $1)`,
            [userId]
        );
        return parseInt(result.rows[0].rank);
    }
    
    static async getUserStats(userId) {
        const result = await query('SELECT * FROM leaderboard WHERE user_id = $1', [userId]);
        if (result.rows[0]) {
            result.rows[0].rank = await this.getUserRank(userId);
        }
        return result.rows[0];
    }
    
    static async addPoints(userId, points) {
        await query('UPDATE leaderboard SET total_points = total_points + $1, updated_at = CURRENT_TIMESTAMP WHERE user_id = $2', [points, userId]);
    }
    
    static async updateStreak(userId, streak) {
        await query(
            `UPDATE leaderboard SET current_streak = $1, longest_streak = GREATEST(longest_streak, $1), updated_at = CURRENT_TIMESTAMP WHERE user_id = $2`,
            [streak, userId]
        );
    }
    
    static async getWeeklyTop(limit = 10) {
        const result = await query(
            `SELECT l.*, u.first_name, u.last_name, u.avatar_url FROM leaderboard l
             JOIN users u ON l.user_id = u.id WHERE l.updated_at > NOW() - INTERVAL '7 days'
             ORDER BY l.total_points DESC LIMIT $1`, [limit]
        );
        return result.rows;
    }
}

module.exports = Leaderboard;
