// controllers/courseController.js - ENHANCED WITH LOCAL VIDEO UPLOAD
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');
const { promisify } = require('util');
const execPromise = promisify(exec);

const Course = require("../models/Course");
const Lesson = require("../models/Lesson");
const Enrollment = require('../models/Enrollment');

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
// VIDEO METADATA EXTRACTION
// ============================================================================

/**
 * Extract video duration using ffprobe (if available)
 * Falls back to basic file analysis if ffprobe not installed
 */
const getVideoDuration = async (videoPath) => {
  try {
    // Try using ffprobe (most accurate)
    const { stdout } = await execPromise(
      `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${videoPath}"`
    );
    
    const durationSeconds = parseFloat(stdout.trim());
    const durationMinutes = Math.ceil(durationSeconds / 60);
    
    log.debug(`✅ Video duration: ${durationMinutes} minutes (${durationSeconds}s)`);
    return durationMinutes;
    
  } catch (error) {
    log.warn('⚠️ ffprobe not available, using fallback method');
    
    // Fallback: estimate based on file size (very rough estimate)
    // This is NOT accurate but better than nothing
    // Average bitrate for typical videos is ~1-2 MB per minute
    try {
      const stats = fs.statSync(videoPath);
      const fileSizeMB = stats.size / (1024 * 1024);
      const estimatedMinutes = Math.ceil(fileSizeMB / 1.5); // Rough estimate
      
      log.warn(`⚠️ Estimated duration: ${estimatedMinutes} minutes (based on file size)`);
      return estimatedMinutes;
      
    } catch (err) {
      log.error('❌ Could not determine video duration:', err.message);
      return 10; // Default fallback
    }
  }
};

/**
 * Get video metadata (duration, resolution, codec, etc.)
 */
const getVideoMetadata = async (videoPath) => {
  try {
    const { stdout } = await execPromise(
      `ffprobe -v error -select_streams v:0 -show_entries stream=width,height,codec_name -of json "${videoPath}"`
    );
    
    const metadata = JSON.parse(stdout);
    const stream = metadata.streams?.[0] || {};
    
    return {
      width: stream.width || 0,
      height: stream.height || 0,
      codec: stream.codec_name || 'unknown',
      resolution: stream.width && stream.height 
        ? `${stream.width}x${stream.height}` 
        : 'unknown'
    };
    
  } catch (error) {
    log.warn('⚠️ Could not extract video metadata:', error.message);
    return {
      width: 0,
      height: 0,
      codec: 'unknown',
      resolution: 'unknown'
    };
  }
};

// ============================================================================
// COURSE MANAGEMENT
// ============================================================================

/**
 * Create new course (Instructor only)
 */
const createCourse = async (req, res) => {
  try {
    const { title, description, price, category } = req.body;
    const instructorId = req.user.id;

    log.info('Creating course...');
    log.debug('Course data:', { title, description, price, category });
    log.debug('Instructor ID:', instructorId);
    log.debug('File uploaded:', req.file ? req.file.filename : 'No file');

    if (!instructorId || req.user.role !== 'instructor') {
      return res.status(403).json({ 
        success: false,
        error: "Only instructors can create courses" 
      });
    }

    // Validate required fields
    if (!title || !description || price === undefined) {
      return res.status(400).json({ 
        success: false,
        error: "Title, description, and price are required" 
      });
    }

    const newCourse = new Course({
      title,
      description,
      price: parseFloat(price) || 0,
      thumbnail: req.file ? `/storage/thumbnail/${req.file.filename}` : '',
      category: category || 'General',
      instructor: instructorId,
    });

    await newCourse.save();
    log.info(`✅ Course created: ${newCourse._id} - ${title}`);

    const populatedCourse = await Course.findById(newCourse._id)
      .populate('instructor', 'name email profilePicture');

    res.status(201).json({ 
      success: true,
      message: "Course created successfully", 
      course: populatedCourse 
    });

  } catch (error) {
    log.error('Error creating course:', error);
    res.status(500).json({ 
      success: false,
      error: "Failed to create course", 
      details: DEBUG ? error.message : undefined 
    });
  }
};

/**
 * Get all courses (with filters)
 */
const getAllCourses = async (req, res) => {
  try {
    const { category, search, instructor, minPrice, maxPrice } = req.query;

    let query = {};

    if (category) {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    if (instructor) {
      query.instructor = instructor;
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      query.price = {};
      if (minPrice !== undefined) query.price.$gte = parseFloat(minPrice);
      if (maxPrice !== undefined) query.price.$lte = parseFloat(maxPrice);
    }

    const courses = await Course.find(query)
      .populate('instructor', 'name email profilePicture')
      .populate('lessons', 'title duration order')
      .sort({ createdAt: -1 });

    res.status(200).json({ 
      success: true,
      courses,
      total: courses.length
    });

  } catch (error) {
    log.error('Error fetching courses:', error);
    res.status(500).json({ 
      success: false,
      error: "Failed to fetch courses", 
      details: DEBUG ? error.message : undefined 
    });
  }
};

/**
 * Get course by ID
 */
const getCourseById = async (req, res) => {
  try {
    const { courseId } = req.params;

    const course = await Course.findById(courseId)
      .populate('instructor', 'name email profilePicture')
      .populate({
        path: 'lessons',
        options: { sort: { order: 1 } }
      });

    if (!course) {
      return res.status(404).json({ 
        success: false,
        error: "Course not found" 
      });
    }

    // If user is authenticated, check enrollment status
    let enrollmentStatus = null;
    if (req.user) {
      const enrollment = await Enrollment.findOne({
        student: req.user.id,
        course: courseId
      });
      enrollmentStatus = enrollment ? {
        enrolled: true,
        progress: enrollment.progress,
        completed: enrollment.completed,
        quizEligible: enrollment.quizEligible,
        certificateEligible: enrollment.certificateEligible
      } : { enrolled: false };
    }

    res.status(200).json({ 
      success: true,
      course,
      enrollmentStatus
    });

  } catch (error) {
    log.error('Error fetching course:', error);
    res.status(500).json({ 
      success: false,
      error: "Failed to fetch course", 
      details: DEBUG ? error.message : undefined 
    });
  }
};

/**
 * Update course (Instructor only)
 */
const updateCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const instructorId = req.user.id;
    const updates = req.body;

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
        error: "Only the course instructor can update this course" 
      });
    }

    // Update allowed fields
    const allowedUpdates = ['title', 'description', 'price', 'category'];
    allowedUpdates.forEach(field => {
      if (updates[field] !== undefined) {
        course[field] = updates[field];
      }
    });

    // Update thumbnail if new file uploaded
    if (req.file) {
      course.thumbnail = `/storage/thumbnail/${req.file.filename}`;
    }

    await course.save();

    log.info(`✅ Course updated: ${courseId}`);

    res.status(200).json({ 
      success: true,
      message: "Course updated successfully", 
      course 
    });

  } catch (error) {
    log.error('Error updating course:', error);
    res.status(500).json({ 
      success: false,
      error: "Failed to update course", 
      details: DEBUG ? error.message : undefined 
    });
  }
};

/**
 * Delete course (Instructor only)
 */
const deleteCourse = async (req, res) => {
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
        error: "Only the course instructor can delete this course" 
      });
    }

    // Check if students are enrolled
    const enrollmentCount = await Enrollment.countDocuments({ course: courseId });
    
    if (enrollmentCount > 0) {
      return res.status(400).json({ 
        success: false,
        error: `Cannot delete course with ${enrollmentCount} active enrollments` 
      });
    }

    // Delete all lessons
    await Lesson.deleteMany({ course: courseId });

    // Delete course
    await course.deleteOne();

    log.info(`✅ Course deleted: ${courseId}`);

    res.status(200).json({ 
      success: true,
      message: "Course deleted successfully" 
    });

  } catch (error) {
    log.error('Error deleting course:', error);
    res.status(500).json({ 
      success: false,
      error: "Failed to delete course", 
      details: DEBUG ? error.message : undefined 
    });
  }
};

// ============================================================================
// LESSON MANAGEMENT
// ============================================================================

/**
 * Add lesson to course with LOCAL VIDEO UPLOAD
 */
const addLesson = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { title, content, order } = req.body;
    const instructorId = req.user.id;

    log.info('Adding lesson to course:', courseId);
    log.debug('Lesson data:', { title, content, order });
    log.debug('Video file:', req.file ? req.file.filename : 'No video');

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
        error: "Only the course instructor can add lessons" 
      });
    }

    if (!title) {
      return res.status(400).json({ 
        success: false,
        error: "Lesson title is required" 
      });
    }

    // Handle video upload
    let videoUrl = '';
    let duration = 0;

    if (req.file) {
      // Local video uploaded
      videoUrl = `/storage/videos/${req.file.filename}`;
      const videoPath = req.file.path;

      log.info(`📹 Processing video: ${req.file.filename}`);
      
      // Extract video duration
      duration = await getVideoDuration(videoPath);
      
      // Optionally extract more metadata
      const metadata = await getVideoMetadata(videoPath);
      log.debug('Video metadata:', metadata);
      
    } else {
      log.warn('⚠️ No video file uploaded');
    }

    // Determine lesson order
    const lessonOrder = order !== undefined 
      ? parseInt(order) 
      : course.lessons.length;

    const lesson = new Lesson({
      course: courseId,
      title,
      content: content || '',
      videoUrl,
      order: lessonOrder,
      duration
    });

    await lesson.save();

    // Add lesson to course
    course.lessons.push(lesson._id);
    await course.save();

    log.info(`✅ Lesson added: ${lesson._id} - ${title} (${duration} min)`);

    res.status(201).json({ 
      success: true,
      message: "Lesson added successfully", 
      lesson 
    });

  } catch (error) {
    log.error('Error adding lesson:', error);
    res.status(500).json({ 
      success: false,
      error: "Failed to add lesson", 
      details: DEBUG ? error.message : undefined 
    });
  }
};

/**
 * Update lesson
 */
const updateLesson = async (req, res) => {
  try {
    const { lessonId } = req.params;
    const instructorId = req.user.id;
    const updates = req.body;

    const lesson = await Lesson.findById(lessonId).populate('course');
    
    if (!lesson) {
      return res.status(404).json({ 
        success: false,
        error: "Lesson not found" 
      });
    }

    if (lesson.course.instructor.toString() !== instructorId) {
      return res.status(403).json({ 
        success: false,
        error: "Only the course instructor can update lessons" 
      });
    }

    // Update allowed fields
    const allowedUpdates = ['title', 'content', 'order'];
    allowedUpdates.forEach(field => {
      if (updates[field] !== undefined) {
        lesson[field] = updates[field];
      }
    });

    // Update video if new file uploaded
    if (req.file) {
      lesson.videoUrl = `/storage/videos/${req.file.filename}`;
      const videoPath = req.file.path;
      
      // Re-extract duration
      lesson.duration = await getVideoDuration(videoPath);
      
      log.info(`📹 Video updated: ${req.file.filename} (${lesson.duration} min)`);
    }

    await lesson.save();

    log.info(`✅ Lesson updated: ${lessonId}`);

    res.status(200).json({ 
      success: true,
      message: "Lesson updated successfully", 
      lesson 
    });

  } catch (error) {
    log.error('Error updating lesson:', error);
    res.status(500).json({ 
      success: false,
      error: "Failed to update lesson", 
      details: DEBUG ? error.message : undefined 
    });
  }
};

/**
 * Delete lesson
 */
const deleteLesson = async (req, res) => {
  try {
    const { lessonId } = req.params;
    const instructorId = req.user.id;

    const lesson = await Lesson.findById(lessonId).populate('course');
    
    if (!lesson) {
      return res.status(404).json({ 
        success: false,
        error: "Lesson not found" 
      });
    }

    if (lesson.course.instructor.toString() !== instructorId) {
      return res.status(403).json({ 
        success: false,
        error: "Only the course instructor can delete lessons" 
      });
    }

    const courseId = lesson.course._id;

    // Remove lesson from course
    await Course.findByIdAndUpdate(courseId, {
      $pull: { lessons: lessonId }
    });

    // Delete lesson
    await lesson.deleteOne();

    log.info(`✅ Lesson deleted: ${lessonId}`);

    res.status(200).json({ 
      success: true,
      message: "Lesson deleted successfully" 
    });

  } catch (error) {
    log.error('Error deleting lesson:', error);
    res.status(500).json({ 
      success: false,
      error: "Failed to delete lesson", 
      details: DEBUG ? error.message : undefined 
    });
  }
};

/**
 * Get instructor's courses
 */
const getInstructorCourses = async (req, res) => {
  try {
    const instructorId = req.user.id;

    const courses = await Course.find({ instructor: instructorId })
      .populate('lessons', 'title duration order')
      .sort({ createdAt: -1 });

    // Add enrollment stats for each course
    const coursesWithStats = await Promise.all(
      courses.map(async (course) => {
        const enrollmentCount = await Enrollment.countDocuments({ 
          course: course._id 
        });
        const completedCount = await Enrollment.countDocuments({ 
          course: course._id,
          completed: true
        });

        return {
          ...course.toObject(),
          stats: {
            enrollments: enrollmentCount,
            completions: completedCount,
            completionRate: enrollmentCount > 0 
              ? Math.round((completedCount / enrollmentCount) * 100)
              : 0
          }
        };
      })
    );

    res.status(200).json({ 
      success: true,
      courses: coursesWithStats,
      total: courses.length
    });

  } catch (error) {
    log.error('Error fetching instructor courses:', error);
    res.status(500).json({ 
      success: false,
      error: "Failed to fetch courses", 
      details: DEBUG ? error.message : undefined 
    });
  }
};

// ============================================================================
// EXPORTS
// ============================================================================

module.exports = {
  createCourse,
  getAllCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
  addLesson,
  updateLesson,
  deleteLesson,
  getInstructorCourses,
  
  // Helper functions (exported for testing)
  getVideoDuration,
  getVideoMetadata
};
