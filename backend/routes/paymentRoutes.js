// routes/paymentRoutes.js
const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/authMiddleware');
const {
    verifyPaymentAndEnroll,
    getPaymentHistory,
    initiateRefund
} = require('../controllers/paymentController');

// Payment verification and enrollment
router.post('/payment/verify', authMiddleware, verifyPaymentAndEnroll);

// Get payment history
router.get('/payment/history', authMiddleware, getPaymentHistory);

// Initiate refund
router.post('/payment/refund', authMiddleware, initiateRefund);

module.exports = router;