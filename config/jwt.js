/**
 * JWT Configuration
 */

module.exports = {
    secret: process.env.JWT_SECRET || 'eduverse_super_secret_key_2024',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    algorithm: 'HS256',
    
    // Token types
    tokenTypes: {
        ACCESS: 'access',
        REFRESH: 'refresh',
        RESET_PASSWORD: 'reset_password',
        EMAIL_VERIFICATION: 'email_verification'
    },
    
    // Expiration times for different token types
    expirationTimes: {
        access: '1d',
        refresh: '7d',
        reset_password: '1h',
        email_verification: '24h'
    }
};
