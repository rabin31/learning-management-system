// controllers/certificateController.js - CERTIFICATE MANAGEMENT
const Certificate = require('../models/Certificate');
const Enrollment = require('../models/Enrollment');
const QuizAttempt = require('../models/QuizAttempt');
const Course = require('../models/Course');
const User = require('../models/User');

// ============================================================================
// LOGGING
// ============================================================================
const DEBUG = process.env.NODE_ENV !== 'production';

const log = {
  debug: (...args) => DEBUG && console.log('[DEBUG]', ...args),
  info: (...args) => console.log('[INFO]', ...args),
  error: (...args) => console.error('[ERROR]', ...args),
  warn: (...args) => console.warn('[WARN]', ...args)
};

// ============================================================================
// STUDENT - CERTIFICATE REQUEST
// ============================================================================

/**
 * Request certificate (Student only)
 * Prerequisites: All lessons completed + Quiz passed
 */
const requestCertificate = async (req, res) => {
  try {
    const { courseId } = req.params;
    const studentId = req.user.id;

    // Check enrollment
    const enrollment = await Enrollment.findOne({ 
      student: studentId, 
      course: courseId 
    })
    .populate('course')
    .populate('student', 'name email');

    if (!enrollment) {
      return res.status(404).json({ 
        success: false, 
        error: "You are not enrolled in this course" 
      });
    }

    // Check if already has certificate
    if (enrollment.certificateIssued) {
      const existingCert = await Certificate.findOne({ 
        student: studentId, 
        course: courseId 
      });
      
      return res.status(400).json({ 
        success: false, 
        error: "Certificate already issued for this course",
        certificate: existingCert
      });
    }

    // Check eligibility
    if (!enrollment.certificateEligible) {
      return res.status(403).json({ 
        success: false, 
        error: "You are not eligible for a certificate yet",
        requirements: {
          allLessonsCompleted: enrollment.completed,
          quizPassed: enrollment.quizPassed,
          message: !enrollment.completed 
            ? "Complete all lessons first" 
            : "Pass the quiz to become eligible"
        }
      });
    }

    // Check if request already pending
    if (enrollment.certificateRequested) {
      return res.status(400).json({ 
        success: false, 
        error: "Certificate request already pending approval" 
      });
    }

    // Get best quiz attempt
    const bestAttempt = await QuizAttempt.findOne({ 
      student: studentId, 
      course: courseId,
      passed: true
    }).sort({ percentage: -1 }).limit(1);

    if (!bestAttempt) {
      return res.status(400).json({ 
        success: false, 
        error: "No passing quiz attempt found" 
      });
    }

    // Get instructor info
    const instructor = await User.findById(enrollment.course.instructor);

    // Calculate total watch time in hours
    const totalWatchTimeHours = Math.round((enrollment.totalWatchTime / 3600) * 10) / 10;

    // Create certificate (pending approval)
    const certificate = new Certificate({
      student: studentId,
      course: courseId,
      enrollment: enrollment._id,
      quizAttempt: bestAttempt._id,
      studentName: enrollment.student.name,
      courseName: enrollment.course.title,
      instructorName: instructor ? instructor.name : 'Instructor',
      quizScore: bestAttempt.percentage,
      courseProgress: enrollment.progress,
      totalLessonsCompleted: enrollment.watchedSegments.filter(
        ws => ws.legitimateCompletion
      ).length,
      totalWatchTime: totalWatchTimeHours,
      completionDate: new Date(),
      status: 'pending' // Requires instructor approval
    });

    // Auto-assign grade
    certificate.assignGrade();

    await certificate.save();

    // Update enrollment
    enrollment.certificateRequested = true;
    enrollment.certificateRequestedAt = new Date();
    enrollment.certificate = certificate._id;
    await enrollment.save();

    log.info(`✅ Certificate requested: ${enrollment.student.name} for ${enrollment.course.title}`);

    res.status(201).json({ 
      success: true, 
      message: "Certificate request submitted. Awaiting instructor approval.",
      certificate 
    });

  } catch (error) {
    log.error('Error requesting certificate:', error);
    res.status(500).json({ 
      success: false, 
      error: "Failed to request certificate", 
      details: DEBUG ? error.message : undefined 
    });
  }
};

/**
 * Get student's certificates
 */
const getStudentCertificates = async (req, res) => {
  try {
    const studentId = req.user.id;

    const certificates = await Certificate.find({ student: studentId })
      .populate('course', 'title thumbnail category')
      .populate('student', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({ 
      success: true, 
      certificates 
    });

  } catch (error) {
    log.error('Error fetching certificates:', error);
    res.status(500).json({ 
      success: false, 
      error: "Failed to fetch certificates", 
      details: DEBUG ? error.message : undefined 
    });
  }
};

/**
 * Download certificate (Student only, if approved)
 */
const downloadCertificate = async (req, res) => {
  try {
    const { certificateId } = req.params;
    const studentId = req.user.id;

    const certificate = await Certificate.findById(certificateId)
      .populate('course', 'title')
      .populate('student', 'name email');

    if (!certificate) {
      return res.status(404).json({ 
        success: false, 
        error: "Certificate not found" 
      });
    }

    if (certificate.student._id.toString() !== studentId) {
      return res.status(403).json({ 
        success: false, 
        error: "Unauthorized" 
      });
    }

    if (certificate.status !== 'approved') {
      return res.status(403).json({ 
        success: false, 
        error: "Certificate not yet approved by instructor",
        status: certificate.status
      });
    }

    // Update download count
    certificate.downloadCount = (certificate.downloadCount || 0) + 1;
    certificate.lastDownloadedAt = new Date();
    await certificate.save();

    log.info(`📥 Certificate downloaded: ${certificate.certificateNumber}`);

    // Return certificate data for frontend to generate PDF
    res.status(200).json({ 
      success: true, 
      certificate: {
        certificateNumber: certificate.certificateNumber,
        studentName: certificate.studentName,
        courseName: certificate.courseName,
        instructorName: certificate.instructorName,
        completionDate: certificate.completionDate,
        quizScore: certificate.quizScore,
        grade: certificate.grade,
        verificationCode: certificate.verificationCode,
        issuedAt: certificate.issuedAt
      }
    });

  } catch (error) {
    log.error('Error downloading certificate:', error);
    res.status(500).json({ 
      success: false, 
      error: "Failed to download certificate", 
      details: DEBUG ? error.message : undefined 
    });
  }
};

// ============================================================================
// INSTRUCTOR - CERTIFICATE APPROVAL
// ============================================================================

/**
 * Get pending certificates for instructor's courses
 */
const getPendingCertificates = async (req, res) => {
  try {
    const instructorId = req.user.id;

    // Get all courses by this instructor
    const courses = await Course.find({ instructor: instructorId }).select('_id');
    const courseIds = courses.map(c => c._id);

    // Get pending certificates for these courses
    const certificates = await Certificate.find({ 
      course: { $in: courseIds },
      status: 'pending'
    })
    .populate('student', 'name email profilePicture')
    .populate('course', 'title')
    .populate('quizAttempt')
    .sort({ createdAt: -1 });

    res.status(200).json({ 
      success: true, 
      certificates,
      totalPending: certificates.length
    });

  } catch (error) {
    log.error('Error fetching pending certificates:', error);
    res.status(500).json({ 
      success: false, 
      error: "Failed to fetch pending certificates", 
      details: DEBUG ? error.message : undefined 
    });
  }
};

/**
 * Get all certificates for a specific course (Instructor only)
 */
const getCourseCertificates = async (req, res) => {
  try {
    const { courseId } = req.params;
    const instructorId = req.user.id;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ 
        success: false, 
        error: "Course not found" 
      });
    }

    if (course.instructor.toString() !== instructorId) {
      return res.status(403).json({ 
        success: false, 
        error: "Only the course instructor can view certificates" 
      });
    }

    const certificates = await Certificate.find({ course: courseId })
      .populate('student', 'name email profilePicture')
      .populate('quizAttempt')
      .sort({ createdAt: -1 });

    const stats = {
      total: certificates.length,
      pending: certificates.filter(c => c.status === 'pending').length,
      approved: certificates.filter(c => c.status === 'approved').length,
      rejected: certificates.filter(c => c.status === 'rejected').length,
      averageScore: certificates.length > 0
        ? Math.round(certificates.reduce((sum, c) => sum + c.quizScore, 0) / certificates.length)
        : 0
    };

    res.status(200).json({ 
      success: true, 
      certificates,
      stats
    });

  } catch (error) {
    log.error('Error fetching course certificates:', error);
    res.status(500).json({ 
      success: false, 
      error: "Failed to fetch course certificates", 
      details: DEBUG ? error.message : undefined 
    });
  }
};

/**
 * Approve certificate (Instructor only)
 */
const approveCertificate = async (req, res) => {
  try {
    const { certificateId } = req.params;
    const instructorId = req.user.id;
    const { instructorNotes, achievements } = req.body;

    const certificate = await Certificate.findById(certificateId)
      .populate('course');

    if (!certificate) {
      return res.status(404).json({ 
        success: false, 
        error: "Certificate not found" 
      });
    }

    if (certificate.course.instructor.toString() !== instructorId) {
      return res.status(403).json({ 
        success: false, 
        error: "Only the course instructor can approve certificates" 
      });
    }

    if (certificate.status !== 'pending') {
      return res.status(400).json({ 
        success: false, 
        error: `Certificate is already ${certificate.status}` 
      });
    }

    // Approve certificate
    certificate.status = 'approved';
    certificate.approvedBy = instructorId;
    certificate.approvedAt = new Date();
    
    if (instructorNotes) {
      certificate.instructorNotes = instructorNotes;
    }
    
    if (achievements && Array.isArray(achievements)) {
      certificate.achievements = achievements;
    }

    await certificate.save();

    // Update enrollment
    const enrollment = await Enrollment.findById(certificate.enrollment);
    if (enrollment) {
      enrollment.certificateIssued = true;
      await enrollment.save();
    }

    log.info(`✅ Certificate approved: ${certificate.certificateNumber}`);

    res.status(200).json({ 
      success: true, 
      message: "Certificate approved successfully",
      certificate 
    });

  } catch (error) {
    log.error('Error approving certificate:', error);
    res.status(500).json({ 
      success: false, 
      error: "Failed to approve certificate", 
      details: DEBUG ? error.message : undefined 
    });
  }
};

/**
 * Reject certificate (Instructor only)
 */
const rejectCertificate = async (req, res) => {
  try {
    const { certificateId } = req.params;
    const instructorId = req.user.id;
    const { rejectionReason } = req.body;

    const certificate = await Certificate.findById(certificateId)
      .populate('course');

    if (!certificate) {
      return res.status(404).json({ 
        success: false, 
        error: "Certificate not found" 
      });
    }

    if (certificate.course.instructor.toString() !== instructorId) {
      return res.status(403).json({ 
        success: false, 
        error: "Only the course instructor can reject certificates" 
      });
    }

    if (certificate.status !== 'pending') {
      return res.status(400).json({ 
        success: false, 
        error: `Certificate is already ${certificate.status}` 
      });
    }

    if (!rejectionReason) {
      return res.status(400).json({ 
        success: false, 
        error: "Rejection reason is required" 
      });
    }

    // Reject certificate
    certificate.status = 'rejected';
    certificate.approvedBy = instructorId;
    certificate.approvedAt = new Date();
    certificate.rejectionReason = rejectionReason;

    await certificate.save();

    // Update enrollment
    const enrollment = await Enrollment.findById(certificate.enrollment);
    if (enrollment) {
      enrollment.certificateRequested = false;
      enrollment.certificate = null;
      await enrollment.save();
    }

    log.info(`❌ Certificate rejected: ${certificate.certificateNumber}`);

    res.status(200).json({ 
      success: true, 
      message: "Certificate rejected",
      certificate 
    });

  } catch (error) {
    log.error('Error rejecting certificate:', error);
    res.status(500).json({ 
      success: false, 
      error: "Failed to reject certificate", 
      details: DEBUG ? error.message : undefined 
    });
  }
};

/**
 * Revoke certificate (Instructor only, for already approved certificates)
 */
const revokeCertificate = async (req, res) => {
  try {
    const { certificateId } = req.params;
    const instructorId = req.user.id;
    const { revocationReason } = req.body;

    const certificate = await Certificate.findById(certificateId)
      .populate('course');

    if (!certificate) {
      return res.status(404).json({ 
        success: false, 
        error: "Certificate not found" 
      });
    }

    if (certificate.course.instructor.toString() !== instructorId) {
      return res.status(403).json({ 
        success: false, 
        error: "Only the course instructor can revoke certificates" 
      });
    }

    if (certificate.status !== 'approved') {
      return res.status(400).json({ 
        success: false, 
        error: "Only approved certificates can be revoked" 
      });
    }

    if (!revocationReason) {
      return res.status(400).json({ 
        success: false, 
        error: "Revocation reason is required" 
      });
    }

    // Revoke certificate
    certificate.status = 'revoked';
    certificate.revocationReason = revocationReason;

    await certificate.save();

    // Update enrollment
    const enrollment = await Enrollment.findById(certificate.enrollment);
    if (enrollment) {
      enrollment.certificateIssued = false;
      await enrollment.save();
    }

    log.warn(`⚠️ Certificate revoked: ${certificate.certificateNumber}`);

    res.status(200).json({ 
      success: true, 
      message: "Certificate revoked",
      certificate 
    });

  } catch (error) {
    log.error('Error revoking certificate:', error);
    res.status(500).json({ 
      success: false, 
      error: "Failed to revoke certificate", 
      details: DEBUG ? error.message : undefined 
    });
  }
};

// ============================================================================
// PUBLIC - CERTIFICATE VERIFICATION
// ============================================================================

/**
 * Verify certificate by verification code (Public endpoint)
 */
const verifyCertificate = async (req, res) => {
  try {
    const { verificationCode } = req.params;

    const certificate = await Certificate.findOne({ 
      verificationCode,
      status: 'approved'
    })
    .populate('student', 'name')
    .populate('course', 'title');

    if (!certificate) {
      return res.status(404).json({ 
        success: false, 
        error: "Certificate not found or not valid",
        verified: false
      });
    }

    res.status(200).json({ 
      success: true, 
      verified: true,
      certificate: {
        certificateNumber: certificate.certificateNumber,
        studentName: certificate.studentName,
        courseName: certificate.courseName,
        completionDate: certificate.completionDate,
        issuedAt: certificate.issuedAt,
        grade: certificate.grade,
        quizScore: certificate.quizScore
      }
    });

  } catch (error) {
    log.error('Error verifying certificate:', error);
    res.status(500).json({ 
      success: false, 
      error: "Failed to verify certificate", 
      details: DEBUG ? error.message : undefined 
    });
  }
};

// ============================================================================
// EXPORTS
// ============================================================================

module.exports = {
  // Student
  requestCertificate,
  getStudentCertificates,
  downloadCertificate,
  
  // Instructor
  getPendingCertificates,
  getCourseCertificates,
  approveCertificate,
  rejectCertificate,
  revokeCertificate,
  
  // Public
  verifyCertificate
};
