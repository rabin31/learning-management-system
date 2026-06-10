const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * ENHANCED ENROLLMENT MODEL
 * 
 * Features:
 * - Interval Merging Algorithm for accurate watch time
 * - Skip detection (prevents cheating by fast-forwarding)
 * - Sequential lesson access (must complete lesson N before accessing N+1)
 * - Greedy validation for progress updates
 * - Certificate eligibility tracking
 */

const enrollmentSchema = new Schema({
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
  enrolledAt: {
    type: Date,
    default: Date.now
  },
  
  // Overall course completion
  completed: {
    type: Boolean,
    default: false
  },
  completedAt: Date,
  progress: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  
  // ============================================================================
  // ENHANCED VIDEO PROGRESS TRACKING WITH DSA CONCEPTS
  // ============================================================================
  
  /**
   * watchedSegments: Stores watched intervals for each lesson
   * Uses Interval Merging algorithm to prevent duplicate counting
   */
  watchedSegments: [{
    lesson: {
      type: Schema.Types.ObjectId,
      ref: 'Lesson',
      required: true,
      index: true
    },
    
    // Array of non-overlapping watched intervals (after merging)
    segments: [{
      startTime: {
        type: Number,
        required: true,
        min: 0
      },
      endTime: {
        type: Number,
        required: true,
        min: 0
      },
      duration: {
        type: Number,
        required: true,
        min: 0
      },
      timestamp: {
        type: Date,
        default: Date.now
      },
      // Flag to identify if this segment was validated (not a skip)
      isValid: {
        type: Boolean,
        default: true
      }
    }],
    
    // Last valid playback position (for skip detection)
    lastValidPosition: {
      type: Number,
      default: 0,
      min: 0
    },
    
    // Total unique watched time (sum of merged intervals)
    totalWatchedDuration: {
      type: Number,
      default: 0,
      min: 0
    },
    
    // Completion status
    isCompleted: {
      type: Boolean,
      default: false
    },
    completedAt: Date,
    
    // Legitimate completion (watched >= 85% without excessive skipping)
    legitimateCompletion: {
      type: Boolean,
      default: false
    },
    
    // Percentage of video actually watched
    completionPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    
    // Skip behavior detection
    skipCount: {
      type: Number,
      default: 0
    },
    largestSkipSeconds: {
      type: Number,
      default: 0
    },
    
    // Access control for sequential learning
    isAccessible: {
      type: Boolean,
      default: false
    },
    firstAccessedAt: Date,
    lastAccessedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Total watch time across all lessons
  totalWatchTime: {
    type: Number, // In seconds
    default: 0
  },
  
  lastAccessed: {
    type: Date,
    default: Date.now,
    index: true
  },
  
  // ============================================================================
  // SEQUENTIAL LESSON ACCESS CONTROL
  // ============================================================================
  
  /**
   * currentAccessibleLesson: Index of the next lesson student can access
   * Student must complete lesson N before accessing lesson N+1
   */
  currentAccessibleLessonIndex: {
    type: Number,
    default: 0,
    min: 0
  },
  
  // ============================================================================
  // QUIZ AND CERTIFICATE TRACKING
  // ============================================================================
  
  // Quiz attempts tracking
  quizEligible: {
    type: Boolean,
    default: false // Becomes true when all lessons completed
  },
  quizAttempts: {
    type: Number,
    default: 0
  },
  quizPassed: {
    type: Boolean,
    default: false
  },
  bestQuizScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  
  // Certificate eligibility and status
  certificateEligible: {
    type: Boolean,
    default: false
  },
  certificateRequested: {
    type: Boolean,
    default: false
  },
  certificateRequestedAt: Date,
  certificateIssued: {
    type: Boolean,
    default: false
  },
  certificate: {
    type: Schema.Types.ObjectId,
    ref: 'Certificate'
  },
  
  // ============================================================================
  // PAYMENT DETAILS
  // ============================================================================
  
  paymentDetails: {
    method: {
      type: String,
      enum: ['esewa', 'khalti', 'free', 'stripe'],
      default: 'free'
    },
    transactionId: String,
    amount: {
      type: Number,
      default: 0
    },
    orderId: String,
    paidAt: Date
  }
  
}, { 
  timestamps: true 
});

// ============================================================================
// INDEXES FOR PERFORMANCE
// ============================================================================
enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });
enrollmentSchema.index({ 'paymentDetails.transactionId': 1 });
enrollmentSchema.index({ student: 1, lastAccessed: -1 });
enrollmentSchema.index({ course: 1, completed: 1 });
enrollmentSchema.index({ certificateEligible: 1, certificateIssued: 1 });

// ============================================================================
// INSTANCE METHODS - DSA ALGORITHMS
// ============================================================================

/**
 * ALGORITHM 1: INTERVAL MERGING (DSA - Greedy Algorithm)
 * 
 * Purpose: Merge overlapping watch intervals to calculate unique watch time
 * Time Complexity: O(n log n) - due to sorting
 * Space Complexity: O(n) - for merged array
 * 
 * Steps:
 * 1. Sort intervals by start time
 * 2. Iterate through sorted intervals
 * 3. Merge overlapping intervals using greedy approach
 * 4. Return array of non-overlapping intervals
 */
enrollmentSchema.methods.mergeIntervals = function(segments) {
  if (!segments || segments.length === 0) return [];
  
  // Filter valid segments
  const validSegments = segments.filter(s => 
    s.startTime !== undefined && 
    s.endTime !== undefined && 
    !isNaN(s.startTime) && 
    !isNaN(s.endTime) &&
    s.endTime > s.startTime
  );
  
  if (validSegments.length === 0) return [];
  
  // Sort by start time - O(n log n)
  const sorted = [...validSegments].sort((a, b) => a.startTime - b.startTime);
  
  // Merge overlapping intervals - O(n)
  const merged = [{
    startTime: sorted[0].startTime,
    endTime: sorted[0].endTime,
    duration: sorted[0].endTime - sorted[0].startTime,
    timestamp: sorted[0].timestamp || new Date(),
    isValid: sorted[0].isValid !== false
  }];
  
  const MERGE_TOLERANCE = 2; // Merge if gap < 2 seconds
  
  for (let i = 1; i < sorted.length; i++) {
    const current = sorted[i];
    const lastMerged = merged[merged.length - 1];
    
    // If current interval overlaps or is very close to last merged interval
    if (current.startTime <= lastMerged.endTime + MERGE_TOLERANCE) {
      // Extend the last merged interval (Greedy approach)
      lastMerged.endTime = Math.max(lastMerged.endTime, current.endTime);
      lastMerged.duration = lastMerged.endTime - lastMerged.startTime;
    } else {
      // Add new non-overlapping interval
      merged.push({
        startTime: current.startTime,
        endTime: current.endTime,
        duration: current.endTime - current.startTime,
        timestamp: current.timestamp || new Date(),
        isValid: current.isValid !== false
      });
    }
  }
  
  return merged;
};

/**
 * ALGORITHM 2: CALCULATE UNIQUE WATCH TIME
 * 
 * Uses the merged intervals to calculate total unique watched time
 * Prevents double-counting of overlapping segments
 */
enrollmentSchema.methods.calculateUniqueWatchTime = function(segments) {
  const merged = this.mergeIntervals(segments);
  
  let totalTime = 0;
  for (const segment of merged) {
    if (segment.isValid) {
      totalTime += segment.duration;
    }
  }
  
  return totalTime;
};

/**
 * ALGORITHM 3: SKIP DETECTION (DSA - Validation Algorithm)
 * 
 * Purpose: Detect when user fast-forwards excessively (cheating behavior)
 * 
 * Logic:
 * - If user jumps forward more than SKIP_THRESHOLD seconds, it's a skip
 * - Reset playback to last valid position if skip detected
 * - Track skip count for abuse monitoring
 */
enrollmentSchema.methods.detectSkip = function(currentPosition, lastPosition, duration) {
  const SKIP_THRESHOLD = 30; // seconds - adjust based on your needs
  const BACKWARD_THRESHOLD = 5; // Allow small backward seeks
  
  const jump = currentPosition - lastPosition;
  
  // Ignore if moving backward (rewinding) within threshold
  if (jump < 0 && Math.abs(jump) <= BACKWARD_THRESHOLD) {
    return { isSkip: false, validPosition: currentPosition };
  }
  
  // Detect forward skip
  if (jump > SKIP_THRESHOLD) {
    return {
      isSkip: true,
      skipAmount: jump,
      validPosition: lastPosition, // Reset to last valid position
      message: `Skip detected: ${Math.round(jump)}s forward jump`
    };
  }
  
  // Valid progression
  return {
    isSkip: false,
    validPosition: currentPosition
  };
};

/**
 * ALGORITHM 4: CALCULATE LESSON PROGRESS
 * 
 * Returns completion percentage for a specific lesson
 */
enrollmentSchema.methods.getLessonProgress = function(lessonId, totalDurationSeconds) {
  const watchedSegment = this.watchedSegments.find(
    ws => ws.lesson.toString() === lessonId.toString()
  );
  
  if (!watchedSegment || totalDurationSeconds === 0) return 0;
  
  const uniqueWatchedTime = this.calculateUniqueWatchTime(watchedSegment.segments);
  const percentage = (uniqueWatchedTime / totalDurationSeconds) * 100;
  
  return Math.min(100, Math.round(percentage));
};

/**
 * ALGORITHM 5: CHECK LESSON LEGITIMATE COMPLETION
 * 
 * A lesson is legitimately completed if:
 * - User watched >= 85% of video
 * - No excessive skipping behavior
 */
enrollmentSchema.methods.isLessonLegitimatelyCompleted = function(lessonId) {
  const watchedSegment = this.watchedSegments.find(
    ws => ws.lesson.toString() === lessonId.toString()
  );
  
  return watchedSegment ? watchedSegment.legitimateCompletion : false;
};

/**
 * ALGORITHM 6: CHECK IF LESSON IS ACCESSIBLE (Sequential Learning)
 * 
 * Purpose: Enforce sequential lesson completion
 * Student can only access lesson N if lesson N-1 is completed
 */
enrollmentSchema.methods.canAccessLesson = function(lessonOrder, totalLessons) {
  // First lesson is always accessible
  if (lessonOrder === 0) return true;
  
  // Check if previous lessons are completed
  for (let i = 0; i < lessonOrder; i++) {
    const prevLesson = this.watchedSegments.find(ws => ws.lesson.order === i);
    if (!prevLesson || !prevLesson.legitimateCompletion) {
      return false;
    }
  }
  
  return true;
};

/**
 * ALGORITHM 7: RECALCULATE OVERALL COURSE PROGRESS
 * 
 * Purpose: Update overall course completion percentage
 * Progress = (Legitimately Completed Lessons / Total Lessons) × 100
 */
enrollmentSchema.methods.recalculateProgress = async function() {
  // Populate course lessons if not already populated
  if (!this.course || !this.course.lessons) {
    await this.populate('course');
  }
  
  if (!this.course || !this.course.lessons || this.course.lessons.length === 0) {
    this.progress = 0;
    return;
  }
  
  const totalLessons = this.course.lessons.length;
  let legitimatelyCompleted = 0;
  
  // Count legitimately completed lessons
  for (const lesson of this.course.lessons) {
    if (this.isLessonLegitimatelyCompleted(lesson._id)) {
      legitimatelyCompleted++;
    }
  }
  
  // Calculate progress percentage
  this.progress = Math.round((legitimatelyCompleted / totalLessons) * 100);
  
  // Update completion status
  if (legitimatelyCompleted === totalLessons && totalLessons > 0) {
    this.completed = true;
    if (!this.completedAt) {
      this.completedAt = new Date();
    }
    
    // Student is now eligible for quiz
    this.quizEligible = true;
  } else {
    this.completed = false;
    this.completedAt = null;
    this.quizEligible = false;
  }
  
  // Update certificate eligibility
  // Student must complete all lessons AND pass quiz
  this.certificateEligible = this.completed && this.quizPassed;
};

/**
 * Update accessible lesson index based on completions
 */
enrollmentSchema.methods.updateAccessibleLessons = async function() {
  if (!this.course || !this.course.lessons) {
    await this.populate('course');
  }
  
  if (!this.course || !this.course.lessons) return;
  
  const sortedLessons = this.course.lessons.sort((a, b) => a.order - b.order);
  
  for (let i = 0; i < sortedLessons.length; i++) {
    const lesson = sortedLessons[i];
    const ws = this.watchedSegments.find(
      w => w.lesson.toString() === lesson._id.toString()
    );
    
    if (!ws || !ws.legitimateCompletion) {
      this.currentAccessibleLessonIndex = i;
      return;
    }
  }
  
  // All lessons completed
  this.currentAccessibleLessonIndex = sortedLessons.length;
};

// ============================================================================
// MIDDLEWARE - Auto-recalculate progress before save
// ============================================================================
enrollmentSchema.pre('save', async function(next) {
  if (this.isModified('watchedSegments')) {
    await this.recalculateProgress();
    await this.updateAccessibleLessons();
  }
  next();
});

module.exports = mongoose.model('Enrollment', enrollmentSchema);
