import express from 'express';
import dotenv from 'dotenv';

import {handleUpdateProfile, handleUpdateUsername, handleVerifyUpdateEmail, handleUpdateEmail} from '../controllers/profile.controller.js'; 
import authMiddleware from '../middlewares/auth.middleware.js';

dotenv.config();
const router = express.Router();

router.post('/api/update-profilepicture', authMiddleware, handleUpdateProfile);
router.post('/api/update-username', authMiddleware, handleUpdateUsername);
router.post('/api/verify-update-email', authMiddleware, handleVerifyUpdateEmail);
router.post('/api/update-email', authMiddleware, handleUpdateEmail);

export default router;