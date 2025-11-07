import { Account } from '@prisma/client';

declare module 'express-session' {
  interface SessionData {
    userId?: number;
    accountId?: number;
    email?: string;
    role?: 'admin' | 'employee';
    account?: Account;
  }
}

export {};

