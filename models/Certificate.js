/**
 * Certificate Model
 */

const { query } = require('../config/database');
const { v4: uuidv4 } = require('uuid');

class Certificate {
    static async create(userId, courseId) {
        const certificateNumber = `EDU-${Date.now()}-${uuidv4().slice(0, 8).toUpperCase()}`;
        
        const result = await query(
            `INSERT INTO certificates (user_id, course_id, certificate_number)
             VALUES ($1, $2, $3) ON CONFLICT (user_id, course_id) DO NOTHING RETURNING *`,
            [userId, courseId, certificateNumber]
        );
        return result.rows[0];
    }
    
    static async findByUser(userId) {
        const result = await query(
            `SELECT cert.*, c.title as course_title, c.thumbnail_url, u.first_name as instructor_first_name, u.last_name as instructor_last_name
             FROM certificates cert
             JOIN courses c ON cert.course_id = c.id
             JOIN users u ON c.instructor_id = u.id
             WHERE cert.user_id = $1 ORDER BY cert.issued_at DESC`, [userId]
        );
        return result.rows;
    }
    
    static async findByCertificateNumber(certificateNumber) {
        const result = await query(
            `SELECT cert.*, c.title as course_title, u.first_name, u.last_name, inst.first_name as instructor_first_name, inst.last_name as instructor_last_name
             FROM certificates cert
             JOIN courses c ON cert.course_id = c.id
             JOIN users u ON cert.user_id = u.id
             JOIN users inst ON c.instructor_id = inst.id
             WHERE cert.certificate_number = $1`, [certificateNumber]
        );
        return result.rows[0];
    }
    
    static async verify(certificateNumber) {
        const cert = await this.findByCertificateNumber(certificateNumber);
        return cert ? { valid: true, certificate: cert } : { valid: false };
    }
}

module.exports = Certificate;
