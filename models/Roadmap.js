/**
 * Career Roadmap Model
 */

const { query } = require('../config/database');

class Roadmap {
    static async findAll() {
        const result = await query(
            `SELECT r.*, COUNT(DISTINCT rs.id) as skill_count, COUNT(DISTINCT rc.id) as course_count
             FROM career_roadmaps r
             LEFT JOIN roadmap_skills rs ON r.id = rs.roadmap_id
             LEFT JOIN roadmap_courses rc ON r.id = rc.roadmap_id
             WHERE r.is_active = true GROUP BY r.id ORDER BY r.title`
        );
        return result.rows;
    }
    
    static async findById(id) {
        const result = await query('SELECT * FROM career_roadmaps WHERE id = $1', [id]);
        return result.rows[0];
    }
    
    static async findBySlug(slug) {
        const result = await query('SELECT * FROM career_roadmaps WHERE slug = $1', [slug]);
        return result.rows[0];
    }
    
    static async getFullRoadmap(id) {
        const roadmap = await this.findById(id);
        if (!roadmap) return null;
        
        const skills = await query('SELECT * FROM roadmap_skills WHERE roadmap_id = $1 ORDER BY order_index', [id]);
        const courses = await query(
            `SELECT rc.*, c.title, c.slug, c.thumbnail_url, c.difficulty, c.duration_hours
             FROM roadmap_courses rc JOIN courses c ON rc.course_id = c.id WHERE rc.roadmap_id = $1 ORDER BY rc.order_index`, [id]
        );
        const projects = await query('SELECT * FROM project_suggestions WHERE roadmap_id = $1 ORDER BY difficulty', [id]);
        
        roadmap.skills = skills.rows;
        roadmap.courses = courses.rows;
        roadmap.projects = projects.rows;
        return roadmap;
    }
    
    static async getUserProgress(userId, roadmapId) {
        const progress = await query('SELECT * FROM user_roadmap_progress WHERE user_id = $1 AND roadmap_id = $2', [userId, roadmapId]);
        const skills = await query(
            `SELECT rs.*, us.proficiency_level FROM roadmap_skills rs
             LEFT JOIN user_skills us ON rs.id = us.skill_id AND us.user_id = $1 WHERE rs.roadmap_id = $2 ORDER BY rs.order_index`,
            [userId, roadmapId]
        );
        const completedCourses = await query(
            `SELECT rc.course_id FROM roadmap_courses rc
             JOIN enrollments e ON rc.course_id = e.course_id WHERE rc.roadmap_id = $1 AND e.user_id = $2 AND e.is_completed = true`,
            [roadmapId, userId]
        );
        
        return { progress: progress.rows[0], skills: skills.rows, completedCourseIds: completedCourses.rows.map(r => r.course_id) };
    }
    
    static async startRoadmap(userId, roadmapId) {
        const result = await query(
            'INSERT INTO user_roadmap_progress (user_id, roadmap_id) VALUES ($1, $2) ON CONFLICT DO NOTHING RETURNING *',
            [userId, roadmapId]
        );
        return result.rows[0];
    }
    
    static async updateSkillProficiency(userId, skillId, level) {
        const result = await query(
            `INSERT INTO user_skills (user_id, skill_id, proficiency_level) VALUES ($1, $2, $3)
             ON CONFLICT (user_id, skill_id) DO UPDATE SET proficiency_level = $3 RETURNING *`,
            [userId, skillId, level]
        );
        return result.rows[0];
    }
}

module.exports = Roadmap;
