// controllers/paymentController.js - UPDATED WITH ESEWA
const axios = require('axios');
const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const User = require('../models/User');

// eSewa configuration
const ESEWA_CONFIG = {
    merchantCode: process.env.ESEWA_MERCHANT_CODE || 'EPAYTEST',
    verifyUrl: process.env.ESEWA_VERIFY_URL || 'https://rc-epay.esewa.com.np/api/epay/transaction/status/',
    // For production, use: https://epay.esewa.com.np/api/epay/transaction/status/
};

/**
 * Verify eSewa payment and enroll student in course
 */
const verifyPaymentAndEnroll = async (req, res) => {
    try {
        const { courseId, data } = req.body;
        const studentId = req.user.id;

        console.log('=== ESEWA PAYMENT VERIFICATION ===');
        console.log('Student ID:', studentId);
        console.log('Course ID:', courseId);
        console.log('Data received:', data);

        // Validate required fields
        if (!courseId || !data) {
            return res.status(400).json({
                success: false,
                error: 'Missing required payment parameters'
            });
        }

        // Decode eSewa data
        let decoded;
        try {
            decoded = JSON.parse(Buffer.from(data, 'base64').toString('utf-8'));
            console.log('Decoded eSewa data:', decoded);
        } catch (err) {
            console.error('Failed to decode eSewa data:', err);
            return res.status(400).json({
                success: false,
                error: 'Invalid eSewa payment data'
            });
        }

        // Check if payment status is COMPLETE
        if (decoded.status !== 'COMPLETE') {
            return res.status(400).json({
                success: false,
                error: 'Payment not completed'
            });
        }

        // Check if student exists and has student role
        const student = await User.findById(studentId);
        if (!student || student.role !== 'student') {
            return res.status(403).json({
                success: false,
                error: 'Only students can enroll in courses'
            });
        }

        // Check if course exists
        const course = await Course.findById(courseId)
            .populate('instructor', 'name email')
            .populate('lessons');

        if (!course) {
            return res.status(404).json({
                success: false,
                error: 'Course not found'
            });
        }

        // Prevent instructor from enrolling in their own course
        if (course.instructor._id.toString() === studentId) {
            return res.status(400).json({
                success: false,
                error: 'Instructors cannot enroll in their own courses'
            });
        }

        // Check if already enrolled
        const existingEnrollment = await Enrollment.findOne({
            course: courseId,
            student: studentId
        });

        if (existingEnrollment) {
            return res.status(400).json({
                success: false,
                error: 'You are already enrolled in this course'
            });
        }

        // Verify payment with eSewa server
        try {
            const verifyUrl = `${ESEWA_CONFIG.verifyUrl}?product_code=${encodeURIComponent(
                ESEWA_CONFIG.merchantCode
            )}&total_amount=${encodeURIComponent(
                decoded.total_amount
            )}&transaction_uuid=${encodeURIComponent(
                decoded.transaction_uuid
            )}`;

            console.log('Verifying with eSewa:', verifyUrl);

            const verifyResponse = await axios.get(verifyUrl, {
                timeout: 10000
            });

            console.log('eSewa verification response:', verifyResponse.data);

            // Check verification result
            if (verifyResponse.data.status !== 'COMPLETE' || 
                verifyResponse.data.transaction_uuid !== decoded.transaction_uuid) {
                console.error('eSewa verification failed:', verifyResponse.data);
                return res.status(400).json({
                    success: false,
                    error: 'Payment verification failed'
                });
            }

            // Verify amount matches course price
            const verifiedAmount = parseFloat(verifyResponse.data.total_amount);
            if (Math.abs(verifiedAmount - course.price) > 0.01) {
                console.error('Amount mismatch:', {
                    expected: course.price,
                    received: verifiedAmount
                });
                return res.status(400).json({
                    success: false,
                    error: 'Payment amount mismatch'
                });
            }

            // Check if transaction UUID was already used
            const existingPayment = await Enrollment.findOne({
                'paymentDetails.transactionId': decoded.transaction_uuid
            });

            if (existingPayment) {
                console.error('Transaction UUID already used:', decoded.transaction_uuid);
                return res.status(400).json({
                    success: false,
                    error: 'This payment has already been used'
                });
            }

            console.log('✅ eSewa payment verified successfully');

        } catch (verifyError) {
            console.error('eSewa verification error:', verifyError.message);
            
            // In development/testing, you might want to bypass verification
            if (process.env.NODE_ENV !== 'development') {
                return res.status(500).json({
                    success: false,
                    error: 'Payment verification service unavailable'
                });
            }
            console.log('⚠️ Development mode: Proceeding despite verification error');
        }

        // Payment verified, create enrollment
        const enrollment = new Enrollment({
            course: courseId,
            student: studentId,
            progress: 0,
            completed: false,
            lessonsCompleted: [],
            totalWatchTime: 0,
            paymentDetails: {
                method: 'esewa',
                transactionId: decoded.transaction_uuid,
                amount: parseFloat(decoded.total_amount),
                orderId: decoded.transaction_code || decoded.transaction_uuid,
                paidAt: new Date()
            }
        });

        await enrollment.save();

        const populatedEnrollment = await Enrollment.findById(enrollment._id)
            .populate('course', 'title description price thumbnail category')
            .populate('student', 'name email');

        console.log('✅ Enrollment created successfully');
        console.log('=== PAYMENT VERIFICATION COMPLETE ===');

        res.status(201).json({
            success: true,
            message: 'Payment verified and enrollment successful',
            enrollment: populatedEnrollment
        });

    } catch (error) {
        console.error('❌ Error in payment verification:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Payment processing failed'
        });
    }
};

/**
 * Get payment history for a student
 */
const getPaymentHistory = async (req, res) => {
    try {
        const studentId = req.user.id;

        const enrollments = await Enrollment.find({ 
            student: studentId,
            'paymentDetails.method': { $exists: true }
        })
            .populate('course', 'title thumbnail price')
            .sort({ 'paymentDetails.paidAt': -1 })
            .select('paymentDetails course');

        res.status(200).json({
            success: true,
            payments: enrollments
        });

    } catch (error) {
        console.error('Error fetching payment history:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * Initiate refund (placeholder - implement based on eSewa refund API)
 */
const initiateRefund = async (req, res) => {
    try {
        const { enrollmentId, reason } = req.body;
        const studentId = req.user.id;

        const enrollment = await Enrollment.findOne({
            _id: enrollmentId,
            student: studentId
        });

        if (!enrollment) {
            return res.status(404).json({
                success: false,
                error: 'Enrollment not found'
            });
        }

        if (!enrollment.paymentDetails || !enrollment.paymentDetails.transactionId) {
            return res.status(400).json({
                success: false,
                error: 'No payment found for this enrollment'
            });
        }

        // Mark as refund requested
        enrollment.paymentDetails.refundRequested = true;
        enrollment.paymentDetails.refundReason = reason;
        enrollment.paymentDetails.refundRequestedAt = new Date();
        
        await enrollment.save();

        res.status(200).json({
            success: true,
            message: 'Refund request submitted successfully',
            enrollment
        });

    } catch (error) {
        console.error('Error initiating refund:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

module.exports = {
    verifyPaymentAndEnroll,
    getPaymentHistory,
    initiateRefund
};