// routes/certificateRoutes.js - CERTIFICATE ROUTES
const express = require('express');
const router = express.Router();
const { authenticateToken, authorizeRole } = require('../middlewares/authMiddleware');
const certificateController = require('../controllers/certificateController');

// ============================================================================
// STUDENT ROUTES - Certificate Request & Download
// ============================================================================

/**
 * @route   POST /api/certificate/request/:courseId
 * @desc    Request certificate after completing course and passing quiz
 * @access  Student only
 */
router.post(
  '/request/:courseId',
  authenticateToken,
  authorizeRole(['student']),
  certificateController.requestCertificate
);

/**
 * @route   GET /api/certificate/my-certificates
 * @desc    Get all certificates for current student
 * @access  Student only
 */
router.get(
  '/my-certificates',
  authenticateToken,
  authorizeRole(['student']),
  certificateController.getStudentCertificates
);

/**
 * @route   GET /api/certificate/download/:certificateId
 * @desc    Download certificate (if approved)
 * @access  Student only
 */
router.get(
  '/download/:certificateId',
  authenticateToken,
  authorizeRole(['student']),
  certificateController.downloadCertificate
);

// ============================================================================
// INSTRUCTOR ROUTES - Certificate Approval
// ============================================================================

/**
 * @route   GET /api/certificate/pending
 * @desc    Get pending certificates for instructor's courses
 * @access  Instructor only
 */
router.get(
  '/pending',
  authenticateToken,
  authorizeRole(['instructor']),
  certificateController.getPendingCertificates
);

/**
 * @route   GET /api/certificate/course/:courseId
 * @desc    Get all certificates for a specific course
 * @access  Instructor only
 */
router.get(
  '/course/:courseId',
  authenticateToken,
  authorizeRole(['instructor']),
  certificateController.getCourseCertificates
);

/**
 * @route   PUT /api/certificate/:certificateId/approve
 * @desc    Approve a certificate
 * @access  Instructor only
 */
router.put(
  '/:certificateId/approve',
  authenticateToken,
  authorizeRole(['instructor']),
  certificateController.approveCertificate
);

/**
 * @route   PUT /api/certificate/:certificateId/reject
 * @desc    Reject a certificate
 * @access  Instructor only
 */
router.put(
  '/:certificateId/reject',
  authenticateToken,
  authorizeRole(['instructor']),
  certificateController.rejectCertificate
);

/**
 * @route   PUT /api/certificate/:certificateId/revoke
 * @desc    Revoke an approved certificate
 * @access  Instructor only
 */
router.put(
  '/:certificateId/revoke',
  authenticateToken,
  authorizeRole(['instructor']),
  certificateController.revokeCertificate
);

// ============================================================================
// PUBLIC ROUTES - Certificate Verification
// ============================================================================

/**
 * @route   GET /api/certificate/verify/:verificationCode
 * @desc    Verify certificate by verification code
 * @access  Public
 */
router.get(
  '/verify/:verificationCode',
  certificateController.verifyCertificate
);

module.exports = router;
