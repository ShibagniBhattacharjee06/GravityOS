import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';

const router: Router = Router();

// Public Authentication Endpoints
router.post('/register', AuthController.register);
router.post('/login', AuthController.login);
router.post('/google', AuthController.googleAuth);
router.post('/refresh', AuthController.refresh);

// Protected Authentication Endpoints
router.get('/me', authenticateToken, AuthController.me);

export const authRoutes: Router = router;
