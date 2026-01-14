/**
 * Database Seed Script
 * Run: npm run db:seed
 */

require('dotenv').config();
const bcrypt = require('bcryptjs');
const { Pool } = require('pg');

const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'eduverse',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password'
});

async function seedDatabase() {
    console.log('🌱 Seeding EduVerse database...\n');
    
    try {
        // Hash passwords
        const passwordHash = await bcrypt.hash('Password123', 10);
        
        // Seed Users
        console.log('Creating users...');
        await pool.query(`
            INSERT INTO users (email, password_hash, first_name, last_name, role, is_verified) VALUES
            ('admin@eduverse.com', $1, 'Admin', 'User', 'admin', true),
            ('instructor@eduverse.com', $1, 'John', 'Smith', 'instructor', true),
            ('instructor2@eduverse.com', $1, 'Sarah', 'Johnson', 'instructor', true),
            ('student@eduverse.com', $1, 'Alice', 'Brown', 'student', true),
            ('student2@eduverse.com', $1, 'Bob', 'Wilson', 'student', true)
            ON CONFLICT (email) DO NOTHING
        `, [passwordHash]);
        
        // Seed Categories
        console.log('Creating categories...');
        await pool.query(`
            INSERT INTO categories (name, slug, description, icon) VALUES
            ('Web Development', 'web-development', 'Learn to build modern websites and web applications', 'code'),
            ('Mobile Development', 'mobile-development', 'Create mobile apps for iOS and Android', 'smartphone'),
            ('Data Science', 'data-science', 'Master data analysis, ML, and AI', 'bar-chart'),
            ('Cloud Computing', 'cloud-computing', 'AWS, Azure, and Google Cloud certifications', 'cloud'),
            ('Cybersecurity', 'cybersecurity', 'Protect systems and networks from threats', 'shield'),
            ('UI/UX Design', 'ui-ux-design', 'Design beautiful and user-friendly interfaces', 'palette'),
            ('DevOps', 'devops', 'CI/CD, Docker, Kubernetes, and more', 'settings'),
            ('Blockchain', 'blockchain', 'Cryptocurrency and decentralized applications', 'link'),
            ('Artificial Intelligence', 'artificial-intelligence', 'Deep learning, NLP, and computer vision', 'cpu'),
            ('Database Management', 'database-management', 'SQL, NoSQL, and database administration', 'database')
            ON CONFLICT (slug) DO NOTHING
        `);
        
        // Seed Courses
        console.log('Creating courses...');
        await pool.query(`
            INSERT INTO courses (instructor_id, category_id, title, slug, description, short_description, price, difficulty, duration_hours, is_published, is_approved, requirements, learning_outcomes, tags) VALUES
            (2, 1, 'Complete Web Development Bootcamp', 'complete-web-development-bootcamp', 
             'Master web development from scratch! This comprehensive bootcamp covers HTML, CSS, JavaScript, React, Node.js, and more. Build 20+ real-world projects and become a full-stack developer.',
             'Become a full-stack web developer with this comprehensive bootcamp covering frontend and backend technologies.',
             49.99, 'beginner', 60, true, true,
             ARRAY['Basic computer skills', 'No coding experience required'],
             ARRAY['Build responsive websites', 'Master JavaScript and React', 'Create REST APIs with Node.js', 'Deploy applications to the cloud'],
             ARRAY['javascript', 'react', 'nodejs', 'html', 'css']),
            
            (2, 1, 'React.js Masterclass', 'reactjs-masterclass',
             'Deep dive into React.js and build modern, scalable applications. Learn hooks, context, Redux, and advanced patterns used in production applications.',
             'Master React.js with hooks, context API, Redux, and build production-ready applications.',
             39.99, 'intermediate', 40, true, true,
             ARRAY['JavaScript fundamentals', 'Basic HTML/CSS knowledge'],
             ARRAY['Master React hooks', 'State management with Redux', 'Build scalable applications', 'Testing React components'],
             ARRAY['react', 'redux', 'javascript', 'frontend']),
            
            (3, 3, 'Data Science with Python', 'data-science-with-python',
             'Learn data science from scratch using Python. Cover statistics, pandas, NumPy, visualization, machine learning with scikit-learn, and real-world projects.',
             'Complete data science course covering Python, pandas, visualization, and machine learning.',
             59.99, 'beginner', 50, true, true,
             ARRAY['Basic programming knowledge', 'High school mathematics'],
             ARRAY['Python for data analysis', 'Data visualization', 'Machine learning basics', 'Real-world data projects'],
             ARRAY['python', 'data-science', 'machine-learning', 'pandas']),
            
            (3, 9, 'Deep Learning A-Z', 'deep-learning-a-z',
             'Master deep learning with TensorFlow and PyTorch. Build neural networks, CNNs, RNNs, GANs, and solve real AI problems.',
             'Comprehensive deep learning course covering neural networks, TensorFlow, and PyTorch.',
             79.99, 'advanced', 45, true, true,
             ARRAY['Python programming', 'Basic machine learning knowledge', 'Linear algebra basics'],
             ARRAY['Build neural networks from scratch', 'Master TensorFlow and PyTorch', 'Implement CNNs and RNNs', 'Create generative AI models'],
             ARRAY['deep-learning', 'tensorflow', 'pytorch', 'ai']),
            
            (2, 4, 'AWS Certified Solutions Architect', 'aws-certified-solutions-architect',
             'Prepare for the AWS Solutions Architect certification. Learn to design highly available, cost-efficient, and scalable systems on AWS.',
             'Complete preparation for AWS Solutions Architect Associate certification exam.',
             69.99, 'intermediate', 35, true, true,
             ARRAY['Basic IT knowledge', 'Understanding of networking concepts'],
             ARRAY['Pass AWS SA exam', 'Design scalable architectures', 'Implement AWS best practices', 'Cost optimization strategies'],
             ARRAY['aws', 'cloud', 'devops', 'certification'])
            ON CONFLICT (slug) DO NOTHING
        `);
        
        // Seed Lessons
        console.log('Creating lessons...');
        await pool.query(`
            INSERT INTO lessons (course_id, title, content, duration_minutes, order_index, is_preview) VALUES
            (1, 'Introduction to Web Development', 'Welcome to the Complete Web Development Bootcamp! In this lesson, we will explore what web development is and the technologies we will learn.', 15, 1, true),
            (1, 'Setting Up Your Development Environment', 'Learn how to set up VS Code, install Node.js, and configure your development tools for maximum productivity.', 20, 2, true),
            (1, 'HTML Fundamentals', 'Master the building blocks of the web. Learn HTML tags, attributes, semantic HTML, and document structure.', 45, 3, false),
            (1, 'CSS Styling Basics', 'Make your websites beautiful with CSS. Learn selectors, properties, box model, and layout techniques.', 50, 4, false),
            (1, 'JavaScript Essentials', 'Add interactivity to your websites. Learn variables, functions, DOM manipulation, and events.', 60, 5, false),
            (1, 'Building Your First Website', 'Apply everything you learned to build a complete responsive website from scratch.', 90, 6, false),
            
            (2, 'React Introduction', 'What is React and why use it? Understanding the component-based architecture.', 20, 1, true),
            (2, 'JSX and Components', 'Learn JSX syntax and create your first React components.', 35, 2, false),
            (2, 'State and Props', 'Understand state management and passing data with props.', 45, 3, false),
            (2, 'React Hooks Deep Dive', 'Master useState, useEffect, useContext, and custom hooks.', 60, 4, false),
            
            (3, 'Python for Data Science', 'Python basics and setting up Jupyter Notebook for data analysis.', 30, 1, true),
            (3, 'NumPy Fundamentals', 'Learn numerical computing with NumPy arrays and operations.', 45, 2, false),
            (3, 'Pandas for Data Analysis', 'Master DataFrames, data cleaning, and manipulation with Pandas.', 60, 3, false),
            (3, 'Data Visualization', 'Create stunning visualizations with Matplotlib and Seaborn.', 50, 4, false)
        `);
        
        // Seed Quizzes
        console.log('Creating quizzes...');
        await pool.query(`
            INSERT INTO quizzes (course_id, lesson_id, title, description, time_limit_minutes, passing_score) VALUES
            (1, 3, 'HTML Fundamentals Quiz', 'Test your knowledge of HTML basics', 15, 70),
            (1, 5, 'JavaScript Basics Quiz', 'Test your JavaScript fundamentals', 20, 70),
            (2, 4, 'React Hooks Quiz', 'Test your understanding of React Hooks', 15, 75),
            (3, 3, 'Pandas Quiz', 'Test your Pandas data manipulation skills', 20, 70)
        `);
        
        // Seed Questions
        console.log('Creating questions...');
        await pool.query(`
            INSERT INTO questions (quiz_id, question_text, question_type, points, order_index, explanation) VALUES
            (1, 'What does HTML stand for?', 'multiple_choice', 1, 1, 'HTML stands for HyperText Markup Language'),
            (1, 'Which tag is used for the largest heading?', 'multiple_choice', 1, 2, 'H1 is the largest heading tag'),
            (1, 'HTML is a programming language.', 'true_false', 1, 3, 'HTML is a markup language, not a programming language'),
            (1, 'Which attribute is used to provide alternative text for images?', 'multiple_choice', 1, 4, 'The alt attribute provides alternative text'),
            
            (2, 'Which keyword is used to declare a variable in JavaScript?', 'multiple_choice', 1, 1, 'let, const, and var can declare variables'),
            (2, 'JavaScript is the same as Java.', 'true_false', 1, 2, 'JavaScript and Java are different languages'),
            (2, 'What is the correct syntax for a function declaration?', 'multiple_choice', 1, 3, 'function keyword followed by name and parameters'),
            
            (3, 'Which hook is used for side effects in React?', 'multiple_choice', 2, 1, 'useEffect is used for side effects'),
            (3, 'useState returns an array with two elements.', 'true_false', 1, 2, 'useState returns [state, setState]'),
            (3, 'Custom hooks must start with "use".', 'true_false', 1, 3, 'This is a React convention for hooks')
        `);
        
        // Seed Question Options
        console.log('Creating question options...');
        await pool.query(`
            INSERT INTO question_options (question_id, option_text, is_correct, order_index) VALUES
            (1, 'HyperText Markup Language', true, 1),
            (1, 'High Tech Modern Language', false, 2),
            (1, 'Home Tool Markup Language', false, 3),
            (1, 'Hyperlinks Text Mark Language', false, 4),
            
            (2, '<h1>', true, 1),
            (2, '<h6>', false, 2),
            (2, '<heading>', false, 3),
            (2, '<head>', false, 4),
            
            (3, 'True', false, 1),
            (3, 'False', true, 2),
            
            (4, 'alt', true, 1),
            (4, 'src', false, 2),
            (4, 'title', false, 3),
            (4, 'href', false, 4),
            
            (5, 'let', true, 1),
            (5, 'variable', false, 2),
            (5, 'v', false, 3),
            (5, 'int', false, 4),
            
            (6, 'True', false, 1),
            (6, 'False', true, 2),
            
            (7, 'function myFunc() {}', true, 1),
            (7, 'func myFunc() {}', false, 2),
            (7, 'def myFunc() {}', false, 3),
            (7, 'create function myFunc() {}', false, 4),
            
            (8, 'useEffect', true, 1),
            (8, 'useState', false, 2),
            (8, 'useContext', false, 3),
            (8, 'useReducer', false, 4),
            
            (9, 'True', true, 1),
            (9, 'False', false, 2),
            
            (10, 'True', true, 1),
            (10, 'False', false, 2)
        `);
        
        // Seed Career Roadmaps
        console.log('Creating career roadmaps...');
        await pool.query(`
            INSERT INTO career_roadmaps (title, slug, description, icon, estimated_duration_weeks) VALUES
            ('Full Stack Web Developer', 'full-stack-web-developer', 'Become a complete full-stack developer capable of building modern web applications from frontend to backend.', 'code', 24),
            ('Data Scientist', 'data-scientist', 'Master data analysis, machine learning, and AI to become a data scientist.', 'bar-chart', 20),
            ('Cloud Architect', 'cloud-architect', 'Learn to design and implement cloud solutions on AWS, Azure, or GCP.', 'cloud', 16),
            ('DevOps Engineer', 'devops-engineer', 'Master CI/CD, containerization, and infrastructure automation.', 'settings', 18)
        `);
        
        // Seed Roadmap Skills
        console.log('Creating roadmap skills...');
        await pool.query(`
            INSERT INTO roadmap_skills (roadmap_id, name, description, order_index, is_required) VALUES
            (1, 'HTML & CSS', 'Foundation of web development', 1, true),
            (1, 'JavaScript', 'Programming language of the web', 2, true),
            (1, 'React/Vue/Angular', 'Modern frontend framework', 3, true),
            (1, 'Node.js', 'Server-side JavaScript runtime', 4, true),
            (1, 'Databases', 'SQL and NoSQL databases', 5, true),
            (1, 'Git & GitHub', 'Version control', 6, true),
            
            (2, 'Python', 'Primary language for data science', 1, true),
            (2, 'Statistics', 'Foundation of data analysis', 2, true),
            (2, 'Pandas & NumPy', 'Data manipulation libraries', 3, true),
            (2, 'Machine Learning', 'ML algorithms and techniques', 4, true),
            (2, 'Deep Learning', 'Neural networks and AI', 5, false)
        `);
        
        // Seed Project Suggestions
        console.log('Creating project suggestions...');
        await pool.query(`
            INSERT INTO project_suggestions (roadmap_id, title, description, difficulty, estimated_hours, skills_required) VALUES
            (1, 'Personal Portfolio Website', 'Build a responsive portfolio to showcase your work', 'beginner', 10, ARRAY['HTML', 'CSS', 'JavaScript']),
            (1, 'E-commerce Store', 'Full-stack online store with cart and checkout', 'intermediate', 40, ARRAY['React', 'Node.js', 'Database']),
            (1, 'Social Media Dashboard', 'Real-time dashboard with authentication', 'advanced', 60, ARRAY['React', 'Node.js', 'WebSockets']),
            
            (2, 'Data Analysis Project', 'Analyze a real-world dataset and create visualizations', 'beginner', 15, ARRAY['Python', 'Pandas', 'Matplotlib']),
            (2, 'ML Prediction Model', 'Build a machine learning model to make predictions', 'intermediate', 30, ARRAY['Python', 'Scikit-learn', 'Pandas']),
            (2, 'Deep Learning Image Classifier', 'CNN-based image classification system', 'advanced', 50, ARRAY['Python', 'TensorFlow', 'Deep Learning'])
        `);
        
        // Seed sample enrollments
        console.log('Creating sample enrollments...');
        await pool.query(`
            INSERT INTO enrollments (user_id, course_id, progress_percentage, completed_lessons) VALUES
            (4, 1, 50, 3),
            (4, 2, 25, 1),
            (5, 1, 75, 5),
            (5, 3, 30, 2)
            ON CONFLICT (user_id, course_id) DO NOTHING
        `);
        
        // Initialize leaderboard
        console.log('Creating leaderboard entries...');
        await pool.query(`
            INSERT INTO leaderboard (user_id, total_points, courses_completed, quizzes_completed) VALUES
            (4, 250, 0, 3),
            (5, 180, 0, 2)
            ON CONFLICT (user_id) DO NOTHING
        `);
        
        console.log('\n✅ Database seeded successfully!');
        console.log('\n📝 Test Accounts:');
        console.log('  Admin:      admin@eduverse.com / Password123');
        console.log('  Instructor: instructor@eduverse.com / Password123');
        console.log('  Student:    student@eduverse.com / Password123');
        
    } catch (error) {
        console.error('❌ Database seeding failed:', error.message);
        console.error(error);
        process.exit(1);
    } finally {
        await pool.end();
    }
}

seedDatabase();
