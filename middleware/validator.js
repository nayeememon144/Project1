/**
 * Request Validation Middleware
 */

const { validationResult, body, param, query: queryValidator } = require('express-validator');

// Validation error handler
const validate = (req, res, next) => {
    const errors = validationResult(req);
    
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: errors.array().map(err => ({
                field: err.path,
                message: err.msg
            }))
        });
    }
    
    next();
};

// Common validation rules
const validationRules = {
    // Auth validations
    register: [
        body('email')
            .isEmail()
            .normalizeEmail()
            .withMessage('Please provide a valid email'),
        body('password')
            .isLength({ min: 8 })
            .withMessage('Password must be at least 8 characters')
            .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
            .withMessage('Password must contain uppercase, lowercase, and number'),
        body('first_name')
            .trim()
            .isLength({ min: 2, max: 50 })
            .withMessage('First name must be 2-50 characters'),
        body('last_name')
            .trim()
            .isLength({ min: 2, max: 50 })
            .withMessage('Last name must be 2-50 characters'),
        body('role')
            .optional()
            .isIn(['student', 'instructor'])
            .withMessage('Role must be student or instructor')
    ],
    
    login: [
        body('email')
            .isEmail()
            .normalizeEmail()
            .withMessage('Please provide a valid email'),
        body('password')
            .notEmpty()
            .withMessage('Password is required')
    ],
    
    // Course validations
    createCourse: [
        body('title')
            .trim()
            .isLength({ min: 5, max: 200 })
            .withMessage('Title must be 5-200 characters'),
        body('description')
            .trim()
            .isLength({ min: 20, max: 5000 })
            .withMessage('Description must be 20-5000 characters'),
        body('category_id')
            .isInt({ min: 1 })
            .withMessage('Valid category is required'),
        body('price')
            .optional()
            .isFloat({ min: 0 })
            .withMessage('Price must be a positive number'),
        body('difficulty')
            .isIn(['beginner', 'intermediate', 'advanced'])
            .withMessage('Difficulty must be beginner, intermediate, or advanced')
    ],
    
    // Lesson validations
    createLesson: [
        body('title')
            .trim()
            .isLength({ min: 3, max: 200 })
            .withMessage('Title must be 3-200 characters'),
        body('content')
            .optional()
            .isLength({ max: 50000 })
            .withMessage('Content is too long'),
        body('duration')
            .optional()
            .isInt({ min: 1 })
            .withMessage('Duration must be a positive integer (in minutes)'),
        body('order_index')
            .isInt({ min: 0 })
            .withMessage('Order index must be a non-negative integer')
    ],
    
    // Quiz validations
    createQuiz: [
        body('title')
            .trim()
            .isLength({ min: 3, max: 200 })
            .withMessage('Title must be 3-200 characters'),
        body('time_limit')
            .optional()
            .isInt({ min: 1, max: 300 })
            .withMessage('Time limit must be 1-300 minutes'),
        body('passing_score')
            .optional()
            .isInt({ min: 1, max: 100 })
            .withMessage('Passing score must be 1-100')
    ],
    
    // Question validations
    createQuestion: [
        body('question_text')
            .trim()
            .isLength({ min: 5, max: 1000 })
            .withMessage('Question must be 5-1000 characters'),
        body('question_type')
            .isIn(['multiple_choice', 'true_false', 'short_answer'])
            .withMessage('Invalid question type'),
        body('points')
            .optional()
            .isInt({ min: 1, max: 100 })
            .withMessage('Points must be 1-100'),
        body('options')
            .optional()
            .isArray()
            .withMessage('Options must be an array')
    ],
    
    // ID parameter validation
    idParam: [
        param('id')
            .isInt({ min: 1 })
            .withMessage('Invalid ID')
    ],
    
    // Pagination
    pagination: [
        queryValidator('page')
            .optional()
            .isInt({ min: 1 })
            .withMessage('Page must be a positive integer'),
        queryValidator('limit')
            .optional()
            .isInt({ min: 1, max: 100 })
            .withMessage('Limit must be 1-100')
    ]
};

module.exports = {
    validate,
    validationRules,
    body,
    param,
    queryValidator
};
