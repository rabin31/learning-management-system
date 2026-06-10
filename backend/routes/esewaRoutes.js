// routes/esewaRoutes.js - FIXED VERSION
const express = require('express');
const crypto = require('crypto');
const router = express.Router();

/**
 * Generate HMAC-SHA256 signature for eSewa
 */
function generateEsewaSignature(secretKey, message) {
  const hmac = crypto.createHmac('sha256', secretKey);
  hmac.update(message);
  return hmac.digest('base64');
}

/**
 * Initiate eSewa payment
 * POST /api/esewa/initiate
 */
router.post('/esewa/initiate', async (req, res) => {
  try {
    const { courseId, amount, courseName } = req.body;

    console.log('=== ESEWA PAYMENT INITIATION ===');
    console.log('Course ID:', courseId);
    console.log('Amount:', amount);
    console.log('Course Name:', courseName);

    // Validate inputs
    if (!courseId || !amount) {
      return res.status(400).json({ 
        success: false,
        error: 'Missing required fields: courseId and amount are required' 
      });
    }

    // eSewa configuration from environment variables
    const merchantCode = process.env.ESEWA_MERCHANT_CODE || 'EPAYTEST';
    const secretKey = process.env.ESEWA_SECRET_KEY || '8gBm/:&EnhH.1/q';
    const baseUrl = process.env.BASE_URL || 'http://localhost:3001';
    
    // Generate unique transaction UUID
    const transactionUuid = `COURSE-${courseId}-${Date.now()}`;
    
    // Convert amount to string with 2 decimal places
    const totalAmount = parseFloat(amount).toFixed(2);
    
    console.log('Transaction UUID:', transactionUuid);
    console.log('Total Amount:', totalAmount);
    console.log('Merchant Code:', merchantCode);
    
    // ✅ FIXED: Construct success/failure URLs without query parameters
    // eSewa will append ?data=... to these URLs
    const successUrl = `${baseUrl}/user/payment/success/${courseId}`;
    const failureUrl = `${baseUrl}/user/payment/failure/${courseId}`;
    
    console.log('Success URL:', successUrl);
    console.log('Failure URL:', failureUrl);
    
    // Prepare eSewa payment payload
    const esewaPayload = {
      amount: totalAmount,
      tax_amount: "0",
      total_amount: totalAmount,
      transaction_uuid: transactionUuid,
      product_code: merchantCode,
      product_service_charge: "0",
      product_delivery_charge: "0",
      success_url: successUrl,
      failure_url: failureUrl,
      signed_field_names: "total_amount,transaction_uuid,product_code"
    };

    // Generate signature
    const signatureMessage = `total_amount=${esewaPayload.total_amount},transaction_uuid=${esewaPayload.transaction_uuid},product_code=${esewaPayload.product_code}`;
    
    console.log('Signature Message:', signatureMessage);
    
    const signature = generateEsewaSignature(secretKey, signatureMessage);
    
    console.log('Generated Signature:', signature);
    console.log('✅ Payment initiation successful');

    // Return payment data with signature
    res.json({
      success: true,
      paymentData: {
        ...esewaPayload,
        signature
      },
      formAction: 'https://rc-epay.esewa.com.np/api/epay/main/v2/form'
      // For production, use: 'https://epay.esewa.com.np/api/epay/main/v2/form'
    });

  } catch (error) {
    console.error('❌ eSewa initiation error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to initiate payment',
      details: error.message 
    });
  }
});

module.exports = router;