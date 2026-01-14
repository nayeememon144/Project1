/**
 * Request Logger Middleware
 */

const requestLogger = (req, res, next) => {
    const start = Date.now();
    
    res.on('finish', () => {
        const duration = Date.now() - start;
        const logLevel = res.statusCode >= 400 ? '⚠️' : '✅';
        
        console.log(
            `${logLevel} ${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms`
        );
    });
    
    next();
};

const logError = (error, req = null) => {
    const timestamp = new Date().toISOString();
    console.error(`[${timestamp}] ERROR:`, {
        message: error.message,
        stack: error.stack,
        ...(req && {
            method: req.method,
            url: req.originalUrl,
            body: req.body,
            user: req.user?.id
        })
    });
};

module.exports = {
    requestLogger,
    logError
};
