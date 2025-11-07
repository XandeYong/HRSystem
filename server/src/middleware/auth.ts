import { Request, Response, NextFunction } from 'express';
import '../types/express'; // Import type augmentations

export interface AuthRequest extends Request {
  // Session type is augmented via express.d.ts module augmentation
  // No need to override, just use the augmented Session type
}

export function requireAuth(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void {
  if (!req.session || !req.session.accountId) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  next();
}

export function requireAdmin(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void {
  if (!req.session || !req.session.accountId) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  if (req.session.role !== 'admin') {
    res.status(403).json({ error: 'Forbidden: Admin access required' });
    return;
  }
  next();
}

export function requireEmployee(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void {
  if (!req.session || !req.session.accountId) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  if (req.session.role !== 'employee') {
    res.status(403).json({ error: 'Forbidden: Employee access required' });
    return;
  }
  next();
}

