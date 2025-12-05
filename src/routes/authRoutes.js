// routes/authRoutes.js
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const verificationController = require('../controllers/verificationController');

router.post('/register', authController.register);
router.get('/verify/:token', authController.verify);
router.post('/login', authController.login);
router.post('/send-verification', verificationController.sendVerification);
router.post('/verify-email', verificationController.verifyEmail);

module.exports = router;