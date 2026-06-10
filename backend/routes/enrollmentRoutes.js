// routes/enrollmentRoutes.js - ENHANCED ENROLLMENT ROUTES
const express = require('express');
const router = express.Router();
const { authenticateToken, authorizeRole } = require('../middlewares/authMiddleware');
const enrollmentController = require('../controllers/enrollmentController');

// ============================================================================
// ENROLLMENT MANAGEMENT
// ============================================================================

/**
 * @route   POST /api/enrollment/enroll/:courseId
 * @desc    Enroll in a course
 * @access  Student only
 */
router.post(
  '/enroll/:courseId',
  authenticateToken,
  authorizeRole(['student']),
  enrollmentController.enrollInCourse
);

/**
 * @route   GET /api/enrollment/my-enrollments
 * @desc    Get all enrollments for current student
 * @access  Student only
 */
router.get(
  '/my-enrollments',
  authenticateToken,
  authorizeRole(['student']),
  enrollmentController.getStudentEnrollments
);

/**
 * @route   GET /api/enrollment/check/:courseId
 * @desc    Check if student is enrolled in a course
 * @access  Student only
 */
router.get(
  '/check/:courseId',
  authenticateToken,
  authorizeRole(['student']),
  enrollmentController.checkEnrollment
);

// ============================================================================
// VIDEO PROGRESS TRACKING (DSA-BASED)
// ============================================================================

/**
 * @route   POST /api/enrollment/track-progress/:courseId/:lessonId
 * @desc    Track video watch progress with DSA algorithms
 *          - Interval Merging
 *          - Skip Detection
 *          - Sequential Learning Enforcement
 * @access  Student only
 */
router.post(
  '/track-progress/:courseId/:lessonId',
  authenticateToken,
  authorizeRole(['student']),
  enrollmentController.trackVideoProgress
);

/**
 * @route   GET /api/enrollment/progress/:courseId
 * @desc    Get detailed progress for a course
 * @access  Student only
 */
router.get(
  '/progress/:courseId',
  authenticateToken,
  authorizeRole(['student']),
  enrollmentController.getCourseProgress
);

/**
 * @route   GET /api/enrollment/lesson-progress/:courseId/:lessonId
 * @desc    Get progress for a specific lesson
 * @access  Student only
 */
router.get(
  '/lesson-progress/:courseId/:lessonId',
  authenticateToken,
  authorizeRole(['student']),
  enrollmentController.getLessonProgress
);

// ============================================================================
// STATISTICS & ANALYTICS
// ============================================================================

/**
 * @route   GET /api/enrollment/streak
 * @desc    Get learning streak (consecutive days)
 * @access  Student only
 */
router.get(
  '/streak',
  authenticateToken,
  authorizeRole(['student']),
  enrollmentController.getLearningStreak
);

/**
 * @route   GET /api/enrollment/stats
 * @desc    Get detailed learning statistics
 * @access  Student only
 */
router.get(
  '/stats',
  authenticateToken,
  authorizeRole(['student']),
  enrollmentController.getDetailedStats
);

module.exports = router;
