import express from 'express';
import {handleSignup, handleLogin, verifyOTP, handleLogout} from '../controllers/auth.controller.js';   
import {loginLimiter, signupLimiter, otpLimiter} from '../middlewares/rateLimiter.js';
const router = express.Router();

router.post('/api/signup', signupLimiter, handleSignup);
router.post('/api/verify-otp', otpLimiter, verifyOTP);
router.post('/api/login', loginLimiter, handleLogin);
router.post('/api/logout', handleLogout);

export default router;
