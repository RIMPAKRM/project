import express from 'express';
import { register, login, refreshToken, logoutAll, getSessions, logoutSession } from '../controllers/authController.js';
import { createGame, getGames, redactGame, deleteGame } from '../controllers/gameController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { upload } from '../services/avatarService.js'
import { uploadAvatar } from '../controllers/avatarController.js'
import { forgotPassword, resetPassword } from '../controllers/resetPasswordController.js';
import { getNotifications } from '../controllers/notificationController.js';
import { getUserProfile } from '../controllers/userController.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/refresh', refreshToken);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.get('/notifications', authMiddleware, getNotifications);
router.get('/users/:id', authMiddleware, getUserProfile);
router.post('/games', authMiddleware, createGame);
router.get('/games', authMiddleware, getGames);
router.patch('/games/:id', authMiddleware, redactGame);
router.delete('/games/:id', authMiddleware, deleteGame);
router.get('/sessions', authMiddleware, getSessions);
router.delete('/sessions/:id', authMiddleware, logoutSession);
router.post('/logout-all', authMiddleware, logoutAll);
router.post('/avatar', authMiddleware, upload.single('avatar'), uploadAvatar)

export default router;