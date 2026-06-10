// routes/quizRoutes.js - QUIZ ROUTES
const express = require('express');
const router = express.Router();
const { authenticateToken, authorizeRole } = require('../middlewares/authMiddleware');
const quizController = require('../controllers/quizController');

// ============================================================================
// INSTRUCTOR ROUTES - Quiz Management
// ============================================================================

/**
 * @route   POST /api/quiz/course/:courseId
 * @desc    Create quiz for a course
 * @access  Instructor only
 */
router.post(
  '/course/:courseId',
  authenticateToken,
  authorizeRole(['instructor']),
  quizController.createQuiz
);

/**
 * @route   PUT /api/quiz/:quizId
 * @desc    Update quiz
 * @access  Instructor only
 */
router.put(
  '/:quizId',
  authenticateToken,
  authorizeRole(['instructor']),
  quizController.updateQuiz
);

/**
 * @route   DELETE /api/quiz/:quizId
 * @desc    Delete/deactivate quiz
 * @access  Instructor only
 */
router.delete(
  '/:quizId',
  authenticateToken,
  authorizeRole(['instructor']),
  quizController.deleteQuiz
);

/**
 * @route   GET /api/quiz/course/:courseId/results
 * @desc    Get all quiz results for a course
 * @access  Instructor only
 */
router.get(
  '/course/:courseId/results',
  authenticateToken,
  authorizeRole(['instructor']),
  quizController.getCourseQuizResults
);

// ============================================================================
// STUDENT ROUTES - Quiz Taking
// ============================================================================

/**
 * @route   GET /api/quiz/course/:courseId
 * @desc    Get quiz for a course (without correct answers for students)
 * @access  Private (Student or Instructor)
 */
router.get(
  '/course/:courseId',
  authenticateToken,
  quizController.getQuizForCourse
);

/**
 * @route   POST /api/quiz/course/:courseId/start
 * @desc    Start a new quiz attempt
 * @access  Student only
 */
router.post(
  '/course/:courseId/start',
  authenticateToken,
  authorizeRole(['student']),
  quizController.startQuizAttempt
);

/**
 * @route   POST /api/quiz/attempt/:attemptId/submit
 * @desc    Submit quiz attempt with answers
 * @access  Student only
 */
router.post(
  '/attempt/:attemptId/submit',
  authenticateToken,
  authorizeRole(['student']),
  quizController.submitQuizAttempt
);

/**
 * @route   GET /api/quiz/course/:courseId/attempts
 * @desc    Get student's quiz attempts for a course
 * @access  Student only
 */
router.get(
  '/course/:courseId/attempts',
  authenticateToken,
  authorizeRole(['student']),
  quizController.getStudentAttempts
);

module.exports = router;
