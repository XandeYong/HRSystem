import { Request, Response, NextFunction } from 'express';
import { authenticateUser, getUserById } from '../services/authService';
import { AppError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';
import prisma from '../config/database';
import { hashPassword } from '../utils/password';

export async function adminLogin(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw new AppError('Email and password are required', 400);
    }

    const authResult = await authenticateUser({ email, password }, 'admin');

    // Set session
    (req.session as any).accountId = authResult.accountId;
    (req.session as any).email = authResult.email;
    (req.session as any).role = authResult.role;

    res.json({
      message: 'Login successful',
      user: {
        accountId: authResult.accountId,
        email: authResult.email,
        role: authResult.role,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function employeeLogin(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw new AppError('Email and password are required', 400);
    }

    const authResult = await authenticateUser({ email, password }, 'employee');

    // Set session
    (req.session as any).accountId = authResult.accountId;
    (req.session as any).email = authResult.email;
    (req.session as any).role = authResult.role;

    res.json({
      message: 'Login successful',
      user: {
        accountId: authResult.accountId,
        email: authResult.email,
        role: authResult.role,
        employeeId: authResult.employeeId,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function logout(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    req.session.destroy((err) => {
      if (err) {
        console.error('Session destroy error:', err);
        return res.status(500).json({ error: 'Failed to logout' });
      }
      res.clearCookie('ihub.agency.sid', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
      });
      res.json({ message: 'Logout successful' });
    });
  } catch (error) {
    next(error);
  }
}

export async function getCurrentUser(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.session.accountId) {
      throw new AppError('Not authenticated', 401);
    }

    const user = await getUserById(req.session.accountId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    res.json({ user });
  } catch (error) {
    next(error);
  }
}

export async function forgotPassword(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { email } = req.body;

    if (!email) {
      throw new AppError('Email is required', 400);
    }

    // Check if account exists
    const account = await prisma.account.findUnique({
      where: { email },
    });

    // For security, always return success message even if email doesn't exist
    // This prevents email enumeration attacks
    if (!account) {
      // Still return success to prevent email enumeration
      res.json({
        message: 'If an account with that email exists, a password reset code has been sent.',
      });
      return;
    }

    // Generate a 6-digit reset code
    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Set expiry time to 15 minutes from now
    const resetCodeExpiry = new Date();
    resetCodeExpiry.setMinutes(resetCodeExpiry.getMinutes() + 15);
    
    // Store reset code in database with expiration
    await prisma.account.update({
      where: { id: account.id },
      data: {
        resetCode,
        resetCodeExpiry,
      },
    });
    
    console.log(`Password reset code for ${email}: ${resetCode}`); // For development only
    
    // TODO: In production, send email with reset code:
    // await sendPasswordResetEmail(email, resetCode);

    res.json({
      message: 'If an account with that email exists, a password reset code has been sent.',
      // For development: include reset code in response (remove in production)
      ...(process.env.NODE_ENV !== 'production' && { resetCode }),
    });
  } catch (error) {
    next(error);
  }
}

export async function resetPassword(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { email, resetCode, newPassword } = req.body;

    if (!email || !resetCode || !newPassword) {
      throw new AppError('Email, reset code, and new password are required', 400);
    }

    if (newPassword.length < 6) {
      throw new AppError('Password must be at least 6 characters long', 400);
    }

    // Find account by email
    const account = await prisma.account.findUnique({
      where: { email },
    });

    if (!account) {
      throw new AppError('Invalid email or reset code', 400);
    }

    // Check if reset code matches and is not expired
    if (!account.resetCode || account.resetCode !== resetCode) {
      throw new AppError('Invalid reset code', 400);
    }

    if (!account.resetCodeExpiry || account.resetCodeExpiry < new Date()) {
      throw new AppError('Reset code has expired. Please request a new one.', 400);
    }

    // Hash new password
    const passwordHash = await hashPassword(newPassword);

    // Update password and clear reset code
    await prisma.account.update({
      where: { id: account.id },
      data: {
        passwordHash,
        resetCode: null,
        resetCodeExpiry: null,
      },
    });

    res.json({
      message: 'Password has been reset successfully. You can now login with your new password.',
    });
  } catch (error) {
    next(error);
  }
}

