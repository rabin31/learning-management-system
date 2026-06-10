// controllers/enrollmentController.js - ENHANCED WITH DSA PROGRESS TRACKING
const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const Lesson = require('../models/Lesson');
const User = require('../models/User');

// ============================================================================
// CONSTANTS - THRESHOLDS FOR COMPLETION VALIDATION
// ============================================================================
const COMPLETION_THRESHOLD = 85; // % of video that must be watched
const AUTO_COMPLETE_THRESHOLD = 95; // Auto-complete if watched >= 95%
const SKIP_THRESHOLD = 30; // seconds - jumps larger than this are "skips"
const SEGMENT_MERGE_TOLERANCE = 2; // Merge segments within 2 seconds
const MIN_SEGMENT_DURATION = 0.5; // Minimum valid segment duration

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
// ENROLLMENT MANAGEMENT
// ============================================================================

/**
 * Enroll student in course
 * First lesson becomes accessible immediately
 */
const enrollInCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const studentId = req.user.id;

    const student = await User.findById(studentId);
    if (!student || student.role !== 'student') {
      return res.status(403).json({ 
        success: false, 
        error: "Only students can enroll in courses" 
      });
    }

    const course = await Course.findById(courseId)
      .populate('instructor', 'name email')
      .populate('lessons', 'title duration order');

    if (!course) {
      return res.status(404).json({ 
        success: false, 
        error: "Course not found" 
      });
    }

    if (course.instructor._id.toString() === studentId) {
      return res.status(400).json({ 
        success: false, 
        error: "Instructors cannot enroll in their own courses" 
      });
    }

    const existingEnrollment = await Enrollment.findOne({ 
      course: courseId, 
      student: studentId 
    });
    
    if (existingEnrollment) {
      return res.status(400).json({ 
        success: false, 
        error: "You are already enrolled in this course" 
      });
    }

    // Create enrollment with first lesson accessible
    const enrollment = new Enrollment({
      course: courseId,
      student: studentId,
      progress: 0,
      completed: false,
      watchedSegments: [],
      totalWatchTime: 0,
      currentAccessibleLessonIndex: 0, // First lesson is accessible
      quizEligible: false,
      certificateEligible: false
    });

    await enrollment.save();

    const populatedEnrollment = await Enrollment.findById(enrollment._id)
      .populate('course', 'title description price thumbnail category instructor')
      .populate('student', 'name email profilePicture');

    log.info(`✅ Student ${student.name} enrolled in course: ${course.title}`);

    res.status(201).json({ 
      success: true, 
      message: "Enrolled successfully. You can now start with the first lesson!", 
      enrollment: populatedEnrollment 
    });

  } catch (error) {
    log.error('Enrollment error:', error);
    res.status(500).json({ 
      success: false, 
      error: "Failed to enroll in course", 
      details: DEBUG ? error.message : undefined 
    });
  }
};

/**
 * Get all enrollments for current student
 */
const getStudentEnrollments = async (req, res) => {
  try {
    const studentId = req.user.id;

    const enrollments = await Enrollment.find({ student: studentId })
      .populate({
        path: 'course',
        populate: [
          { path: 'instructor', select: 'name email profilePicture' },
          { path: 'lessons', select: 'title duration order videoUrl' }
        ]
      })
      .populate('certificate')
      .sort({ lastAccessed: -1 });

    const validEnrollments = enrollments
      .filter(e => e.course !== null)
      .map(e => {
        const totalLessons = e.course.lessons.length;

        // Build lessonsWithProgress array
        const lessonsWithProgress = e.course.lessons.map(lesson => {
          const ws = e.watchedSegments.find(
            w => w.lesson.toString() === lesson._id.toString()
          );
          return {
            _id: lesson._id,
            title: lesson.title,
            order: lesson.order,
            completed: ws ? ws.legitimateCompletion : false,
            progress: ws ? (ws.completionPercentage || 0) : 0,
            isAccessible: ws ? ws.isAccessible : (lesson.order === 0)
          };
        });

        // Calculate average progress across all lessons
        const sumPct = lessonsWithProgress.reduce((sum, lp) => sum + lp.progress, 0);
        const progress = totalLessons > 0 ? Math.round(sumPct / totalLessons) : 0;

        return {
          ...e.toObject(),
          lessonsWithProgress,
          progress
        };
      });

    res.status(200).json({ 
      success: true, 
      enrollments: validEnrollments 
    });

  } catch (error) {
    log.error('Error fetching enrollments:', error);
    res.status(500).json({ 
      success: false, 
      error: "Failed to fetch enrollments", 
      enrollments: [], 
      details: DEBUG ? error.message : undefined 
    });
  }
};

// ============================================================================
// VIDEO PROGRESS TRACKING - DSA IMPLEMENTATION
// ============================================================================

/**
 * ALGORITHM: INTERVAL MERGING + SKIP DETECTION
 * 
 * This function implements sophisticated video progress tracking:
 * 
 * 1. INTERVAL MERGING (Greedy Algorithm)
 *    - Merges overlapping watch intervals
 *    - Prevents duplicate counting of watched time
 *    - Time Complexity: O(n log n)
 * 
 * 2. SKIP DETECTION (Validation Algorithm)
 *    - Detects large forward jumps (fast-forwarding)
 *    - Resets playback to last valid position if skip detected
 *    - Marks segments as invalid if skipped
 * 
 * 3. SEQUENTIAL LEARNING ENFORCEMENT
 *    - Ensures students watch lessons in order
 *    - Unlocks next lesson only after current lesson completion
 * 
 * 4. LEGITIMATE COMPLETION VALIDATION
 *    - Requires 85%+ watch time
 *    - Flags excessive skipping behavior
 *    - Updates course progress based on completed lessons
 */
const trackVideoProgress = async (req, res) => {
  try {
    const { courseId, lessonId } = req.params;
    const { currentTime, duration, watchedSegments } = req.body;
    const studentId = req.user.id;

    log.debug('=== VIDEO PROGRESS TRACKING ===');
    log.debug('Course:', courseId);
    log.debug('Lesson:', lessonId);
    log.debug('Current Time:', currentTime);
    log.debug('Duration:', duration);
    log.debug('Segments received:', watchedSegments?.length || 0);

    // ============================================================================
    // VALIDATION
    // ============================================================================

    if (currentTime === undefined || duration === undefined) {
      return res.status(400).json({
        success: false,
        error: "currentTime and duration are required"
      });
    }

    if (!Array.isArray(watchedSegments) || watchedSegments.length === 0) {
      return res.status(400).json({
        success: false,
        error: "watchedSegments array is required and must not be empty"
      });
    }

    // ============================================================================
    // FETCH DATA
    // ============================================================================

    const enrollment = await Enrollment.findOne({ 
      student: studentId, 
      course: courseId 
    }).populate({
      path: 'course',
      populate: { path: 'lessons', select: 'title duration order' }
    });

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        error: "You are not enrolled in this course"
      });
    }

    const lesson = await Lesson.findById(lessonId);
    if (!lesson) {
      return res.status(404).json({
        success: false,
        error: "Lesson not found"
      });
    }

    // ============================================================================
    // SEQUENTIAL LEARNING CHECK
    // ============================================================================
    
    const sortedLessons = enrollment.course.lessons.sort((a, b) => a.order - b.order);
    const currentLessonIndex = sortedLessons.findIndex(
      l => l._id.toString() === lessonId
    );

    // Check if student can access this lesson
    if (currentLessonIndex > 0) {
      const previousLesson = sortedLessons[currentLessonIndex - 1];
      const prevWatchedSegment = enrollment.watchedSegments.find(
        ws => ws.lesson.toString() === previousLesson._id.toString()
      );

      if (!prevWatchedSegment || !prevWatchedSegment.legitimateCompletion) {
        return res.status(403).json({
          success: false,
          error: "You must complete the previous lesson before accessing this one",
          previousLesson: {
            id: previousLesson._id,
            title: previousLesson.title,
            order: previousLesson.order
          }
        });
      }
    }

    // ============================================================================
    // NORMALIZE AND VALIDATE SEGMENTS
    // ============================================================================

    const normalizedSegments = watchedSegments
      .map(seg => ({
        startTime: seg.start !== undefined ? seg.start : seg.startTime,
        endTime: seg.end !== undefined ? seg.end : seg.endTime
      }))
      .filter(seg => {
        const isValid = !isNaN(seg.startTime) && 
                       !isNaN(seg.endTime) && 
                       seg.startTime !== undefined && 
                       seg.endTime !== undefined;
        const duration = seg.endTime - seg.startTime;
        return isValid && duration >= MIN_SEGMENT_DURATION;
      })
      .map(seg => ({
        startTime: seg.startTime,
        endTime: seg.endTime,
        duration: seg.endTime - seg.startTime,
        timestamp: new Date(),
        isValid: true
      }));

    log.debug('Normalized segments:', normalizedSegments.length);

    if (normalizedSegments.length === 0) {
      return res.status(400).json({
        success: false,
        error: "No valid segments provided"
      });
    }

    // ============================================================================
    // FIND OR CREATE WATCHED SEGMENT FOR THIS LESSON
    // ============================================================================

    let watchedSegment = enrollment.watchedSegments.find(
      ws => ws.lesson.toString() === lessonId
    );

    const isFirstAccess = !watchedSegment;

    if (!watchedSegment) {
      watchedSegment = {
        lesson: lessonId,
        segments: [],
        lastValidPosition: 0,
        totalWatchedDuration: 0,
        isCompleted: false,
        legitimateCompletion: false,
        completionPercentage: 0,
        skipCount: 0,
        largestSkipSeconds: 0,
        isAccessible: true,
        firstAccessedAt: new Date(),
        lastAccessedAt: new Date()
      };
      enrollment.watchedSegments.push(watchedSegment);
    } else {
      watchedSegment.lastAccessedAt = new Date();
    }

    // ============================================================================
    // ALGORITHM 1: SKIP DETECTION
    // ============================================================================

    const lastPosition = watchedSegment.lastValidPosition || 0;
    const jump = currentTime - lastPosition;

    let skipDetected = false;
    let skipInfo = null;

    if (jump > SKIP_THRESHOLD) {
      skipDetected = true;
      skipInfo = {
        from: lastPosition,
        to: currentTime,
        jumpAmount: Math.round(jump),
        message: `Large skip detected: ${Math.round(jump)}s forward jump`
      };

      watchedSegment.skipCount = (watchedSegment.skipCount || 0) + 1;
      watchedSegment.largestSkipSeconds = Math.max(
        watchedSegment.largestSkipSeconds || 0,
        jump
      );

      log.warn('⚠️ SKIP DETECTED:', skipInfo);

      // Mark segments involving this skip as potentially invalid
      normalizedSegments.forEach(seg => {
        if (seg.startTime >= lastPosition && seg.endTime <= currentTime) {
          if (seg.endTime - seg.startTime > SKIP_THRESHOLD) {
            seg.isValid = false;
          }
        }
      });
    }

    // Update last valid position (only if not a skip)
    if (!skipDetected || currentTime <= lastPosition + SKIP_THRESHOLD) {
      watchedSegment.lastValidPosition = currentTime;
    }

    // ============================================================================
    // ALGORITHM 2: MERGE EXISTING + NEW SEGMENTS
    // ============================================================================

    const existingSegments = watchedSegment.segments || [];
    const allSegments = [...existingSegments, ...normalizedSegments];

    // Sort by start time
    const sorted = allSegments.sort((a, b) => a.startTime - b.startTime);

    // Merge overlapping intervals
    const merged = [];
    if (sorted.length > 0) {
      let current = {
        startTime: sorted[0].startTime,
        endTime: sorted[0].endTime,
        duration: sorted[0].endTime - sorted[0].startTime,
        timestamp: sorted[0].timestamp || new Date(),
        isValid: sorted[0].isValid !== false
      };

      for (let i = 1; i < sorted.length; i++) {
        const next = sorted[i];

        // If next interval overlaps or is very close to current
        if (next.startTime <= current.endTime + SEGMENT_MERGE_TOLERANCE) {
          // Extend current interval (GREEDY approach)
          current.endTime = Math.max(current.endTime, next.endTime);
          current.duration = current.endTime - current.startTime;
          // Keep valid flag if either segment is valid
          current.isValid = current.isValid || (next.isValid !== false);
        } else {
          // Push completed interval and start new one
          merged.push(current);
          current = {
            startTime: next.startTime,
            endTime: next.endTime,
            duration: next.endTime - next.startTime,
            timestamp: next.timestamp || new Date(),
            isValid: next.isValid !== false
          };
        }
      }
      merged.push(current);
    }

    log.debug('Merged segments:', merged.length);

    // ============================================================================
    // ALGORITHM 3: CALCULATE UNIQUE WATCH TIME
    // ============================================================================

    let totalUniqueWatchTime = 0;
    for (const segment of merged) {
      if (segment.isValid) {
        totalUniqueWatchTime += segment.duration;
      }
    }

    log.debug('Total unique watch time:', totalUniqueWatchTime.toFixed(2), 'seconds');

    // ============================================================================
    // CALCULATE COMPLETION PERCENTAGE
    // ============================================================================

    const durationSeconds = duration * 60; // Convert minutes to seconds
    const completionPercentage = Math.min(
      100,
      Math.round((totalUniqueWatchTime / durationSeconds) * 100)
    );

    log.debug('Completion percentage:', completionPercentage + '%');

    // ============================================================================
    // ALGORITHM 4: LEGITIMATE COMPLETION VALIDATION
    // ============================================================================

    const hasExcessiveSkips = (watchedSegment.skipCount || 0) > 5 || 
                              (watchedSegment.largestSkipSeconds || 0) > 120;

    const legitimateCompletion = 
      completionPercentage >= COMPLETION_THRESHOLD && 
      !hasExcessiveSkips;

    const autoComplete = completionPercentage >= AUTO_COMPLETE_THRESHOLD;

    log.debug('Legitimate completion:', legitimateCompletion);
    log.debug('Auto-complete:', autoComplete);
    log.debug('Excessive skips:', hasExcessiveSkips);

    // ============================================================================
    // UPDATE WATCHED SEGMENT
    // ============================================================================

    watchedSegment.segments = merged;
    watchedSegment.totalWatchedDuration = totalUniqueWatchTime;
    watchedSegment.completionPercentage = completionPercentage;
    watchedSegment.legitimateCompletion = legitimateCompletion;
    watchedSegment.isCompleted = autoComplete || legitimateCompletion;

    if (watchedSegment.isCompleted && !watchedSegment.completedAt) {
      watchedSegment.completedAt = new Date();
      log.info(`✅ Lesson completed: ${lesson.title}`);
    }

    // ============================================================================
    // UNLOCK NEXT LESSON (Sequential Learning)
    // ============================================================================

    if (legitimateCompletion && currentLessonIndex >= 0) {
      const nextLessonIndex = currentLessonIndex + 1;
      if (nextLessonIndex < sortedLessons.length) {
        const nextLesson = sortedLessons[nextLessonIndex];
        
        // Find or create next lesson's watched segment
        let nextWatchedSegment = enrollment.watchedSegments.find(
          ws => ws.lesson.toString() === nextLesson._id.toString()
        );

        if (!nextWatchedSegment) {
          enrollment.watchedSegments.push({
            lesson: nextLesson._id,
            segments: [],
            lastValidPosition: 0,
            totalWatchedDuration: 0,
            isCompleted: false,
            legitimateCompletion: false,
            completionPercentage: 0,
            skipCount: 0,
            largestSkipSeconds: 0,
            isAccessible: true, // UNLOCK NEXT LESSON
            firstAccessedAt: null,
            lastAccessedAt: new Date()
          });
          log.info(`🔓 Unlocked next lesson: ${nextLesson.title}`);
        } else if (!nextWatchedSegment.isAccessible) {
          nextWatchedSegment.isAccessible = true;
          log.info(`🔓 Unlocked next lesson: ${nextLesson.title}`);
        }

        enrollment.currentAccessibleLessonIndex = nextLessonIndex;
      }
    }

    // ============================================================================
    // UPDATE TOTAL WATCH TIME
    // ============================================================================

    enrollment.totalWatchTime = enrollment.watchedSegments.reduce(
      (sum, ws) => sum + (ws.totalWatchedDuration || 0),
      0
    );

    enrollment.lastAccessed = new Date();

    // ============================================================================
    // RECALCULATE COURSE PROGRESS
    // ============================================================================

    const totalLessons = sortedLessons.length;
    const completedLessons = enrollment.watchedSegments.filter(
      ws => ws.legitimateCompletion
    ).length;

    const courseProgress = totalLessons > 0 
      ? Math.round((completedLessons / totalLessons) * 100)
      : 0;

    enrollment.progress = courseProgress;

    // Check if course is completed
    const courseCompleted = completedLessons === totalLessons && totalLessons > 0;
    enrollment.completed = courseCompleted;

    if (courseCompleted && !enrollment.completedAt) {
      enrollment.completedAt = new Date();
      enrollment.quizEligible = true; // Student can now take quiz
      log.info(`🎉 COURSE COMPLETED: ${enrollment.course.title}`);
    }

    // ============================================================================
    // SAVE ENROLLMENT
    // ============================================================================

    await enrollment.save();

    log.debug('✅ Progress saved successfully');
    log.debug('=== END ===\n');

    // ============================================================================
    // RESPONSE
    // ============================================================================

    res.status(200).json({
      success: true,
      message: skipDetected 
        ? "Progress tracked with skip warning" 
        : "Progress updated successfully",
      data: {
        // Lesson-specific data
        lessonCompleted: watchedSegment.isCompleted,
        lessonProgress: completionPercentage,
        legitimateCompletion: legitimateCompletion,
        totalWatchedTime: totalUniqueWatchTime,
        
        // Skip detection info
        skipDetected,
        skipInfo,
        skipCount: watchedSegment.skipCount,
        
        // Course-wide data
        courseProgress,
        courseCompleted,
        completedLessons,
        totalLessons,
        
        // Quiz eligibility
        quizEligible: enrollment.quizEligible,
        
        // Next lesson info
        nextLessonUnlocked: currentLessonIndex < sortedLessons.length - 1 && legitimateCompletion,
        currentAccessibleLessonIndex: enrollment.currentAccessibleLessonIndex
      }
    });

  } catch (error) {
    log.error('Error tracking progress:', error);
    res.status(500).json({ 
      success: false, 
      error: "Failed to track video progress", 
      details: DEBUG ? error.message : undefined 
    });
  }
};

// ============================================================================
// PROGRESS RETRIEVAL
// ============================================================================

/**
 * Get detailed progress for a specific course
 */
const getCourseProgress = async (req, res) => {
  try {
    const { courseId } = req.params;
    const studentId = req.user.id;

    const enrollment = await Enrollment.findOne({ 
      student: studentId, 
      course: courseId 
    }).populate({
      path: 'course',
      populate: [
        { path: 'instructor', select: 'name email profilePicture' },
        { path: 'lessons', select: 'title duration order videoUrl content' }
      ]
    }).populate('certificate');

    if (!enrollment) {
      return res.status(404).json({ 
        success: false, 
        error: "You are not enrolled in this course" 
      });
    }

    const sortedLessons = enrollment.course.lessons.sort((a, b) => a.order - b.order);

    const lessonsWithProgress = sortedLessons.map((lesson, index) => {
      const watchedSegment = enrollment.watchedSegments.find(
        ws => ws.lesson.toString() === lesson._id.toString()
      );

      // Determine if lesson is accessible
      let isAccessible = false;
      if (index === 0) {
        isAccessible = true; // First lesson always accessible
      } else if (watchedSegment) {
        isAccessible = watchedSegment.isAccessible || false;
      } else {
        // Check if previous lesson is completed
        const prevLesson = sortedLessons[index - 1];
        const prevWatchedSegment = enrollment.watchedSegments.find(
          ws => ws.lesson.toString() === prevLesson._id.toString()
        );
        isAccessible = prevWatchedSegment ? prevWatchedSegment.legitimateCompletion : false;
      }

      return {
        _id: lesson._id,
        title: lesson.title,
        order: lesson.order,
        duration: lesson.duration,
        videoUrl: lesson.videoUrl,
        completed: watchedSegment ? watchedSegment.legitimateCompletion : false,
        progress: watchedSegment ? watchedSegment.completionPercentage : 0,
        lastValidPosition: watchedSegment ? watchedSegment.lastValidPosition : 0,
        totalWatched: watchedSegment ? watchedSegment.totalWatchedDuration : 0,
        segmentsCount: watchedSegment ? watchedSegment.segments?.length : 0,
        isAccessible,
        skipCount: watchedSegment ? watchedSegment.skipCount : 0
      };
    });

    res.status(200).json({
      success: true,
      enrollment: { 
        ...enrollment.toObject(), 
        lessonsWithProgress 
      }
    });

  } catch (error) {
    log.error('Error fetching course progress:', error);
    res.status(500).json({ 
      success: false, 
      error: "Failed to fetch course progress", 
      details: DEBUG ? error.message : undefined 
    });
  }
};

/**
 * Get progress for a specific lesson
 */
const getLessonProgress = async (req, res) => {
  try {
    const { courseId, lessonId } = req.params;
    const studentId = req.user.id;

    const enrollment = await Enrollment.findOne({ 
      student: studentId, 
      course: courseId 
    }).populate('course');

    if (!enrollment) {
      return res.status(404).json({ 
        success: false, 
        error: "Not enrolled in this course" 
      });
    }

    const lesson = await Lesson.findById(lessonId);
    if (!lesson) {
      return res.status(404).json({ 
        success: false, 
        error: "Lesson not found" 
      });
    }

    // Check if lesson is accessible
    const sortedLessons = enrollment.course.lessons.sort((a, b) => a.order - b.order);
    const lessonIndex = sortedLessons.findIndex(
      l => l._id.toString() === lessonId
    );

    let isAccessible = false;
    if (lessonIndex === 0) {
      isAccessible = true;
    } else if (lessonIndex > 0) {
      const prevLesson = sortedLessons[lessonIndex - 1];
      const prevWatchedSegment = enrollment.watchedSegments.find(
        ws => ws.lesson.toString() === prevLesson._id.toString()
      );
      isAccessible = prevWatchedSegment ? prevWatchedSegment.legitimateCompletion : false;
    }

    const watchedSegment = enrollment.watchedSegments.find(
      ws => ws.lesson.toString() === lessonId
    );

    res.status(200).json({
      success: true,
      data: {
        lessonId,
        title: lesson.title,
        order: lesson.order,
        duration: lesson.duration,
        progress: watchedSegment ? watchedSegment.completionPercentage : 0,
        isCompleted: watchedSegment ? watchedSegment.legitimateCompletion : false,
        lastValidPosition: watchedSegment ? watchedSegment.lastValidPosition : 0,
        totalWatched: watchedSegment ? watchedSegment.totalWatchedDuration : 0,
        segments: watchedSegment ? watchedSegment.segments : [],
        isAccessible,
        skipCount: watchedSegment ? watchedSegment.skipCount : 0
      }
    });

  } catch (error) {
    log.error('Error getting lesson progress:', error);
    res.status(500).json({ 
      success: false, 
      error: "Failed to get lesson progress", 
      details: DEBUG ? error.message : undefined 
    });
  }
};

/**
 * Check if student is enrolled in course
 */
const checkEnrollment = async (req, res) => {
  try {
    const { courseId } = req.params;
    const studentId = req.user.id;

    const enrollment = await Enrollment.findOne({ 
      student: studentId, 
      course: courseId 
    });

    res.status(200).json({ 
      success: true, 
      isEnrolled: !!enrollment, 
      enrollment: enrollment || null 
    });

  } catch (error) {
    log.error('Error checking enrollment:', error);
    res.status(500).json({ 
      success: false, 
      error: "Failed to check enrollment", 
      details: DEBUG ? error.message : undefined 
    });
  }
};

// ============================================================================
// STATISTICS AND ANALYTICS
// ============================================================================

/**
 * Get learning streak (consecutive days)
 */
const getLearningStreak = async (req, res) => {
  try {
    const studentId = req.user.id;

    const enrollments = await Enrollment.find({ student: studentId })
      .sort({ lastAccessed: -1 })
      .select('lastAccessed');

    if (enrollments.length === 0) {
      return res.status(200).json({ 
        success: true, 
        streak: 0, 
        lastActivity: null 
      });
    }

    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const uniqueDates = new Set();
    enrollments.forEach(e => {
      const accessDate = new Date(e.lastAccessed);
      accessDate.setHours(0, 0, 0, 0);
      uniqueDates.add(accessDate.getTime());
    });

    const sortedDates = Array.from(uniqueDates).sort((a, b) => b - a);

    for (let i = 0; i < sortedDates.length; i++) {
      const expectedDate = new Date(today);
      expectedDate.setDate(expectedDate.getDate() - i);
      
      if (sortedDates[i] === expectedDate.getTime()) {
        streak++;
      } else {
        break;
      }
    }

    res.status(200).json({ 
      success: true, 
      streak, 
      lastActivity: enrollments[0].lastAccessed 
    });

  } catch (error) {
    log.error('Error calculating streak:', error);
    res.status(500).json({ 
      success: false, 
      error: "Failed to calculate learning streak", 
      details: DEBUG ? error.message : undefined 
    });
  }
};

/**
 * Get detailed statistics for student
 */
const getDetailedStats = async (req, res) => {
  try {
    const studentId = req.user.id;

    const enrollments = await Enrollment.find({ student: studentId })
      .populate('course', 'title category lessons')
      .populate('watchedSegments.lesson', 'duration');

    const totalCourses = enrollments.length;
    const completedCourses = enrollments.filter(e => e.completed).length;
    const inProgressCourses = enrollments.filter(e => !e.completed && e.progress > 0).length;
    const notStartedCourses = enrollments.filter(e => e.progress === 0).length;

    const totalLessons = enrollments.reduce(
      (sum, e) => sum + (e.course?.lessons?.length || 0), 
      0
    );
    
    const completedLessons = enrollments.reduce((sum, e) =>
      sum + e.watchedSegments.filter(ws => ws.legitimateCompletion).length, 
      0
    );

    const totalWatchTime = enrollments.reduce((sum, e) => sum + e.totalWatchTime, 0);
    const totalWatchHours = Math.floor(totalWatchTime / 3600);
    const totalWatchMinutes = Math.round((totalWatchTime % 3600) / 60);

    // Quiz stats
    const quizEligibleCount = enrollments.filter(e => e.quizEligible).length;
    const quizPassedCount = enrollments.filter(e => e.quizPassed).length;
    const certificatesEarned = enrollments.filter(e => e.certificateIssued).length;

    res.status(200).json({
      success: true,
      stats: {
        courses: { 
          total: totalCourses, 
          completed: completedCourses, 
          inProgress: inProgressCourses, 
          notStarted: notStartedCourses 
        },
        lessons: {
          total: totalLessons,
          completed: completedLessons,
          completionRate: totalLessons > 0 
            ? Math.round((completedLessons / totalLessons) * 100) 
            : 0
        },
        watchTime: {
          total: totalWatchTime,
          hours: totalWatchHours,
          minutes: totalWatchMinutes,
          formatted: totalWatchHours > 0 
            ? `${totalWatchHours}h ${totalWatchMinutes}m` 
            : `${totalWatchMinutes}m`
        },
        quiz: {
          eligible: quizEligibleCount,
          passed: quizPassedCount,
          passRate: quizEligibleCount > 0
            ? Math.round((quizPassedCount / quizEligibleCount) * 100)
            : 0
        },
        certificates: {
          earned: certificatesEarned
        }
      }
    });

  } catch (error) {
    log.error('Error fetching detailed stats:', error);
    res.status(500).json({ 
      success: false, 
      error: "Failed to fetch statistics", 
      details: DEBUG ? error.message : undefined 
    });
  }
};

// ============================================================================
// EXPORTS
// ============================================================================

module.exports = {
  enrollInCourse,
  getStudentEnrollments,
  trackVideoProgress,
  getCourseProgress,
  getLessonProgress,
  checkEnrollment,
  getLearningStreak,
  getDetailedStats
};
