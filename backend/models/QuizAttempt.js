const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * QuizAttempt Model - Tracks student quiz attempts and scores
 * Stores which questions were answered correctly/incorrectly
 */
const quizAttemptSchema = new Schema({
  quiz: {
    type: Schema.Types.ObjectId,
    ref: 'Quiz',
    required: true,
    index: true
  },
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
  
  // Quiz attempt details
  attemptNumber: {
    type: Number,
    required: true,
    default: 1
  },
  status: {
    type: String,
    enum: ['in-progress', 'submitted', 'graded'],
    default: 'in-progress'
  },
  
  // Answers submitted by student
  answers: [{
    questionId: {
      type: Schema.Types.ObjectId,
      required: true
    },
    selectedOptions: [{
      type: Number // Index of selected option(s)
    }],
    isCorrect: {
      type: Boolean,
      default: false
    },
    pointsEarned: {
      type: Number,
      default: 0
    },
    timeSpent: {
      type: Number, // Seconds spent on this question
      default: 0
    }
  }],
  
  // Scoring
  totalPoints: {
    type: Number,
    default: 0
  },
  pointsEarned: {
    type: Number,
    default: 0
  },
  percentage: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  passed: {
    type: Boolean,
    default: false
  },
  
  // Timing
  startedAt: {
    type: Date,
    default: Date.now
  },
  submittedAt: {
    type: Date
  },
  timeSpent: {
    type: Number, // Total time in seconds
    default: 0
  },
  
  // Additional metadata
  ipAddress: String,
  userAgent: String,
  
  // Instructor review
  reviewed: {
    type: Boolean,
    default: false
  },
  reviewedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  reviewedAt: Date,
  instructorComments: String
  
}, { timestamps: true });

// Compound indexes
quizAttemptSchema.index({ student: 1, quiz: 1, attemptNumber: 1 }, { unique: true });
quizAttemptSchema.index({ course: 1, student: 1 });
quizAttemptSchema.index({ quiz: 1, status: 1 });

// Calculate percentage before save
quizAttemptSchema.pre('save', function(next) {
  if (this.totalPoints > 0) {
    this.percentage = Math.round((this.pointsEarned / this.totalPoints) * 100);
  }
  next();
});

module.exports = mongoose.model('QuizAttempt', quizAttemptSchema);
