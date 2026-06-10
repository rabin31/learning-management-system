// controllers/quizController.js - QUIZ MANAGEMENT AND ATTEMPTS
const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const Certificate = require('../models/Certificate');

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
// INSTRUCTOR - QUIZ CREATION & MANAGEMENT
// ============================================================================

/**
 * Create quiz for a course (Instructor only)
 */
const createQuiz = async (req, res) => {
  try {
    const { courseId } = req.params;
    const instructorId = req.user.id;
    const { 
      title, 
      description, 
      passingScore, 
      timeLimit, 
      questions,
      attemptsAllowed,
      shuffleQuestions,
      shuffleOptions,
      showCorrectAnswers
    } = req.body;

    // Verify instructor owns the course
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
        error: "Only the course instructor can create quizzes" 
      });
    }

    // Validate questions
    if (!Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({ 
        success: false, 
        error: "At least one question is required" 
      });
    }

    // Validate each question
    for (const q of questions) {
      if (!q.questionText || !q.options || q.options.length < 2) {
        return res.status(400).json({ 
          success: false, 
          error: "Each question must have text and at least 2 options" 
        });
      }

      const correctOptions = q.options.filter(opt => opt.isCorrect);
      if (correctOptions.length === 0) {
        return res.status(400).json({ 
          success: false, 
          error: "Each question must have at least one correct answer" 
        });
      }
    }

    // Check if quiz already exists for this course
    const existingQuiz = await Quiz.findOne({ course: courseId, isActive: true });
    if (existingQuiz) {
      return res.status(400).json({ 
        success: false, 
        error: "An active quiz already exists for this course. Deactivate it first." 
      });
    }

    const quiz = new Quiz({
      course: courseId,
      title: title || 'Course Final Quiz',
      description: description || 'Complete this quiz to earn your certificate',
      passingScore: passingScore || 70,
      timeLimit: timeLimit || 30,
      questions: questions.map((q, index) => ({
        questionText: q.questionText,
        questionType: q.questionType || 'multiple-choice',
        options: q.options,
        points: q.points || 1,
        explanation: q.explanation || '',
        order: q.order !== undefined ? q.order : index
      })),
      attemptsAllowed: attemptsAllowed || 3,
      shuffleQuestions: shuffleQuestions !== undefined ? shuffleQuestions : false,
      shuffleOptions: shuffleOptions !== undefined ? shuffleOptions : true,
      showCorrectAnswers: showCorrectAnswers !== undefined ? showCorrectAnswers : false,
      isActive: true,
      createdBy: instructorId
    });

    await quiz.save();

    log.info(`✅ Quiz created for course: ${course.title}`);

    res.status(201).json({ 
      success: true, 
      message: "Quiz created successfully", 
      quiz 
    });

  } catch (error) {
    log.error('Error creating quiz:', error);
    res.status(500).json({ 
      success: false, 
      error: "Failed to create quiz", 
      details: DEBUG ? error.message : undefined 
    });
  }
};

/**
 * Update quiz (Instructor only)
 */
const updateQuiz = async (req, res) => {
  try {
    const { quizId } = req.params;
    const instructorId = req.user.id;
    const updates = req.body;

    const quiz = await Quiz.findById(quizId).populate('course');
    if (!quiz) {
      return res.status(404).json({ 
        success: false, 
        error: "Quiz not found" 
      });
    }

    if (quiz.course.instructor.toString() !== instructorId) {
      return res.status(403).json({ 
        success: false, 
        error: "Only the course instructor can update this quiz" 
      });
    }

    // Update allowed fields
    const allowedUpdates = [
      'title', 'description', 'passingScore', 'timeLimit', 
      'questions', 'attemptsAllowed', 'shuffleQuestions', 
      'shuffleOptions', 'showCorrectAnswers', 'isActive'
    ];

    allowedUpdates.forEach(field => {
      if (updates[field] !== undefined) {
        quiz[field] = updates[field];
      }
    });

    await quiz.save();

    log.info(`✅ Quiz updated: ${quizId}`);

    res.status(200).json({ 
      success: true, 
      message: "Quiz updated successfully", 
      quiz 
    });

  } catch (error) {
    log.error('Error updating quiz:', error);
    res.status(500).json({ 
      success: false, 
      error: "Failed to update quiz", 
      details: DEBUG ? error.message : undefined 
    });
  }
};

/**
 * Delete quiz (Instructor only)
 */
const deleteQuiz = async (req, res) => {
  try {
    const { quizId } = req.params;
    const instructorId = req.user.id;

    const quiz = await Quiz.findById(quizId).populate('course');
    if (!quiz) {
      return res.status(404).json({ 
        success: false, 
        error: "Quiz not found" 
      });
    }

    if (quiz.course.instructor.toString() !== instructorId) {
      return res.status(403).json({ 
        success: false, 
        error: "Only the course instructor can delete this quiz" 
      });
    }

    // Soft delete - just deactivate
    quiz.isActive = false;
    await quiz.save();

    log.info(`✅ Quiz deactivated: ${quizId}`);

    res.status(200).json({ 
      success: true, 
      message: "Quiz deactivated successfully" 
    });

  } catch (error) {
    log.error('Error deleting quiz:', error);
    res.status(500).json({ 
      success: false, 
      error: "Failed to delete quiz", 
      details: DEBUG ? error.message : undefined 
    });
  }
};

/**
 * Get quiz for a course (without correct answers for students)
 */
const getQuizForCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    const quiz = await Quiz.findOne({ 
      course: courseId, 
      isActive: true 
    }).populate('course', 'title');

    if (!quiz) {
      return res.status(404).json({ 
        success: false, 
        error: "No active quiz found for this course" 
      });
    }

    // If student, check eligibility
    if (userRole === 'student') {
      const enrollment = await Enrollment.findOne({ 
        student: userId, 
        course: courseId 
      });

      if (!enrollment) {
        return res.status(403).json({ 
          success: false, 
          error: "You must be enrolled to access this quiz" 
        });
      }

      if (!enrollment.quizEligible) {
        return res.status(403).json({ 
          success: false, 
          error: "You must complete all lessons before taking the quiz" 
        });
      }

      // Check attempts
      const attempts = await QuizAttempt.find({ 
        quiz: quiz._id, 
        student: userId 
      });

      if (attempts.length >= quiz.attemptsAllowed) {
        return res.status(403).json({ 
          success: false, 
          error: `Maximum attempts (${quiz.attemptsAllowed}) reached` 
        });
      }

      // Return quiz without correct answers
      const quizForStudent = quiz.toObject();
      quizForStudent.questions = quizForStudent.questions.map(q => {
        const question = { ...q };
        question.options = question.options.map(opt => ({
          text: opt.text
          // Remove isCorrect field
        }));
        delete question.explanation; // Hide explanations
        return question;
      });

      // Shuffle if configured
      if (quiz.shuffleQuestions) {
        quizForStudent.questions = shuffleArray(quizForStudent.questions);
      }
      if (quiz.shuffleOptions) {
        quizForStudent.questions = quizForStudent.questions.map(q => ({
          ...q,
          options: shuffleArray(q.options)
        }));
      }

      return res.status(200).json({ 
        success: true, 
        quiz: quizForStudent,
        attemptsRemaining: quiz.attemptsAllowed - attempts.length,
        totalAttempts: attempts.length
      });
    }

    // Instructor sees full quiz
    res.status(200).json({ 
      success: true, 
      quiz 
    });

  } catch (error) {
    log.error('Error fetching quiz:', error);
    res.status(500).json({ 
      success: false, 
      error: "Failed to fetch quiz", 
      details: DEBUG ? error.message : undefined 
    });
  }
};

// ============================================================================
// STUDENT - QUIZ ATTEMPTS
// ============================================================================

/**
 * Start quiz attempt (Student only)
 */
const startQuizAttempt = async (req, res) => {
  try {
    const { courseId } = req.params;
    const studentId = req.user.id;

    // Check enrollment and eligibility
    const enrollment = await Enrollment.findOne({ 
      student: studentId, 
      course: courseId 
    });

    if (!enrollment) {
      return res.status(403).json({ 
        success: false, 
        error: "You must be enrolled in this course" 
      });
    }

    if (!enrollment.quizEligible) {
      return res.status(403).json({ 
        success: false, 
        error: "Complete all lessons before taking the quiz" 
      });
    }

    const quiz = await Quiz.findOne({ 
      course: courseId, 
      isActive: true 
    });

    if (!quiz) {
      return res.status(404).json({ 
        success: false, 
        error: "No active quiz found" 
      });
    }

    // Check existing attempts
    const existingAttempts = await QuizAttempt.find({ 
      quiz: quiz._id, 
      student: studentId 
    });

    if (existingAttempts.length >= quiz.attemptsAllowed) {
      return res.status(403).json({ 
        success: false, 
        error: `Maximum attempts (${quiz.attemptsAllowed}) reached` 
      });
    }

    // Check for incomplete attempt
    const incompleteAttempt = existingAttempts.find(
      a => a.status === 'in-progress'
    );

    if (incompleteAttempt) {
      return res.status(400).json({ 
        success: false, 
        error: "You have an incomplete quiz attempt. Please complete or abandon it first.",
        attempt: incompleteAttempt
      });
    }

    // Create new attempt
    const attemptNumber = existingAttempts.length + 1;

    const quizAttempt = new QuizAttempt({
      quiz: quiz._id,
      student: studentId,
      course: courseId,
      attemptNumber,
      status: 'in-progress',
      answers: [],
      totalPoints: quiz.questions.reduce((sum, q) => sum + q.points, 0),
      pointsEarned: 0,
      percentage: 0,
      passed: false,
      startedAt: new Date(),
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });

    await quizAttempt.save();

    log.info(`✅ Quiz attempt started: Student ${studentId}, Attempt ${attemptNumber}`);

    res.status(201).json({ 
      success: true, 
      message: "Quiz attempt started", 
      attemptId: quizAttempt._id,
      attemptNumber,
      timeLimit: quiz.timeLimit
    });

  } catch (error) {
    log.error('Error starting quiz attempt:', error);
    res.status(500).json({ 
      success: false, 
      error: "Failed to start quiz attempt", 
      details: DEBUG ? error.message : undefined 
    });
  }
};

/**
 * Submit quiz attempt (Student only)
 */
const submitQuizAttempt = async (req, res) => {
  try {
    const { attemptId } = req.params;
    const { answers } = req.body; // Array of { questionId, selectedOptions }
    const studentId = req.user.id;

    const attempt = await QuizAttempt.findById(attemptId)
      .populate('quiz')
      .populate('student', 'name email');

    if (!attempt) {
      return res.status(404).json({ 
        success: false, 
        error: "Quiz attempt not found" 
      });
    }

    if (attempt.student._id.toString() !== studentId) {
      return res.status(403).json({ 
        success: false, 
        error: "Unauthorized" 
      });
    }

    if (attempt.status !== 'in-progress') {
      return res.status(400).json({ 
        success: false, 
        error: "This quiz attempt has already been submitted" 
      });
    }

    // Calculate time spent
    const timeSpent = Math.round((Date.now() - attempt.startedAt.getTime()) / 1000);

    // Check time limit
    if (attempt.quiz.timeLimit && timeSpent > attempt.quiz.timeLimit * 60) {
      log.warn(`⚠️ Time limit exceeded: ${timeSpent}s > ${attempt.quiz.timeLimit * 60}s`);
    }

    // Grade the quiz
    const quiz = attempt.quiz;
    let totalPointsEarned = 0;
    const gradedAnswers = [];

    for (const answer of answers) {
      const question = quiz.questions.find(
        q => q._id.toString() === answer.questionId
      );

      if (!question) {
        log.warn(`⚠️ Question not found: ${answer.questionId}`);
        continue;
      }

      // Determine if answer is correct
      let isCorrect = false;
      const selectedOptions = Array.isArray(answer.selectedOptions) 
        ? answer.selectedOptions 
        : [answer.selectedOptions];

      const correctOptionIndices = question.options
        .map((opt, idx) => opt.isCorrect ? idx : -1)
        .filter(idx => idx !== -1);

      // Check if selected options match correct options
      if (question.questionType === 'multiple-select') {
        // All correct options must be selected, no incorrect ones
        const selectedSet = new Set(selectedOptions);
        const correctSet = new Set(correctOptionIndices);
        
        isCorrect = selectedSet.size === correctSet.size &&
                   [...selectedSet].every(idx => correctSet.has(idx));
      } else {
        // Single correct answer
        isCorrect = selectedOptions.length === 1 && 
                   correctOptionIndices.includes(selectedOptions[0]);
      }

      const pointsEarned = isCorrect ? question.points : 0;
      totalPointsEarned += pointsEarned;

      gradedAnswers.push({
        questionId: question._id,
        selectedOptions,
        isCorrect,
        pointsEarned,
        timeSpent: 0 // Can be tracked per question if needed
      });
    }

    // Calculate percentage
    const percentage = Math.round((totalPointsEarned / attempt.totalPoints) * 100);
    const passed = percentage >= quiz.passingScore;

    // Update attempt
    attempt.answers = gradedAnswers;
    attempt.pointsEarned = totalPointsEarned;
    attempt.percentage = percentage;
    attempt.passed = passed;
    attempt.status = 'submitted';
    attempt.submittedAt = new Date();
    attempt.timeSpent = timeSpent;

    await attempt.save();

    // Update enrollment
    const enrollment = await Enrollment.findOne({ 
      student: studentId, 
      course: attempt.course 
    });

    if (enrollment) {
      enrollment.quizAttempts = (enrollment.quizAttempts || 0) + 1;
      
      if (passed) {
        enrollment.quizPassed = true;
        enrollment.bestQuizScore = Math.max(
          enrollment.bestQuizScore || 0, 
          percentage
        );
        
        // Student is now eligible for certificate
        if (enrollment.completed) {
          enrollment.certificateEligible = true;
        }
      }
      
      await enrollment.save();
    }

    log.info(`✅ Quiz submitted: ${passed ? 'PASSED' : 'FAILED'} (${percentage}%)`);

    res.status(200).json({ 
      success: true, 
      message: passed ? "Congratulations! You passed the quiz!" : "Quiz submitted. You did not pass.",
      result: {
        attemptId: attempt._id,
        passed,
        percentage,
        pointsEarned: totalPointsEarned,
        totalPoints: attempt.totalPoints,
        timeSpent,
        passingScore: quiz.passingScore,
        certificateEligible: enrollment ? enrollment.certificateEligible : false
      }
    });

  } catch (error) {
    log.error('Error submitting quiz:', error);
    res.status(500).json({ 
      success: false, 
      error: "Failed to submit quiz", 
      details: DEBUG ? error.message : undefined 
    });
  }
};

/**
 * Get student's quiz attempts for a course
 */
const getStudentAttempts = async (req, res) => {
  try {
    const { courseId } = req.params;
    const studentId = req.user.id;

    const quiz = await Quiz.findOne({ 
      course: courseId, 
      isActive: true 
    });

    if (!quiz) {
      return res.status(404).json({ 
        success: false, 
        error: "No quiz found for this course" 
      });
    }

    const attempts = await QuizAttempt.find({ 
      quiz: quiz._id, 
      student: studentId 
    }).sort({ createdAt: -1 });

    const bestAttempt = attempts.reduce((best, current) => {
      return (!best || current.percentage > best.percentage) ? current : best;
    }, null);

    res.status(200).json({ 
      success: true, 
      attempts,
      bestScore: bestAttempt ? bestAttempt.percentage : 0,
      attemptsRemaining: quiz.attemptsAllowed - attempts.length,
      totalAttempts: attempts.length
    });

  } catch (error) {
    log.error('Error fetching attempts:', error);
    res.status(500).json({ 
      success: false, 
      error: "Failed to fetch quiz attempts", 
      details: DEBUG ? error.message : undefined 
    });
  }
};

// ============================================================================
// INSTRUCTOR - VIEW STUDENT RESULTS
// ============================================================================

/**
 * Get all quiz attempts for a course (Instructor only)
 */
const getCourseQuizResults = async (req, res) => {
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
        error: "Only the course instructor can view results" 
      });
    }

    const quiz = await Quiz.findOne({ 
      course: courseId, 
      isActive: true 
    });

    if (!quiz) {
      return res.status(404).json({ 
        success: false, 
        error: "No quiz found for this course" 
      });
    }

    const attempts = await QuizAttempt.find({ 
      quiz: quiz._id,
      status: 'submitted'
    })
    .populate('student', 'name email profilePicture')
    .sort({ createdAt: -1 });

    // Group by student
    const studentResults = {};
    
    attempts.forEach(attempt => {
      const studentId = attempt.student._id.toString();
      
      if (!studentResults[studentId]) {
        studentResults[studentId] = {
          student: attempt.student,
          attempts: [],
          bestScore: 0,
          totalAttempts: 0,
          passed: false
        };
      }
      
      studentResults[studentId].attempts.push(attempt);
      studentResults[studentId].totalAttempts++;
      studentResults[studentId].bestScore = Math.max(
        studentResults[studentId].bestScore,
        attempt.percentage
      );
      
      if (attempt.passed) {
        studentResults[studentId].passed = true;
      }
    });

    const results = Object.values(studentResults);

    res.status(200).json({ 
      success: true, 
      results,
      totalStudents: results.length,
      passedStudents: results.filter(r => r.passed).length
    });

  } catch (error) {
    log.error('Error fetching quiz results:', error);
    res.status(500).json({ 
      success: false, 
      error: "Failed to fetch quiz results", 
      details: DEBUG ? error.message : undefined 
    });
  }
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Shuffle array using Fisher-Yates algorithm
 */
function shuffleArray(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// ============================================================================
// EXPORTS
// ============================================================================

module.exports = {
  // Instructor
  createQuiz,
  updateQuiz,
  deleteQuiz,
  getCourseQuizResults,
  
  // Student
  getQuizForCourse,
  startQuizAttempt,
  submitQuizAttempt,
  getStudentAttempts
};
