const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Quiz Model - Stores quiz questions for each course
 * Instructor creates quizzes that students must pass to get certificates
 */
const quizSchema = new Schema({
  course: {
    type: Schema.Types.ObjectId,
    ref: 'Course',
    required: true,
    index: true
  },
  title: {
    type: String,
    required: true,
    default: 'Course Final Quiz'
  },
  description: {
    type: String,
    default: 'Complete this quiz to earn your certificate'
  },
  passingScore: {
    type: Number,
    required: true,
    default: 70, // Percentage needed to pass
    min: 0,
    max: 100
  },
  timeLimit: {
    type: Number, // Time limit in minutes
    default: 30
  },
  questions: [{
    questionText: {
      type: String,
      required: true
    },
    questionType: {
      type: String,
      enum: ['multiple-choice', 'true-false', 'multiple-select'],
      default: 'multiple-choice'
    },
    options: [{
      text: String,
      isCorrect: Boolean
    }],
    points: {
      type: Number,
      default: 1,
      min: 1
    },
    explanation: {
      type: String, // Optional explanation shown after answering
      default: ''
    },
    order: {
      type: Number,
      default: 0
    }
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  attemptsAllowed: {
    type: Number,
    default: 3, // Maximum attempts per student
    min: 1
  },
  shuffleQuestions: {
    type: Boolean,
    default: false
  },
  shuffleOptions: {
    type: Boolean,
    default: true
  },
  showCorrectAnswers: {
    type: Boolean,
    default: false // Show correct answers after submission
  },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, { timestamps: true });

// Calculate total points
quizSchema.virtual('totalPoints').get(function() {
  return this.questions.reduce((sum, q) => sum + q.points, 0);
});

// Indexes for performance
quizSchema.index({ course: 1, isActive: 1 });
quizSchema.index({ createdBy: 1 });

module.exports = mongoose.model('Quiz', quizSchema);
