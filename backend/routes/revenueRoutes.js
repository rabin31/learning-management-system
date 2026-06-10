// routes/revenueRoutes.js
const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/authMiddleware');
const {
    getInstructorRevenue,
    getCourseRevenue
} = require('../controllers/revenueController');

// Get instructor's overall revenue analytics
router.get('/instructor/revenue', authMiddleware, getInstructorRevenue);

// Get specific course revenue details
router.get('/instructor/revenue/course/:courseId', authMiddleware, getCourseRevenue);

module.exports = router;