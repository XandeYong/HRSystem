import { Router } from 'express';
import { body } from 'express-validator';
import {
  adminLogin,
  employeeLogin,
  logout,
  getCurrentUser,
  forgotPassword,
  resetPassword,
} from '../controllers/authController';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();

// Validation rules
const loginValidation = [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

const forgotPasswordValidation = [
  body('email').isEmail().withMessage('Valid email is required'),
];

const resetPasswordValidation = [
  body('email').isEmail().withMessage('Valid email is required'),
  body('resetCode').notEmpty().withMessage('Reset code is required'),
  body('newPassword').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
];

// Routes
router.post(
  '/admin/login',
  validate(loginValidation),
  adminLogin
);

router.post(
  '/employee/login',
  validate(loginValidation),
  employeeLogin
);

router.post('/logout', logout);

router.get('/me', requireAuth, getCurrentUser);

router.post(
  '/forgot-password',
  validate(forgotPasswordValidation),
  forgotPassword
);

router.post(
  '/reset-password',
  validate(resetPasswordValidation),
  resetPassword
);

export default router;

