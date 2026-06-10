const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/authMiddleware');
const User = require('../models/User');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Lesson = require('../models/Lesson');

// Middleware to check admin role
const adminOnly = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ success: false, error: 'Admin access required' });
  }
  next();
};

// GET /api/admin/stats - Dashboard stats
router.get('/admin/stats', authMiddleware, adminOnly, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalInstructors = await User.countDocuments({ role: 'instructor' });
    const totalAdmins = await User.countDocuments({ role: 'admin' });
    const totalCourses = await Course.countDocuments();
    const totalEnrollments = await Enrollment.countDocuments();
    const totalLessons = await Lesson.countDocuments();

    // Total revenue from paid enrollments
    const revenueAgg = await Enrollment.aggregate([
      { $match: { 'paymentDetails.method': 'esewa' } },
      { $group: { _id: null, total: { $sum: '$paymentDetails.amount' } } }
    ]);
    const totalRevenue = revenueAgg[0]?.total || 0;

    // Recent 5 enrollments
    const recentEnrollments = await Enrollment.find()
      .populate('student', 'name email')
      .populate('course', 'title price')
      .sort({ createdAt: -1 })
      .limit(5);

    // Recent 5 users
    const recentUsers = await User.find()
      .select('-password')
      .sort({ _id: -1 })
      .limit(5);

    res.json({
      success: true,
      data: {
        users: { total: totalUsers, students: totalStudents, instructors: totalInstructors, admins: totalAdmins },
        courses: { total: totalCourses, lessons: totalLessons },
        enrollments: { total: totalEnrollments },
        revenue: { total: totalRevenue },
        recentEnrollments,
        recentUsers
      }
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/admin/users - All users
router.get('/admin/users', authMiddleware, adminOnly, async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ _id: -1 });
    res.json({ success: true, data: users });
  } catch (error) {
    console.error('Admin users error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT /api/admin/users/:id/role - Update user role
router.put('/admin/users/:id/role', authMiddleware, adminOnly, async (req, res) => {
  try {
    const { role } = req.body;
    if (!['student', 'instructor', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, error: 'Invalid role' });
    }
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password');
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });
    res.json({ success: true, data: user });
  } catch (error) {
    console.error('Update user role error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT /api/admin/users/:id - Update user
router.put('/admin/users/:id', authMiddleware, adminOnly, async (req, res) => {
  try {
    const { name, email, role } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, { name, email, role }, { new: true }).select('-password');
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });
    res.json({ success: true, data: user });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// DELETE /api/admin/users/:id - Delete user
router.delete('/admin/users/:id', authMiddleware, adminOnly, async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });
    // Also delete their enrollments
    await Enrollment.deleteMany({ student: req.params.id });
    res.json({ success: true, message: 'User deleted' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/admin/courses - All courses with lessons
router.get('/admin/courses', authMiddleware, adminOnly, async (req, res) => {
  try {
    const courses = await Course.find()
      .populate('instructor', 'name email')
      .populate('lessons')
      .sort({ createdAt: -1 });

    // Add enrollment count to each course
    const coursesWithStats = await Promise.all(courses.map(async (course) => {
      const enrollmentCount = await Enrollment.countDocuments({ course: course._id });
      const revenue = await Enrollment.aggregate([
        { $match: { course: course._id, 'paymentDetails.method': 'esewa' } },
        { $group: { _id: null, total: { $sum: '$paymentDetails.amount' } } }
      ]);
      return {
        ...course.toObject(),
        enrollmentCount,
        revenue: revenue[0]?.total || 0
      };
    }));

    res.json({ success: true, data: coursesWithStats });
  } catch (error) {
    console.error('Admin courses error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// DELETE /api/admin/courses/:id - Delete course
router.delete('/admin/courses/:id', authMiddleware, adminOnly, async (req, res) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) return res.status(404).json({ success: false, error: 'Course not found' });
    // Delete lessons and enrollments
    await Lesson.deleteMany({ _id: { $in: course.lessons } });
    await Enrollment.deleteMany({ course: req.params.id });
    res.json({ success: true, message: 'Course and related data deleted' });
  } catch (error) {
    console.error('Delete course error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// DELETE /api/admin/courses/:courseId/lessons/:lessonId - Delete lesson
router.delete('/admin/courses/:courseId/lessons/:lessonId', authMiddleware, adminOnly, async (req, res) => {
  try {
    await Lesson.findByIdAndDelete(req.params.lessonId);
    await Course.findByIdAndUpdate(req.params.courseId, { $pull: { lessons: req.params.lessonId } });
    res.json({ success: true, message: 'Lesson deleted' });
  } catch (error) {
    console.error('Delete lesson error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/admin/progress - All student progress (FIXED VERSION)
router.get('/admin/progress', authMiddleware, adminOnly, async (req, res) => {
  try {
    console.log('Fetching enrollments for admin progress...');
    
    // Fetch enrollments with populated fields
    const enrollments = await Enrollment.find()
      .populate('student', 'name email profilePicture')
      .populate({ 
        path: 'course', 
        select: 'title thumbnail lessons',
        populate: { 
          path: 'lessons', 
          select: 'title duration' 
        } 
      })
      .sort({ lastAccessed: -1 })
      .lean(); // Use lean() for better performance

    console.log(`Found ${enrollments.length} enrollments`);

    // Filter out enrollments with missing student or course (orphaned data)
    const validEnrollments = enrollments.filter(e => {
      if (!e.student) {
        console.warn(`Enrollment ${e._id} has no student, skipping`);
        return false;
      }
      if (!e.course) {
        console.warn(`Enrollment ${e._id} has no course, skipping`);
        return false;
      }
      return true;
    });

    console.log(`Returning ${validEnrollments.length} valid enrollments`);

    // Ensure all required fields have default values
    const sanitizedEnrollments = validEnrollments.map(e => ({
      _id: e._id,
      student: {
        _id: e.student._id,
        name: e.student.name || 'Unknown',
        email: e.student.email || '',
        profilePicture: e.student.profilePicture || null
      },
      course: {
        _id: e.course._id,
        title: e.course.title || 'Untitled Course',
        thumbnail: e.course.thumbnail || null,
        lessons: Array.isArray(e.course.lessons) ? e.course.lessons : []
      },
      progress: e.progress || 0,
      completed: e.completed || false,
      completedAt: e.completedAt || null,
      lastAccessed: e.lastAccessed || null,
      totalWatchTime: e.totalWatchTime || 0,
      enrolledAt: e.enrolledAt || e.createdAt || new Date(),
      paymentDetails: e.paymentDetails || null
    }));

    res.json({ success: true, data: sanitizedEnrollments });
  } catch (error) {
    console.error('Admin progress error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// GET /api/admin/earnings - All teachers earnings
router.get('/admin/earnings', authMiddleware, adminOnly, async (req, res) => {
  try {
    const instructors = await User.find({ role: 'instructor' }).select('-password');

    const earningsData = await Promise.all(instructors.map(async (instructor) => {
      const courses = await Course.find({ instructor: instructor._id }).select('_id title price thumbnail');
      const courseIds = courses.map(c => c._id);

      const enrollments = await Enrollment.find({
        course: { $in: courseIds },
        'paymentDetails.method': 'esewa'
      }).populate('course', 'title price').populate('student', 'name email').sort({ 'paymentDetails.paidAt': -1 });

      const totalRevenue = enrollments.reduce((sum, e) => sum + (e.paymentDetails?.amount || 0), 0);
      const totalEnrollments = await Enrollment.countDocuments({ course: { $in: courseIds } });

      // Monthly breakdown
      const monthlyMap = {};
      enrollments.forEach(e => {
        if (e.paymentDetails?.paidAt) {
          const d = new Date(e.paymentDetails.paidAt);
          const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
          if (!monthlyMap[key]) monthlyMap[key] = { month: key, revenue: 0, sales: 0 };
          monthlyMap[key].revenue += e.paymentDetails.amount || 0;
          monthlyMap[key].sales += 1;
        }
      });

      return {
        instructor,
        courses,
        totalRevenue,
        totalSales: enrollments.length,
        totalEnrollments,
        recentTransactions: enrollments.slice(0, 5),
        monthlyRevenue: Object.values(monthlyMap).sort((a, b) => a.month.localeCompare(b.month))
      };
    }));

    // Platform totals
    const platformRevenue = earningsData.reduce((sum, d) => sum + d.totalRevenue, 0);
    const platformSales = earningsData.reduce((sum, d) => sum + d.totalSales, 0);

    res.json({
      success: true,
      data: {
        instructors: earningsData,
        platform: { totalRevenue: platformRevenue, totalSales: platformSales }
      }
    });
  } catch (error) {
    console.error('Admin earnings error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;