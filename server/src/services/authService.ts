import prisma from '../config/database';
import { hashPassword, comparePassword } from '../utils/password';
import { AppError } from '../middleware/errorHandler';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResult {
  accountId: number;
  email: string;
  role: 'admin' | 'employee';
  employeeId?: string | null;
}

export async function authenticateUser(
  credentials: LoginCredentials,
  role: 'admin' | 'employee'
): Promise<AuthResult> {
  const { email, password } = credentials;

  const account = await prisma.account.findUnique({
    where: { email },
  });

  if (!account) {
    throw new AppError('Invalid email or password', 401);
  }

  if (account.role !== role) {
    throw new AppError('Invalid role for this login', 403);
  }

  if (account.status !== 'active') {
    throw new AppError('Account is not active', 403);
  }

  const isValidPassword = await comparePassword(password, account.passwordHash);
  if (!isValidPassword) {
    throw new AppError('Invalid email or password', 401);
  }

  // Update last login
  await prisma.account.update({
    where: { id: account.id },
    data: { lastLogin: new Date() },
  });

  return {
    accountId: account.id,
    email: account.email,
    role: account.role as 'admin' | 'employee',
    employeeId: account.employeeId,
  };
}

export async function getUserById(accountId: number) {
  return prisma.account.findUnique({
    where: { id: accountId },
    select: {
      id: true,
      email: true,
      role: true,
      employeeId: true,
      status: true,
      accountDetail: true,
      employment: {
        include: {
          department: true,
        },
      },
    },
  });
}

