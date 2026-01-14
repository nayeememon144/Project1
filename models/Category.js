/**
 * Category Model
 */

const { query } = require('../config/database');

class Category {
    static async findAll() {
        const result = await query(
            `SELECT c.*, COUNT(co.id) as course_count 
             FROM categories c LEFT JOIN courses co ON c.id = co.category_id AND co.is_published = true
             WHERE c.is_active = true GROUP BY c.id ORDER BY c.name`
        );
        return result.rows;
    }
    
    static async findById(id) {
        const result = await query('SELECT * FROM categories WHERE id = $1', [id]);
        return result.rows[0];
    }
    
    static async findBySlug(slug) {
        const result = await query('SELECT * FROM categories WHERE slug = $1', [slug]);
        return result.rows[0];
    }
    
    static async create(data) {
        const { name, description, icon, parent_id } = data;
        const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        const result = await query(
            'INSERT INTO categories (name, slug, description, icon, parent_id) VALUES ($1, $2, $3, $4, $5) RETURNING *',
            [name, slug, description, icon, parent_id]
        );
        return result.rows[0];
    }
    
    static async update(id, updates) {
        const { name, description, icon, is_active } = updates;
        const result = await query(
            'UPDATE categories SET name = COALESCE($2, name), description = COALESCE($3, description), icon = COALESCE($4, icon), is_active = COALESCE($5, is_active) WHERE id = $1 RETURNING *',
            [id, name, description, icon, is_active]
        );
        return result.rows[0];
    }
}

module.exports = Category;
