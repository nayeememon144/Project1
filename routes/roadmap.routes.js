/**
 * Career Roadmap Routes
 */

const express = require('express');
const router = express.Router();
const Roadmap = require('../models/Roadmap');
const { asyncHandler } = require('../middleware/errorHandler');
const { verifyToken, optionalAuth } = require('../middleware/auth');

// Get all roadmaps
router.get('/', asyncHandler(async (req, res) => {
    const roadmaps = await Roadmap.findAll();
    res.json({ success: true, data: { roadmaps } });
}));

// Get roadmap by slug
router.get('/slug/:slug', optionalAuth, asyncHandler(async (req, res) => {
    const roadmap = await Roadmap.findBySlug(req.params.slug);
    if (!roadmap) {
        return res.status(404).json({ success: false, message: 'Roadmap not found' });
    }
    
    const fullRoadmap = await Roadmap.getFullRoadmap(roadmap.id);
    let userProgress = null;
    
    if (req.user) {
        userProgress = await Roadmap.getUserProgress(req.user.id, roadmap.id);
    }
    
    res.json({ success: true, data: { roadmap: fullRoadmap, userProgress } });
}));

// Get roadmap by ID
router.get('/:id', optionalAuth, asyncHandler(async (req, res) => {
    const roadmap = await Roadmap.getFullRoadmap(req.params.id);
    if (!roadmap) {
        return res.status(404).json({ success: false, message: 'Roadmap not found' });
    }
    
    let userProgress = null;
    if (req.user) {
        userProgress = await Roadmap.getUserProgress(req.user.id, roadmap.id);
    }
    
    res.json({ success: true, data: { roadmap, userProgress } });
}));

// Start roadmap
router.post('/:id/start', verifyToken, asyncHandler(async (req, res) => {
    const progress = await Roadmap.startRoadmap(req.user.id, req.params.id);
    res.json({ success: true, message: 'Roadmap started', data: { progress } });
}));

// Update skill proficiency
router.put('/skills/:skillId', verifyToken, asyncHandler(async (req, res) => {
    const { proficiency_level } = req.body;
    const skill = await Roadmap.updateSkillProficiency(req.user.id, req.params.skillId, proficiency_level);
    res.json({ success: true, data: { skill } });
}));

// Get user's roadmap progress
router.get('/:id/progress', verifyToken, asyncHandler(async (req, res) => {
    const progress = await Roadmap.getUserProgress(req.user.id, req.params.id);
    res.json({ success: true, data: { progress } });
}));

module.exports = router;
