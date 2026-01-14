/**
 * File Upload Middleware
 * Handles video, PDF, and image uploads
 */

const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');

// Ensure upload directories exist
const uploadDirs = ['uploads', 'uploads/videos', 'uploads/pdfs', 'uploads/images', 'uploads/avatars', 'uploads/certificates'];
uploadDirs.forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
});

// Storage configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        let uploadPath = 'uploads/';
        
        if (file.mimetype.startsWith('video/')) {
            uploadPath += 'videos/';
        } else if (file.mimetype === 'application/pdf') {
            uploadPath += 'pdfs/';
        } else if (file.mimetype.startsWith('image/')) {
            if (req.uploadType === 'avatar') {
                uploadPath += 'avatars/';
            } else {
                uploadPath += 'images/';
            }
        }
        
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
        cb(null, uniqueName);
    }
});

// File filter
const fileFilter = (req, file, cb) => {
    const allowedVideoTypes = ['video/mp4', 'video/webm', 'video/ogg'];
    const allowedImageTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    const allowedDocTypes = ['application/pdf'];
    
    const allowedTypes = [...allowedVideoTypes, ...allowedImageTypes, ...allowedDocTypes];
    
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error(`File type ${file.mimetype} is not allowed. Allowed types: ${allowedTypes.join(', ')}`), false);
    }
};

// Multer configuration
const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: parseInt(process.env.MAX_FILE_SIZE) || 50 * 1024 * 1024 // 50MB default
    }
});

// Upload middleware for different file types
const uploadVideo = upload.single('video');
const uploadPDF = upload.single('pdf');
const uploadImage = upload.single('image');
const uploadAvatar = (req, res, next) => {
    req.uploadType = 'avatar';
    upload.single('avatar')(req, res, next);
};
const uploadMultiple = upload.array('files', 10);
const uploadMixed = upload.fields([
    { name: 'video', maxCount: 1 },
    { name: 'pdf', maxCount: 5 },
    { name: 'images', maxCount: 10 }
]);

// Delete file helper
const deleteFile = (filePath) => {
    return new Promise((resolve, reject) => {
        fs.unlink(filePath, (err) => {
            if (err && err.code !== 'ENOENT') {
                reject(err);
            } else {
                resolve();
            }
        });
    });
};

// Get file URL helper
const getFileUrl = (filename, type = 'images') => {
    return `/uploads/${type}/${filename}`;
};

module.exports = {
    upload,
    uploadVideo,
    uploadPDF,
    uploadImage,
    uploadAvatar,
    uploadMultiple,
    uploadMixed,
    deleteFile,
    getFileUrl
};
