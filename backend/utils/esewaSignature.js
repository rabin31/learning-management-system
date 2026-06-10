// utils/esewaSignature.js
const crypto = require('crypto');

/**
 * Generate HMAC-SHA256 signature for eSewa payment
 * @param {string} secretKey - Your eSewa secret key
 * @param {string} message - The message to sign (format: "total_amount=X,transaction_uuid=Y,product_code=Z")
 * @returns {string} Base64 encoded signature
 */
function generateEsewaSignature(secretKey, message) {
    const hmac = crypto.createHmac('sha256', secretKey);
    hmac.update(message);
    return hmac.digest('base64');
}

/**
 * Verify eSewa signature
 * @param {string} secretKey - Your eSewa secret key
 * @param {string} message - The original message
 * @param {string} signature - The signature to verify
 * @returns {boolean} Whether signature is valid
 */
function verifyEsewaSignature(secretKey, message, signature) {
    const expectedSignature = generateEsewaSignature(secretKey, message);
    return expectedSignature === signature;
}

module.exports = {
    generateEsewaSignature,
    verifyEsewaSignature
};