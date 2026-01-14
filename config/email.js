/**
 * Email Configuration
 */

const nodemailer = require('nodemailer');

// Create transporter
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    secure: false,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

// Email templates
const emailTemplates = {
    welcome: (userName) => ({
        subject: 'Welcome to EduVerse! 🎓',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h1 style="color: #6366f1;">Welcome to EduVerse!</h1>
                <p>Hi ${userName},</p>
                <p>Thank you for joining EduVerse, your gateway to unlimited learning!</p>
                <p>Start exploring thousands of courses and begin your learning journey today.</p>
                <a href="${process.env.FRONTEND_URL}" style="display: inline-block; padding: 12px 24px; background: #6366f1; color: white; text-decoration: none; border-radius: 6px;">Get Started</a>
            </div>
        `
    }),
    
    courseEnrollment: (userName, courseName) => ({
        subject: `You're enrolled in ${courseName}! 📚`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h1 style="color: #6366f1;">Course Enrollment Confirmed!</h1>
                <p>Hi ${userName},</p>
                <p>You've successfully enrolled in <strong>${courseName}</strong>.</p>
                <p>Start learning now and track your progress in your dashboard.</p>
                <a href="${process.env.FRONTEND_URL}/dashboard" style="display: inline-block; padding: 12px 24px; background: #6366f1; color: white; text-decoration: none; border-radius: 6px;">Go to Dashboard</a>
            </div>
        `
    }),
    
    examResult: (userName, examName, score, passed) => ({
        subject: `Your ${examName} Results Are Ready! 📊`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h1 style="color: ${passed ? '#10b981' : '#ef4444'};">${passed ? 'Congratulations!' : 'Keep Learning!'}</h1>
                <p>Hi ${userName},</p>
                <p>Your results for <strong>${examName}</strong> are ready:</p>
                <div style="text-align: center; padding: 20px; background: #f3f4f6; border-radius: 8px;">
                    <span style="font-size: 48px; font-weight: bold; color: ${passed ? '#10b981' : '#ef4444'};">${score}%</span>
                    <p style="margin: 10px 0 0 0;">${passed ? 'You Passed! 🎉' : 'Try Again - You can do it!'}</p>
                </div>
            </div>
        `
    }),
    
    resetPassword: (userName, resetLink) => ({
        subject: 'Reset Your EduVerse Password 🔐',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h1 style="color: #6366f1;">Password Reset Request</h1>
                <p>Hi ${userName},</p>
                <p>We received a request to reset your password. Click the button below to create a new password:</p>
                <a href="${resetLink}" style="display: inline-block; padding: 12px 24px; background: #6366f1; color: white; text-decoration: none; border-radius: 6px;">Reset Password</a>
                <p style="margin-top: 20px; color: #666;">This link expires in 1 hour. If you didn't request this, please ignore this email.</p>
            </div>
        `
    }),
    
    certificate: (userName, courseName) => ({
        subject: `Your Certificate for ${courseName} is Ready! 🏆`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h1 style="color: #6366f1;">Congratulations, ${userName}! 🎉</h1>
                <p>You've successfully completed <strong>${courseName}</strong>!</p>
                <p>Your certificate is now available for download in your dashboard.</p>
                <a href="${process.env.FRONTEND_URL}/dashboard/certificates" style="display: inline-block; padding: 12px 24px; background: #6366f1; color: white; text-decoration: none; border-radius: 6px;">View Certificate</a>
            </div>
        `
    })
};

// Send email function
const sendEmail = async (to, template, ...args) => {
    try {
        const { subject, html } = emailTemplates[template](...args);
        
        const mailOptions = {
            from: `"EduVerse" <${process.env.SMTP_USER}>`,
            to,
            subject,
            html
        };
        
        if (process.env.NODE_ENV === 'production') {
            await transporter.sendMail(mailOptions);
            console.log(`📧 Email sent to ${to}: ${subject}`);
        } else {
            console.log(`📧 [DEV] Email would be sent to ${to}: ${subject}`);
        }
        
        return true;
    } catch (error) {
        console.error('Email sending failed:', error);
        return false;
    }
};

module.exports = {
    transporter,
    sendEmail,
    emailTemplates
};
