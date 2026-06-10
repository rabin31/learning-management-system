const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Certificate Model - Stores completion certificates
 * Issued after student completes course + passes quiz
 * Requires instructor approval before student can download
 */
const certificateSchema = new Schema({
  student: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  course: {
    type: Schema.Types.ObjectId,
    ref: 'Course',
    required: true,
    index: true
  },
  enrollment: {
    type: Schema.Types.ObjectId,
    ref: 'Enrollment',
    required: true
  },
  quizAttempt: {
    type: Schema.Types.ObjectId,
    ref: 'QuizAttempt',
    required: true
  },
  
  // Certificate details
  certificateNumber: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  
  // Student achievement data
  studentName: {
    type: String,
    required: true
  },
  courseName: {
    type: String,
    required: true
  },
  instructorName: {
    type: String,
    required: true
  },
  
  // Performance metrics
  quizScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  courseProgress: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  totalLessonsCompleted: {
    type: Number,
    default: 0
  },
  totalWatchTime: {
    type: Number, // In hours
    default: 0
  },
  completionDate: {
    type: Date,
    required: true,
    default: Date.now
  },
  
  // Approval workflow
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'revoked'],
    default: 'pending',
    index: true
  },
  approvedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  approvedAt: Date,
  rejectionReason: String,
  revocationReason: String,
  
  // Certificate metadata
  issuedAt: Date,
  expiresAt: Date, // Optional expiry date
  
  // Verification
  verificationCode: {
    type: String,
    unique: true,
    sparse: true // Allow null values
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  
  // Download tracking
  downloadCount: {
    type: Number,
    default: 0
  },
  lastDownloadedAt: Date,
  
  // Optional custom fields
  grade: {
    type: String,
    enum: ['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'Pass', ''],
    default: ''
  },
  achievements: [String], // Special achievements earned
  instructorNotes: String
  
}, { timestamps: true });

// Compound indexes
certificateSchema.index({ student: 1, course: 1 }, { unique: true });
certificateSchema.index({ status: 1, createdAt: -1 });
certificateSchema.index({ course: 1, status: 1 });

// Generate certificate number before creation
certificateSchema.pre('save', function(next) {
  if (!this.certificateNumber) {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    this.certificateNumber = `CERT-${timestamp}-${random}`;
  }
  
  // Generate verification code if approved and not already set
  if (this.status === 'approved' && !this.verificationCode) {
    const crypto = require('crypto');
    this.verificationCode = crypto.randomBytes(16).toString('hex').toUpperCase();
    this.isVerified = true;
    
    if (!this.issuedAt) {
      this.issuedAt = new Date();
    }
  }
  
  next();
});

// Method to calculate grade based on quiz score
certificateSchema.methods.assignGrade = function() {
  const score = this.quizScore;
  if (score >= 95) this.grade = 'A+';
  else if (score >= 90) this.grade = 'A';
  else if (score >= 85) this.grade = 'A-';
  else if (score >= 80) this.grade = 'B+';
  else if (score >= 75) this.grade = 'B';
  else if (score >= 70) this.grade = 'B-';
  else if (score >= 65) this.grade = 'C+';
  else if (score >= 60) this.grade = 'C';
  else this.grade = 'Pass';
};

module.exports = mongoose.model('Certificate', certificateSchema);
