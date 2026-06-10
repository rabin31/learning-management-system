// controllers/revenueController.js
const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const User = require('../models/User');

/**
 * Get instructor's revenue analytics and sales data
 */
const getInstructorRevenue = async (req, res) => {
    try {
        const instructorId = req.user.id;

        // Verify user is an instructor
        if (req.user.role !== 'instructor') {
            return res.status(403).json({
                success: false,
                error: 'Only instructors can access revenue data'
            });
        }

        console.log('=== FETCHING INSTRUCTOR REVENUE ===');
        console.log('Instructor ID:', instructorId);

        // Get all courses by this instructor
        const instructorCourses = await Course.find({ instructor: instructorId })
            .select('_id title price thumbnail');

        const courseIds = instructorCourses.map(course => course._id);

        console.log('Found', courseIds.length, 'courses');

        // Get all paid enrollments for instructor's courses
        const enrollments = await Enrollment.find({
            course: { $in: courseIds },
            'paymentDetails.method': 'esewa' // Only paid enrollments
        })
            .populate('student', 'name email profilePicture')
            .populate('course', 'title price thumbnail')
            .sort({ 'paymentDetails.paidAt': -1 });

        console.log('Found', enrollments.length, 'paid enrollments');

        // Calculate total revenue
        const totalRevenue = enrollments.reduce((sum, enrollment) => {
            return sum + (enrollment.paymentDetails?.amount || 0);
        }, 0);

        // Count unique students
        const uniqueStudents = new Set(
            enrollments.map(e => e.student._id.toString())
        );

        // Calculate revenue by course
        const revenueByCoursMap = {};
        enrollments.forEach(enrollment => {
            const courseId = enrollment.course._id.toString();
            if (!revenueByCoursMap[courseId]) {
                revenueByCoursMap[courseId] = {
                    course: enrollment.course,
                    totalRevenue: 0,
                    totalSales: 0,
                    students: new Set()
                };
            }
            revenueByCoursMap[courseId].totalRevenue += enrollment.paymentDetails?.amount || 0;
            revenueByCoursMap[courseId].totalSales += 1;
            revenueByCoursMap[courseId].students.add(enrollment.student._id.toString());
        });

        // Convert to array and format
        const revenueByCourse = Object.values(revenueByCoursMap).map(item => ({
            course: item.course,
            totalRevenue: item.totalRevenue,
            totalSales: item.totalSales,
            uniqueStudents: item.students.size
        }));

        // Get monthly revenue data (last 6 months)
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const monthlyRevenue = enrollments
            .filter(e => new Date(e.paymentDetails.paidAt) >= sixMonthsAgo)
            .reduce((acc, enrollment) => {
                const date = new Date(enrollment.paymentDetails.paidAt);
                const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
                
                if (!acc[monthKey]) {
                    acc[monthKey] = {
                        month: monthKey,
                        revenue: 0,
                        sales: 0
                    };
                }
                
                acc[monthKey].revenue += enrollment.paymentDetails?.amount || 0;
                acc[monthKey].sales += 1;
                
                return acc;
            }, {});

        // Recent transactions (last 10)
        const recentTransactions = enrollments.slice(0, 10).map(enrollment => ({
            _id: enrollment._id,
            student: enrollment.student,
            course: enrollment.course,
            amount: enrollment.paymentDetails?.amount || 0,
            transactionId: enrollment.paymentDetails?.transactionId,
            paidAt: enrollment.paymentDetails?.paidAt,
            enrolledAt: enrollment.enrolledAt
        }));

        console.log('✅ Revenue data calculated successfully');

        res.status(200).json({
            success: true,
            data: {
                summary: {
                    totalRevenue: totalRevenue,
                    totalSales: enrollments.length,
                    uniqueStudents: uniqueStudents.size,
                    totalCourses: instructorCourses.length
                },
                revenueByCourse: revenueByCourse.sort((a, b) => b.totalRevenue - a.totalRevenue),
                monthlyRevenue: Object.values(monthlyRevenue).sort((a, b) => a.month.localeCompare(b.month)),
                recentTransactions: recentTransactions,
                allTransactions: enrollments.map(enrollment => ({
                    _id: enrollment._id,
                    student: enrollment.student,
                    course: enrollment.course,
                    amount: enrollment.paymentDetails?.amount || 0,
                    transactionId: enrollment.paymentDetails?.transactionId,
                    paidAt: enrollment.paymentDetails?.paidAt,
                    enrolledAt: enrollment.enrolledAt,
                    progress: enrollment.progress,
                    completed: enrollment.completed
                }))
            }
        });

    } catch (error) {
        console.error('❌ Error fetching instructor revenue:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Failed to fetch revenue data'
        });
    }
};

/**
 * Get detailed course revenue breakdown
 */
const getCourseRevenue = async (req, res) => {
    try {
        const { courseId } = req.params;
        const instructorId = req.user.id;

        // Verify course belongs to instructor
        const course = await Course.findOne({
            _id: courseId,
            instructor: instructorId
        });

        if (!course) {
            return res.status(404).json({
                success: false,
                error: 'Course not found or access denied'
            });
        }

        // Get all paid enrollments for this course
        const enrollments = await Enrollment.find({
            course: courseId,
            'paymentDetails.method': 'esewa'
        })
            .populate('student', 'name email profilePicture')
            .sort({ 'paymentDetails.paidAt': -1 });

        const totalRevenue = enrollments.reduce((sum, enrollment) => {
            return sum + (enrollment.paymentDetails?.amount || 0);
        }, 0);

        res.status(200).json({
            success: true,
            data: {
                course: course,
                totalRevenue: totalRevenue,
                totalSales: enrollments.length,
                enrollments: enrollments.map(e => ({
                    _id: e._id,
                    student: e.student,
                    amount: e.paymentDetails?.amount || 0,
                    transactionId: e.paymentDetails?.transactionId,
                    paidAt: e.paymentDetails?.paidAt,
                    progress: e.progress,
                    completed: e.completed
                }))
            }
        });

    } catch (error) {
        console.error('Error fetching course revenue:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

module.exports = {
    getInstructorRevenue,
    getCourseRevenue
};