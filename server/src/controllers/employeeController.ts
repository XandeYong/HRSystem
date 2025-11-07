import { Request, Response, NextFunction } from 'express';
import prisma from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';
import { dateTimeToTimeString, timeStringToDateTime } from '../utils/time';

// Helper function to convert GMT offset to IANA timezone identifier
function convertToIANATimezone(timezone: string): string {
  // If it's already an IANA timezone (contains '/'), return as is
  if (timezone.includes('/')) {
    return timezone;
  }
  
  // Map common GMT offsets to IANA timezones
  const offsetMap: Record<string, string> = {
    'GMT-12': 'Pacific/Baker_Island',
    'GMT-11': 'Pacific/Samoa',
    'GMT-10': 'Pacific/Honolulu',
    'GMT-9': 'America/Anchorage',
    'GMT-8': 'America/Los_Angeles',
    'GMT-7': 'America/Denver',
    'GMT-6': 'America/Chicago',
    'GMT-5': 'America/New_York',
    'GMT-4': 'America/Halifax',
    'GMT-3': 'America/Argentina/Buenos_Aires',
    'GMT-2': 'Atlantic/South_Georgia',
    'GMT-1': 'Atlantic/Azores',
    'GMT+0': 'UTC',
    'GMT+1': 'Europe/Paris',
    'GMT+2': 'Africa/Cairo',
    'GMT+3': 'Europe/Moscow',
    'GMT+4': 'Asia/Dubai',
    'GMT+5': 'Asia/Karachi',
    'GMT+5.5': 'Asia/Kolkata',
    'GMT+5:30': 'Asia/Kolkata',
    'GMT+6': 'Asia/Dhaka',
    'GMT+7': 'Asia/Bangkok',
    'GMT+8': 'Asia/Singapore',
    'GMT+9': 'Asia/Tokyo',
    'GMT+10': 'Australia/Sydney',
    'GMT+11': 'Pacific/Guadalcanal',
    'GMT+12': 'Pacific/Auckland',
  };
  
  // Try exact match first
  if (offsetMap[timezone]) {
    return offsetMap[timezone];
  }
  
  // Try to parse GMT+X format (supports both GMT+5:30 and GMT+5.5 formats)
  const gmtMatch = timezone.match(/GMT([+-])(\d+)(?:[.:](\d+))?/);
  if (gmtMatch) {
    const sign = gmtMatch[1];
    const hours = parseInt(gmtMatch[2], 10);
    const minutes = gmtMatch[3] ? parseInt(gmtMatch[3], 10) : 0;
    
    // Handle GMT+5.5 format (with dot)
    if (minutes === 5 && hours === 5 && sign === '+') {
      return offsetMap['GMT+5.5'] || offsetMap['GMT+5:30'] || 'Asia/Kolkata';
    }
    
    // Standard format GMT+X:YY
    const offsetKey = `GMT${sign}${hours}${minutes > 0 ? `:${minutes}` : ''}`;
    
    if (offsetMap[offsetKey]) {
      return offsetMap[offsetKey];
    }
    
    // Default mapping for GMT+7 (most common for Thailand)
    if (sign === '+' && hours === 7) {
      return 'Asia/Bangkok';
    }
  }
  
  // Fallback to Asia/Bangkok if we can't determine
  return 'Asia/Bangkok';
}

// Helper function to get current time in a specific timezone
function getTimeInTimezone(timezone: string): string {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  
  const parts = formatter.formatToParts(now);
  const hours = parts.find(p => p.type === 'hour')?.value || '00';
  const minutes = parts.find(p => p.type === 'minute')?.value || '00';
  const seconds = parts.find(p => p.type === 'second')?.value || '00';
  
  return `${hours}:${minutes}:${seconds}`;
}

// Dashboard
export async function getEmployeeDashboard(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const accountId = req.session.accountId!;

    const [employee, leaveBalance, pendingRequests, recentAttendance] =
      await Promise.all([
        prisma.account.findUnique({
          where: { id: accountId },
          include: {
            accountDetail: true,
            employment: {
              include: {
                department: true,
              },
            },
          },
        }),
        prisma.leaveBalance.findMany({
          where: {
            accountId,
            year: new Date().getFullYear(),
          },
          include: {
            leave: true,
          },
        }),
        prisma.leaveRequest.count({
          where: {
            accountId,
            status: 'Pending',
          },
        }),
        prisma.attendance.findMany({
          where: { accountId },
          orderBy: { date: 'desc' },
          take: 5,
        }),
      ]);

    // Convert DateTime back to time strings for response
    const employeeResponse = employee ? {
      ...employee,
      employment: employee.employment ? {
        ...employee.employment,
        department: employee.employment.department ? {
          ...employee.employment.department,
          startTime: dateTimeToTimeString(employee.employment.department.startTime),
          endTime: dateTimeToTimeString(employee.employment.department.endTime),
        } : null,
      } : null,
    } : null;

    const recentAttendanceResponse = recentAttendance.map(attendance => ({
      ...attendance,
      clockIn: dateTimeToTimeString(attendance.clockIn),
      clockOut: dateTimeToTimeString(attendance.clockOut),
    }));

    res.json({
      employee: employeeResponse,
      leaveBalance,
      pendingRequests,
      recentAttendance: recentAttendanceResponse,
    });
  } catch (error) {
    next(error);
  }
}

// Profile
export async function getProfile(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const accountId = req.session.accountId!;

    const profile = await prisma.account.findUnique({
      where: { id: accountId },
      include: {
        accountDetail: true,
        employment: {
          include: {
            department: true,
          },
        },
        emergencyContacts: true,
        salaries: {
          where: { endDate: null },
          orderBy: { effectiveDate: 'desc' },
          take: 1,
        },
        paymentInfos: {
          where: { isPrimary: true },
          take: 1,
        },
      },
    });

    if (!profile) {
      throw new AppError('Profile not found', 404);
    }

    // Convert DateTime back to time strings for response
    const profileResponse = {
      ...profile,
      employment: profile.employment ? {
        ...profile.employment,
        department: profile.employment.department ? {
          ...profile.employment.department,
          startTime: dateTimeToTimeString(profile.employment.department.startTime),
          endTime: dateTimeToTimeString(profile.employment.department.endTime),
        } : null,
      } : null,
    };

    res.json({ profile: profileResponse });
  } catch (error) {
    next(error);
  }
}

export async function updateProfile(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const accountId = req.session.accountId!;
    const {
      fullName,
      phone,
      dateOfBirth,
      nationality,
      country,
      city,
      address,
      emergencyContactName,
      emergencyContactRelation,
      emergencyContactPhone,
      paymentMethod,
      bankName,
      bankAccountNumber,
      bankAccountName,
      swiftCode,
    } = req.body;

    // Handle accountDetail update
    const accountDetailUpdate: any = {};
    if (fullName) accountDetailUpdate.fullName = fullName;
    if (phone !== undefined) accountDetailUpdate.phone = phone;
    if (dateOfBirth) accountDetailUpdate.dateOfBirth = new Date(dateOfBirth);
    if (nationality) accountDetailUpdate.nationality = nationality;
    if (country) accountDetailUpdate.country = country;
    if (city) accountDetailUpdate.city = city;
    if (address !== undefined) accountDetailUpdate.address = address;

    // Update account and accountDetail
    const profile = await prisma.account.update({
      where: { id: accountId },
      data: {
        accountDetail: accountDetailUpdate && Object.keys(accountDetailUpdate).length > 0
          ? { update: accountDetailUpdate }
          : undefined,
      },
      include: {
        accountDetail: true,
        employment: {
          include: {
            department: true,
          },
        },
        emergencyContacts: true,
        paymentInfos: {
          where: { isPrimary: true },
          take: 1,
        },
      },
    });

    // Handle emergency contact update/upsert
    const emergencyContactUpdate: any = {};
    if (emergencyContactName !== undefined) emergencyContactUpdate.name = emergencyContactName;
    if (emergencyContactRelation !== undefined) emergencyContactUpdate.relation = emergencyContactRelation;
    if (emergencyContactPhone !== undefined) emergencyContactUpdate.phone = emergencyContactPhone;

    if (Object.keys(emergencyContactUpdate).length > 0) {
      const existingContact = await prisma.emergencyContact.findFirst({
        where: { accountId, isPrimary: true },
      });

      if (existingContact) {
        await prisma.emergencyContact.update({
          where: { id: existingContact.id },
          data: emergencyContactUpdate,
        });
      } else {
        await prisma.emergencyContact.create({
          data: {
            accountId,
            ...emergencyContactUpdate,
            isPrimary: true,
          },
        });
      }
    }

    // Handle payment info update/upsert
    const paymentInfoUpdate: any = {};
    if (paymentMethod !== undefined) paymentInfoUpdate.paymentMethod = paymentMethod;
    if (bankName !== undefined) paymentInfoUpdate.bankName = bankName;
    if (bankAccountNumber !== undefined) paymentInfoUpdate.bankAccountNumber = bankAccountNumber;
    if (bankAccountName !== undefined) paymentInfoUpdate.bankAccountName = bankAccountName;
    if (swiftCode !== undefined) paymentInfoUpdate.swiftCode = swiftCode;

    if (Object.keys(paymentInfoUpdate).length > 0) {
      const existingPaymentInfo = await prisma.paymentInfo.findFirst({
        where: { accountId, isPrimary: true },
      });

      if (existingPaymentInfo) {
        await prisma.paymentInfo.update({
          where: { id: existingPaymentInfo.id },
          data: paymentInfoUpdate,
        });
      } else {
        await prisma.paymentInfo.create({
          data: {
            accountId,
            ...paymentInfoUpdate,
            isPrimary: true,
          },
        });
      }
    }

    // Fetch updated profile with all relations
    const updatedProfile = await prisma.account.findUnique({
      where: { id: accountId },
      include: {
        accountDetail: true,
        employment: {
          include: {
            department: true,
          },
        },
        emergencyContacts: true,
        salaries: {
          where: { endDate: null },
          orderBy: { effectiveDate: 'desc' },
          take: 1,
        },
        paymentInfos: {
          where: { isPrimary: true },
          take: 1,
        },
      },
    });

    // Convert DateTime back to time strings for response
    const profileResponse = updatedProfile ? {
      ...updatedProfile,
      employment: updatedProfile.employment ? {
        ...updatedProfile.employment,
        department: updatedProfile.employment.department ? {
          ...updatedProfile.employment.department,
          startTime: dateTimeToTimeString(updatedProfile.employment.department.startTime),
          endTime: dateTimeToTimeString(updatedProfile.employment.department.endTime),
        } : null,
      } : null,
    } : null;

    res.json({ profile: profileResponse });
  } catch (error) {
    next(error);
  }
}

// Leave
export async function getLeaveTypes(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const accountId = req.session.accountId!;

    const employee = await prisma.account.findUnique({
      where: { id: accountId },
      include: {
        employment: true,
      },
    });

    if (!employee || !employee.employment) {
      throw new AppError('Employee employment not found', 404);
    }

    const leaveTypes = await prisma.leave.findMany({
      where: {
        level: employee.employment.level || 'Junior',
      },
      orderBy: { type: 'asc' },
    });

    res.json({ leaveTypes });
  } catch (error) {
    next(error);
  }
}

export async function getLeaveBalance(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const accountId = req.session.accountId!;
    const { year } = req.query;

    const currentYear = year ? parseInt(year as string) : new Date().getFullYear();

    const leaveBalance = await prisma.leaveBalance.findMany({
      where: {
        accountId,
        year: currentYear,
      },
      include: {
        leave: true,
      },
    });

    res.json({ leaveBalance });
  } catch (error) {
    next(error);
  }
}

export async function submitLeaveRequest(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const accountId = req.session.accountId!;
    const { leaveId, startDate, endDate, reason } = req.body;

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (end < start) {
      throw new AppError('End date must be after start date', 400);
    }

    // Calculate total days (inclusive)
    const totalDays =
      Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;

    // Check leave policy for advance notice
    const leavePolicy = await prisma.leave.findUnique({
      where: { id: parseInt(leaveId) },
    });

    if (!leavePolicy) {
      throw new AppError('Leave policy not found', 404);
    }

    if (leavePolicy.requiresAdvanceNotice) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const daysUntilStart = Math.ceil(
        (start.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
      );

      if (daysUntilStart < leavePolicy.advanceNoticeDays) {
        throw new AppError(
          `${leavePolicy.type} must be applied at least ${leavePolicy.advanceNoticeDays} days in advance. You are applying ${daysUntilStart} day(s) before the leave starts.`,
          400
        );
      }
    }

    // Check leave balance
    const currentYear = new Date().getFullYear();
    const balance = await prisma.leaveBalance.findUnique({
      where: {
        accountId_leaveId_year: {
          accountId,
          leaveId: parseInt(leaveId),
          year: currentYear,
        },
      },
    });

    if (balance && balance.remainingDays < totalDays) {
      throw new AppError('Insufficient leave balance', 400);
    }

    const leaveRequest = await prisma.leaveRequest.create({
      data: {
        accountId,
        leaveId: parseInt(leaveId),
        startDate: start,
        endDate: end,
        totalDays,
        reason,
        status: 'Pending',
      },
      include: {
        leave: true,
      },
    });

    res.status(201).json({ leaveRequest });
  } catch (error) {
    next(error);
  }
}

// History - Leave History
export async function getLeaveHistory(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const accountId = req.session.accountId!;
    const { status, startDate, endDate } = req.query;

    const where: any = { accountId };
    if (status) where.status = status;
    if (startDate && endDate) {
      where.OR = [
        {
          startDate: {
            gte: new Date(startDate as string),
            lte: new Date(endDate as string),
          },
        },
        {
          endDate: {
            gte: new Date(startDate as string),
            lte: new Date(endDate as string),
          },
        },
      ];
    }

    const leaveHistory = await prisma.leaveRequest.findMany({
      where,
      include: {
        leave: true,
        reviewer: {
          include: {
            accountDetail: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ leaveHistory });
  } catch (error) {
    next(error);
  }
}

// History - Attendance History
export async function getAttendanceHistory(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const accountId = req.session.accountId!;
    const { status, startDate, endDate } = req.query;

    const where: any = { accountId };
    if (status && status !== 'all') where.status = status;
    if (startDate && endDate) {
      where.date = {
        gte: new Date(startDate as string),
        lte: new Date(endDate as string),
      };
    } else if (startDate) {
      where.date = {
        gte: new Date(startDate as string),
      };
    } else if (endDate) {
      where.date = {
        lte: new Date(endDate as string),
      };
    }

    const attendanceRecords = await prisma.attendance.findMany({
      where,
      orderBy: { date: 'desc' },
    });

    // Convert DateTime back to time strings for response
    const response = attendanceRecords.map(attendance => ({
      ...attendance,
      clockIn: dateTimeToTimeString(attendance.clockIn),
      clockOut: dateTimeToTimeString(attendance.clockOut),
    }));

    res.json({ attendanceHistory: response });
  } catch (error) {
    next(error);
  }
}

// Attendance - Clock In/Out
export async function clockIn(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const accountId = req.session.accountId!;

    // Get employee's department timezone
    const employee = await prisma.account.findUnique({
      where: { id: accountId },
      include: {
        employment: {
          include: {
            department: true,
          },
        },
      },
    });

    if (!employee || !employee.employment?.department) {
      throw new AppError('Employee department not found', 404);
    }

    const departmentTimezone = employee.employment.department.timezone || 'GMT+7';
    const ianaTimezone = convertToIANATimezone(departmentTimezone);
    
    // Get department start time and late threshold
    const departmentStartTime = employee.employment.department.startTime;
    const lateThreshold = employee.employment.department.lateThreshold || 15; // minutes
    
    // Get current time in department timezone
    const clockInTime = getTimeInTimezone(ianaTimezone);
    
    // Determine status based on clock-in time
    let attendanceStatus = 'Present'; // Default status
    
    if (departmentStartTime) {
      // Parse start time
      const startTimeStr = dateTimeToTimeString(departmentStartTime);
      if (startTimeStr) {
        const startParts = startTimeStr.split(':');
        const startHour = parseInt(startParts[0] || '9', 10);
        const startMinute = parseInt(startParts[1] || '0', 10);
        
        // Parse clock-in time
        const clockInParts = clockInTime.split(':');
        const clockInHour = parseInt(clockInParts[0] || '0', 10);
        const clockInMinute = parseInt(clockInParts[1] || '0', 10);
        
        // Convert to minutes for comparison
        const startTimeMinutes = startHour * 60 + startMinute;
        const clockInTimeMinutes = clockInHour * 60 + clockInMinute;
        
        // If clock-in time is after start time (but within late_threshold), mark as Late
        if (clockInTimeMinutes > startTimeMinutes) {
          // Check if within late threshold window
          const lateThresholdMinutes = startTimeMinutes + lateThreshold;
          if (clockInTimeMinutes <= lateThresholdMinutes) {
            attendanceStatus = 'Late';
          }
        }
      }
    }
    
    // Get today's date in the department timezone
    const now = new Date();
    const dateFormatter = new Intl.DateTimeFormat('en-US', {
      timeZone: ianaTimezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    
    const dateParts = dateFormatter.formatToParts(now);
    const year = parseInt(dateParts.find(p => p.type === 'year')?.value || '0', 10);
    const month = parseInt(dateParts.find(p => p.type === 'month')?.value || '0', 10) - 1;
    const day = parseInt(dateParts.find(p => p.type === 'day')?.value || '0', 10);
    
    // Create date at UTC midnight that represents today in the department timezone
    const today = new Date(Date.UTC(year, month, day, 0, 0, 0, 0));
    
    const existingAttendance = await prisma.attendance.findUnique({
      where: {
        accountId_date: {
          accountId,
          date: today,
        },
      },
    });

    let attendance;
    if (existingAttendance) {
      // Update existing record with clock in time
      attendance = await prisma.attendance.update({
        where: {
          id: existingAttendance.id,
        },
        data: {
          clockIn: timeStringToDateTime(clockInTime),
          status: attendanceStatus, // Use calculated status
        },
      });
    } else {
      // Create new attendance record
      attendance = await prisma.attendance.create({
        data: {
          accountId,
          date: today,
          clockIn: timeStringToDateTime(clockInTime),
          status: attendanceStatus, // Use calculated status
        },
      });
    }

    // Convert DateTime back to time strings for response
    const response = {
      ...attendance,
      clockIn: dateTimeToTimeString(attendance.clockIn),
      clockOut: dateTimeToTimeString(attendance.clockOut),
    };

    res.json({ attendance: response });
  } catch (error) {
    next(error);
  }
}

export async function clockOut(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const accountId = req.session.accountId!;

    // Get employee's department timezone
    const employee = await prisma.account.findUnique({
      where: { id: accountId },
      include: {
        employment: {
          include: {
            department: true,
          },
        },
      },
    });

    if (!employee || !employee.employment?.department) {
      throw new AppError('Employee department not found', 404);
    }

    const departmentTimezone = employee.employment.department.timezone || 'GMT+7';
    const ianaTimezone = convertToIANATimezone(departmentTimezone);
    
    // Get department end time
    const departmentEndTime = employee.employment.department.endTime;
    
    // Get current time in department timezone
    const clockOutTime = getTimeInTimezone(ianaTimezone);
    
    // Get today's date in the department timezone
    const now = new Date();
    const dateFormatter = new Intl.DateTimeFormat('en-US', {
      timeZone: ianaTimezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    
    const dateParts = dateFormatter.formatToParts(now);
    const year = parseInt(dateParts.find(p => p.type === 'year')?.value || '0', 10);
    const month = parseInt(dateParts.find(p => p.type === 'month')?.value || '0', 10) - 1;
    const day = parseInt(dateParts.find(p => p.type === 'day')?.value || '0', 10);
    
    // Create date at UTC midnight that represents today in the department timezone
    const today = new Date(Date.UTC(year, month, day, 0, 0, 0, 0));
    
    const existingAttendance = await prisma.attendance.findUnique({
      where: {
        accountId_date: {
          accountId,
          date: today,
        },
      },
    });
    if (!existingAttendance) {
      throw new AppError('You must clock in before clocking out', 400);
    }
    
    // Determine status based on clock-out time
    // If clock-out is before end time, mark as Half-day
    // Otherwise, keep existing status (Present or Late)
    let attendanceStatus = existingAttendance.status || 'Present';
    
    if (departmentEndTime) {
      // Parse end time
      const endTimeStr = dateTimeToTimeString(departmentEndTime);
      if (endTimeStr) {
        const endParts = endTimeStr.split(':');
        const endHour = parseInt(endParts[0] || '18', 10);
        const endMinute = parseInt(endParts[1] || '0', 10);
        
        // Parse clock-out time
        const clockOutParts = clockOutTime.split(':');
        const clockOutHour = parseInt(clockOutParts[0] || '0', 10);
        const clockOutMinute = parseInt(clockOutParts[1] || '0', 10);
        
        // Convert to minutes for comparison
        const endTimeMinutes = endHour * 60 + endMinute;
        const clockOutTimeMinutes = clockOutHour * 60 + clockOutMinute;
        
        // If clock-out time is before end time, mark as Half-day
        if (clockOutTimeMinutes < endTimeMinutes) {
          attendanceStatus = 'Half-day';
        }
      }
    }


    // Check if clockOut is already set
    // Prisma returns Date objects for TIME columns, so we need to check if it's actually set
    // A NULL TIME value in PostgreSQL might be represented as a Date object with year 1970 (our base date)
    // So we check if the date is from 1970 AND the time is 00:00:00, which indicates NULL
    if (existingAttendance.clockOut !== null && existingAttendance.clockOut !== undefined) {
      const clockOutDate = existingAttendance.clockOut;
      const year = clockOutDate.getUTCFullYear();
      const hours = clockOutDate.getUTCHours();
      const minutes = clockOutDate.getUTCMinutes();
      const seconds = clockOutDate.getUTCSeconds();
      
      // If it's NOT the default NULL representation (1970-01-01 00:00:00), then clock out is set
      const isNullValue = year === 1970 && hours === 0 && minutes === 0 && seconds === 0;
      
      if (!isNullValue) {
        throw new AppError('You have already clocked out for today', 400);
      }
    }

    // Update attendance record with clock out time and status
    const attendance = await prisma.attendance.update({
      where: {
        id: existingAttendance.id,
      },
      data: {
        clockOut: timeStringToDateTime(clockOutTime),
        status: attendanceStatus, // Update status based on clock-out time
      },
    });

    // Convert DateTime back to time strings for response
    const response = {
      ...attendance,
      clockIn: dateTimeToTimeString(attendance.clockIn),
      clockOut: dateTimeToTimeString(attendance.clockOut),
    };

    res.json({ attendance: response });
  } catch (error) {
    next(error);
  }
}

