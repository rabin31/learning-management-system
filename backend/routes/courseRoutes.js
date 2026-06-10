// routes/courseRoutes.js - ENHANCED COURSE ROUTES WITH VIDEO UPLOAD
const express = require('express');
const router = express.Router();
const { authenticateToken, authorizeRole } = require('../middlewares/authMiddleware');
const { uploadThumbnail, uploadVideo, handleMulterError } = require('../middlewares/multerConfig');
const courseController = require('../controllers/courseController');

// ============================================================================
// PUBLIC ROUTES - Browse Courses
// ============================================================================

/**
 * @route   GET /api/courses
 * @desc    Get all courses with optional filters
 * @query   category, search, instructor, minPrice, maxPrice
 * @access  Public
 */
router.get('/', courseController.getAllCourses);

/**
 * @route   GET /api/courses/:courseId
 * @desc    Get course by ID with lessons
 * @access  Public
 */
router.get('/:courseId', courseController.getCourseById);

// ============================================================================
// INSTRUCTOR ROUTES - Course Management
// ============================================================================

/**
 * @route   POST /api/courses
 * @desc    Create new course
 * @access  Instructor only
 * @files   thumbnail (optional)
 */
router.post(
  '/',
  authenticateToken,
  authorizeRole(['instructor']),
  uploadThumbnail,
  handleMulterError,
  courseController.createCourse
);

/**
 * @route   PUT /api/courses/:courseId
 * @desc    Update course
 * @access  Instructor only (course owner)
 * @files   thumbnail (optional)
 */
router.put(
  '/:courseId',
  authenticateToken,
  authorizeRole(['instructor']),
  uploadThumbnail,
  handleMulterError,
  courseController.updateCourse
);

/**
 * @route   DELETE /api/courses/:courseId
 * @desc    Delete course
 * @access  Instructor only (course owner)
 */
router.delete(
  '/:courseId',
  authenticateToken,
  authorizeRole(['instructor']),
  courseController.deleteCourse
);

/**
 * @route   GET /api/courses/instructor/my-courses
 * @desc    Get all courses for current instructor
 * @access  Instructor only
 */
router.get(
  '/instructor/my-courses',
  authenticateToken,
  authorizeRole(['instructor']),
  courseController.getInstructorCourses
);

// ============================================================================
// LESSON MANAGEMENT - LOCAL VIDEO UPLOAD
// ============================================================================

/**
 * @route   POST /api/courses/:courseId/lessons
 * @desc    Add lesson to course with LOCAL VIDEO UPLOAD
 * @access  Instructor only (course owner)
 * @files   video (required)
 * 
 * IMPORTANT: This replaces YouTube video links with local video storage
 * Video duration is automatically extracted using ffprobe
 */
router.post(
  '/:courseId/lessons',
  authenticateToken,
  authorizeRole(['instructor']),
  uploadVideo,
  handleMulterError,
  courseController.addLesson
);

/**
 * @route   PUT /api/courses/lessons/:lessonId
 * @desc    Update lesson
 * @access  Instructor only (course owner)
 * @files   video (optional - only if changing video)
 */
router.put(
  '/lessons/:lessonId',
  authenticateToken,
  authorizeRole(['instructor']),
  uploadVideo,
  handleMulterError,
  courseController.updateLesson
);

/**
 * @route   DELETE /api/courses/lessons/:lessonId
 * @desc    Delete lesson
 * @access  Instructor only (course owner)
 */
router.delete(
  '/lessons/:lessonId',
  authenticateToken,
  authorizeRole(['instructor']),
  courseController.deleteLesson
);

module.exports = router;
