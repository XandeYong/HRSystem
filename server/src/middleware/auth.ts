import { Request, Response, NextFunction } from 'express';

export interface AuthRequest extends Request {
  session: {
    userId?: number;
    accountId?: number;
    email?: string;
    role?: 'admin' | 'employee';
  };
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

