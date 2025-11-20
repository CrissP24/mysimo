import { Router } from 'express';
import { register, login, requestPasswordReset, verifyResetCode, resetPassword } from '../controllers/authController.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/password-reset/request', requestPasswordReset);
router.post('/password-reset/verify', verifyResetCode);
router.post('/password-reset/reset', resetPassword);

export default router;






