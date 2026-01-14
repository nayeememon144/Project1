/**
 * Database Initialization Script
 * Run: npm run db:init
 */

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'eduverse',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password'
});

async function initDatabase() {
    console.log('🚀 Initializing EduVerse database...\n');
    
    try {
        // Read schema file
        const schemaPath = path.join(__dirname, 'schema.sql');
        const schema = fs.readFileSync(schemaPath, 'utf8');
        
        // Execute schema
        await pool.query(schema);
        
        console.log('✅ Database schema created successfully!\n');
        console.log('Tables created:');
        console.log('  - users');
        console.log('  - categories');
        console.log('  - courses');
        console.log('  - lessons');
        console.log('  - enrollments');
        console.log('  - lesson_progress');
        console.log('  - quizzes');
        console.log('  - questions');
        console.log('  - question_options');
        console.log('  - quiz_attempts');
        console.log('  - user_answers');
        console.log('  - exams');
        console.log('  - exam_questions');
        console.log('  - exam_attempts');
        console.log('  - certificates');
        console.log('  - reviews');
        console.log('  - notifications');
        console.log('  - career_roadmaps');
        console.log('  - roadmap_skills');
        console.log('  - roadmap_courses');
        console.log('  - user_roadmap_progress');
        console.log('  - user_skills');
        console.log('  - project_suggestions');
        console.log('  - leaderboard');
        console.log('  - activity_log');
        console.log('\n🎉 Database initialization complete!');
        
    } catch (error) {
        console.error('❌ Database initialization failed:', error.message);
        process.exit(1);
    } finally {
        await pool.end();
    }
}

initDatabase();
