import { Request, Response, NextFunction } from 'express';
import prisma from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';
import { hashPassword } from '../utils/password';
import { timeStringToDateTime, dateTimeToTimeString } from '../utils/time';

// Dashboard
export async function getDashboardStats(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const [
      totalEmployees,
      activeEmployees,
      pendingLeaveRequests,
      todayAttendance,
    ] = await Promise.all([
      prisma.account.count({ where: { role: 'employee' } }),
      prisma.account.count({
        where: { role: 'employee', status: 'active' },
      }),
      prisma.leaveRequest.count({ where: { status: 'Pending' } }),
      prisma.attendance.count({
        where: { date: new Date() },
      }),
    ]);

    res.json({
      totalEmployees,
      activeEmployees,
      pendingLeaveRequests,
      todayAttendance,
    });
  } catch (error) {
    next(error);
  }
}

export async function getTodayClockInStatus(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayAttendances = await prisma.attendance.findMany({
      where: {
        date: {
          gte: today,
          lt: tomorrow,
        },
      },
      include: {
        account: {
          include: {
            accountDetail: true,
            employment: {
              include: {
                department: true,
              },
            },
          },
        },
      },
      orderBy: {
        clockIn: 'asc',
      },
    });

    // Convert DateTime back to time strings for response
    const response = todayAttendances.map(attendance => ({
      ...attendance,
      clockIn: dateTimeToTimeString(attendance.clockIn),
      clockOut: dateTimeToTimeString(attendance.clockOut),
    }));

    res.json({ attendances: response });
  } catch (error) {
    next(error);
  }
}

export async function getWeeklyOverview(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay()); // Start of week (Sunday)
    startOfWeek.setHours(0, 0, 0, 0);
    
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 7);
    endOfWeek.setHours(23, 59, 59, 999);

    // Get all attendance records for this week
    const weekAttendances = await prisma.attendance.findMany({
      where: {
        date: {
          gte: startOfWeek,
          lte: endOfWeek,
        },
      },
      include: {
        account: {
          include: {
            employment: {
              include: {
                department: true,
              },
            },
          },
        },
      },
    });

    // Calculate statistics
    const totalEmployees = await prisma.account.count({
      where: { role: 'employee', status: 'active' },
    });

    const presentCount = weekAttendances.filter(a => a.status === 'Present' || a.status === 'Late').length;
    const lateCount = weekAttendances.filter(a => a.status === 'Late').length;
    const attendanceRate = totalEmployees > 0 ? Math.round((presentCount / (totalEmployees * 7)) * 100) : 0;

    // Calculate total work hours
    let totalWorkHours = 0;
    weekAttendances.forEach(attendance => {
      if (attendance.clockIn && attendance.clockOut) {
        const clockIn = attendance.clockIn instanceof Date ? attendance.clockIn : new Date(attendance.clockIn);
        const clockOut = attendance.clockOut instanceof Date ? attendance.clockOut : new Date(attendance.clockOut);
        
        // Extract hours, minutes, seconds from TIME values
        const clockInHours = clockIn.getHours();
        const clockInMinutes = clockIn.getMinutes();
        const clockInSeconds = clockIn.getSeconds();
        const clockInTotalSeconds = clockInHours * 3600 + clockInMinutes * 60 + clockInSeconds;
        
        const clockOutHours = clockOut.getHours();
        const clockOutMinutes = clockOut.getMinutes();
        const clockOutSeconds = clockOut.getSeconds();
        const clockOutTotalSeconds = clockOutHours * 3600 + clockOutMinutes * 60 + clockOutSeconds;
        
        // Calculate difference in hours
        const hours = (clockOutTotalSeconds - clockInTotalSeconds) / 3600;
        
        // Handle overnight shifts (if clockOut is earlier than clockIn, it's next day)
        const actualHours = hours < 0 ? hours + 24 : hours;
        
        if (actualHours > 0 && actualHours <= 24) {
          totalWorkHours += actualHours;
        }
      }
    });

    // Department breakdown
    const departmentStats: Record<string, { count: number; employees: Set<number> }> = {};
    weekAttendances.forEach(attendance => {
      const deptName = attendance.account?.employment?.department?.name || 'Unknown';
      if (!departmentStats[deptName]) {
        departmentStats[deptName] = { count: 0, employees: new Set() };
      }
      if (attendance.accountId) {
        departmentStats[deptName].employees.add(attendance.accountId);
      }
      departmentStats[deptName].count++;
    });

    const departmentBreakdown = Object.entries(departmentStats).map(([name, stats]) => ({
      name,
      employeeCount: stats.employees.size,
      attendanceCount: stats.count,
    }));

    res.json({
      totalWorkHours: Math.round(totalWorkHours * 10) / 10, // Round to 1 decimal
      attendanceRate,
      lateArrivals: lateCount,
      departmentBreakdown,
    });
  } catch (error) {
    next(error);
  }
}

// Attendance
export async function getAttendances(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { accountId, date, startDate, endDate, status } = req.query;

    const where: any = {};
    if (accountId) where.accountId = parseInt(accountId as string);
    if (date) where.date = new Date(date as string);
    if (startDate && endDate) {
      where.date = {
        gte: new Date(startDate as string),
        lte: new Date(endDate as string),
      };
    }
    if (status) where.status = status;

    const attendances = await prisma.attendance.findMany({
      where,
      include: {
        account: {
          include: {
            accountDetail: true,
            employment: {
              include: {
                department: true,
              },
            },
          },
        },
      },
      orderBy: { date: 'desc' },
    });

    // Convert DateTime back to time strings for response
    const response = attendances.map(attendance => ({
      ...attendance,
      clockIn: dateTimeToTimeString(attendance.clockIn),
      clockOut: dateTimeToTimeString(attendance.clockOut),
    }));

    res.json({ attendances: response });
  } catch (error) {
    next(error);
  }
}

export async function createAttendance(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { accountId, date, clockIn, clockOut, status, notes } = req.body;

    const parsedAccountId = parseInt(accountId);
    const attendanceDate = new Date(date);

    // Check if attendance record already exists for this employee and date
    const existingAttendance = await prisma.attendance.findUnique({
      where: {
        accountId_date: {
          accountId: parsedAccountId,
          date: attendanceDate,
        },
      },
    });

    let attendance;
    if (existingAttendance) {
      // Update existing record
      attendance = await prisma.attendance.update({
        where: {
          id: existingAttendance.id,
        },
        data: {
          clockIn: clockIn ? timeStringToDateTime(clockIn) : existingAttendance.clockIn,
          clockOut: clockOut ? timeStringToDateTime(clockOut) : existingAttendance.clockOut,
          status: status || existingAttendance.status,
          notes: notes !== undefined ? notes : existingAttendance.notes,
        },
        include: {
          account: {
            include: {
              accountDetail: true,
            },
          },
        },
      });
    } else {
      // Create new record
      attendance = await prisma.attendance.create({
        data: {
          accountId: parsedAccountId,
          date: attendanceDate,
          clockIn: timeStringToDateTime(clockIn),
          clockOut: timeStringToDateTime(clockOut),
          status: status || 'Present',
          notes,
        },
        include: {
          account: {
            include: {
              accountDetail: true,
            },
          },
        },
      });
    }

    // Convert DateTime back to time strings for response
    const response = {
      ...attendance,
      clockIn: dateTimeToTimeString(attendance.clockIn),
      clockOut: dateTimeToTimeString(attendance.clockOut),
    };

    res.status(201).json({ attendance: response });
  } catch (error) {
    next(error);
  }
}

export async function updateAttendance(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const { clockIn, clockOut, status, notes } = req.body;

    const attendance = await prisma.attendance.update({
      where: { id: parseInt(id) },
      data: {
        clockIn: timeStringToDateTime(clockIn),
        clockOut: timeStringToDateTime(clockOut),
        status,
        notes,
      },
      include: {
        account: {
          include: {
            accountDetail: true,
          },
        },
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

export async function deleteAttendance(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;

    await prisma.attendance.delete({
      where: { id: parseInt(id) },
    });

    res.json({ message: 'Attendance record deleted' });
  } catch (error) {
    next(error);
  }
}

// Employees
export async function getEmployees(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { page = '1', limit = '10', search, status, departmentId } = req.query;

    const where: any = { role: 'employee' };
    if (status) where.status = status;
    if (departmentId) {
      where.employment = { departmentId: parseInt(departmentId as string) };
    }
    if (search) {
      where.OR = [
        { email: { contains: search as string, mode: 'insensitive' } },
        { employeeId: { contains: search as string, mode: 'insensitive' } },
        {
          accountDetail: {
            fullName: { contains: search as string, mode: 'insensitive' },
          },
        },
      ];
    }

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    // Base where clause for stats (without search/filter to get totals)
    const statsWhere: any = { role: 'employee' };

    const [employees, total, totalCount, activeCount, remoteCount, onLeaveCount] = await Promise.all([
      prisma.account.findMany({
        where,
        include: {
          accountDetail: true,
          employment: {
            include: {
              department: true,
            },
          },
        },
        skip,
        take: parseInt(limit as string),
        orderBy: { createdAt: 'desc' },
      }),
      prisma.account.count({ where }),
      // Total employees count (for stats, not filtered)
      prisma.account.count({ where: statsWhere }),
      // Count active employees (total, not filtered)
      prisma.account.count({
        where: { ...statsWhere, status: 'active' },
      }),
      // Count remote employees (total, not filtered)
      prisma.account.count({
        where: {
          ...statsWhere,
          employment: {
            workLocation: { in: ['Remote', 'Hybrid'] },
          },
        },
      }),
      // Count employees on leave (have active leave requests)
      prisma.account.count({
        where: {
          ...statsWhere,
          leaveRequests: {
            some: {
              status: 'Approved',
              startDate: { lte: new Date() },
              endDate: { gte: new Date() },
            },
          },
        },
      }),
    ]);

    // Convert DateTime back to time strings for response
    const employeesResponse = employees.map(emp => ({
      ...emp,
      employment: emp.employment ? {
        ...emp.employment,
        department: emp.employment.department ? {
          ...emp.employment.department,
          startTime: dateTimeToTimeString(emp.employment.department.startTime),
          endTime: dateTimeToTimeString(emp.employment.department.endTime),
        } : null,
      } : null,
    }));

    res.json({
      employees: employeesResponse,
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total,
        totalPages: Math.ceil(total / parseInt(limit as string)),
      },
      stats: {
        total: totalCount,
        active: activeCount,
        remote: remoteCount,
        onLeave: onLeaveCount,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getEmployeeById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;

    const employee = await prisma.account.findUnique({
      where: { id: parseInt(id) },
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

    if (!employee || employee.role !== 'employee') {
      throw new AppError('Employee not found', 404);
    }

    // Convert DateTime back to time strings for response
    const employeeResponse = {
      ...employee,
      employment: employee.employment ? {
        ...employee.employment,
        department: employee.employment.department ? {
          ...employee.employment.department,
          startTime: dateTimeToTimeString(employee.employment.department.startTime),
          endTime: dateTimeToTimeString(employee.employment.department.endTime),
        } : null,
      } : null,
    };

    res.json({ employee: employeeResponse });
  } catch (error) {
    next(error);
  }
}

export async function createEmployee(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const {
      email,
      password,
      employeeId,
      fullName,
      phone,
      dateOfBirth,
      nationality,
      country,
      city,
      address,
      departmentId,
      position,
      joinDate,
      employmentType,
      workLocation,
      workType,
      level,
      baseSalary,
      currency,
      transportAllowance,
      mealAllowance,
      housingAllowance,
    } = req.body;

    const passwordHash = await hashPassword(password);

    // Auto-generate employee ID if not provided
    let generatedEmployeeId = employeeId;
    if (!generatedEmployeeId || generatedEmployeeId.trim() === '') {
      // Find the highest existing employee ID number
      const existingEmployees = await prisma.account.findMany({
        where: {
          role: 'employee',
          employeeId: { not: null },
        },
        select: { employeeId: true },
        orderBy: { createdAt: 'desc' },
        take: 1000, // Get recent employees to find pattern
      });

      // Extract numeric part from existing IDs (e.g., "EMP001" -> 1, "EMP123" -> 123)
      let maxNumber = 0;
      existingEmployees.forEach(emp => {
        if (emp.employeeId) {
          const match = emp.employeeId.match(/\d+$/);
          if (match) {
            const num = parseInt(match[0]);
            if (num > maxNumber) {
              maxNumber = num;
            }
          }
        }
      });

      // Generate new ID: EMP + next number (padded to 4 digits)
      const nextNumber = maxNumber + 1;
      generatedEmployeeId = `EMP${nextNumber.toString().padStart(4, '0')}`;
    }

    const employee = await prisma.account.create({
      data: {
        email,
        passwordHash,
        role: 'employee',
        employeeId: generatedEmployeeId,
        accountDetail: {
          create: {
            fullName,
            phone,
            dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
            nationality,
            country,
            city,
            address,
          },
        },
        employment: {
          create: {
            departmentId: departmentId ? parseInt(departmentId) : null,
            position,
            joinDate: joinDate ? new Date(joinDate) : null,
            employmentType,
            workLocation,
            workType,
            level,
          },
        },
        salaries: {
          create: {
            baseSalary: parseFloat(baseSalary || 0),
            currency: currency || 'USD',
            transportAllowance: parseFloat(transportAllowance || 0),
            mealAllowance: parseFloat(mealAllowance || 0),
            housingAllowance: parseFloat(housingAllowance || 0),
          },
        },
      },
      include: {
        accountDetail: true,
        employment: {
          include: {
            department: true,
          },
        },
      },
    });

    res.status(201).json({ employee });
  } catch (error) {
    next(error);
  }
}

export async function updateEmployee(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Handle nested updates
    const accountUpdate: any = {};
    const accountDetailUpdate: any = {};
    const employmentUpdate: any = {};

    if (updateData.email) accountUpdate.email = updateData.email;
    if (updateData.password) {
      accountUpdate.passwordHash = await hashPassword(updateData.password);
    }
    // account.status uses lowercase: 'active', 'inactive', 'suspended'
    if (updateData.accountStatus) {
      accountUpdate.status = updateData.accountStatus.toLowerCase();
    }

    if (updateData.fullName) accountDetailUpdate.fullName = updateData.fullName;
    if (updateData.phone !== undefined) accountDetailUpdate.phone = updateData.phone;
    if (updateData.dateOfBirth) {
      accountDetailUpdate.dateOfBirth = new Date(updateData.dateOfBirth);
    }
    if (updateData.nationality) accountDetailUpdate.nationality = updateData.nationality;
    if (updateData.country) accountDetailUpdate.country = updateData.country;
    if (updateData.city) accountDetailUpdate.city = updateData.city;
    if (updateData.address !== undefined) accountDetailUpdate.address = updateData.address;

    if (updateData.departmentId !== undefined) {
      employmentUpdate.departmentId = updateData.departmentId
        ? parseInt(updateData.departmentId)
        : null;
    }
    if (updateData.position) employmentUpdate.position = updateData.position;
    if (updateData.joinDate) employmentUpdate.joinDate = new Date(updateData.joinDate);
    if (updateData.employmentType) employmentUpdate.employmentType = updateData.employmentType;
    if (updateData.workLocation) employmentUpdate.workLocation = updateData.workLocation;
    if (updateData.workType) employmentUpdate.workType = updateData.workType;
    if (updateData.level) employmentUpdate.level = updateData.level;
    // employment.status uses capitalized: 'Active', 'Inactive', 'Terminated', 'On Leave'
    if (updateData.status) {
      // Capitalize first letter and ensure proper format
      const statusMap: Record<string, string> = {
        'active': 'Active',
        'inactive': 'Inactive',
        'terminated': 'Terminated',
        'on leave': 'On Leave',
        'onleave': 'On Leave',
        'Active': 'Active',
        'Inactive': 'Inactive',
        'Terminated': 'Terminated',
        'On Leave': 'On Leave',
      };
      employmentUpdate.status = statusMap[updateData.status] || updateData.status;
    }

    // Handle emergency contact update/upsert
    const emergencyContactUpdate: any = {};
    if (updateData.emergencyContactName !== undefined) emergencyContactUpdate.name = updateData.emergencyContactName;
    if (updateData.emergencyContactRelation !== undefined) emergencyContactUpdate.relation = updateData.emergencyContactRelation;
    if (updateData.emergencyContactPhone !== undefined) emergencyContactUpdate.phone = updateData.emergencyContactPhone;

    // Handle salary update/upsert
    const salaryUpdate: any = {};
    if (updateData.baseSalary !== undefined) salaryUpdate.baseSalary = parseFloat(updateData.baseSalary || '0');
    if (updateData.currency !== undefined) salaryUpdate.currency = updateData.currency;
    if (updateData.transportAllowance !== undefined) salaryUpdate.transportAllowance = parseFloat(updateData.transportAllowance || '0');
    if (updateData.mealAllowance !== undefined) salaryUpdate.mealAllowance = parseFloat(updateData.mealAllowance || '0');
    if (updateData.housingAllowance !== undefined) salaryUpdate.housingAllowance = parseFloat(updateData.housingAllowance || '0');

    // Handle payment info update/upsert
    const paymentInfoUpdate: any = {};
    if (updateData.paymentMethod !== undefined) paymentInfoUpdate.paymentMethod = updateData.paymentMethod;
    if (updateData.bankName !== undefined) paymentInfoUpdate.bankName = updateData.bankName;
    if (updateData.bankAccountNumber !== undefined) paymentInfoUpdate.bankAccountNumber = updateData.bankAccountNumber;
    if (updateData.bankAccountName !== undefined) paymentInfoUpdate.bankAccountName = updateData.bankAccountName;
    if (updateData.swiftCode !== undefined) paymentInfoUpdate.swiftCode = updateData.swiftCode;

    const accountId = parseInt(id);

    // Update account, accountDetail, and employment
    const employee = await prisma.account.update({
      where: { id: accountId },
      data: {
        ...accountUpdate,
        accountDetail: accountDetailUpdate && Object.keys(accountDetailUpdate).length > 0
          ? { update: accountDetailUpdate }
          : undefined,
        employment: employmentUpdate && Object.keys(employmentUpdate).length > 0
          ? { update: employmentUpdate }
          : undefined,
      },
      include: {
        accountDetail: true,
        employment: {
          include: {
            department: true,
          },
        },
      },
    });

    // Update or create emergency contact (upsert primary contact)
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

    // Update or create salary (end current salary and create new one if values changed)
    if (Object.keys(salaryUpdate).length > 0) {
      const currentSalary = await prisma.salary.findFirst({
        where: { accountId, endDate: null },
        orderBy: { effectiveDate: 'desc' },
      });

      // Check if salary values actually changed
      const hasChanges = currentSalary ? (
        parseFloat(currentSalary.baseSalary.toString()) !== salaryUpdate.baseSalary ||
        currentSalary.currency !== salaryUpdate.currency ||
        parseFloat(currentSalary.transportAllowance.toString()) !== salaryUpdate.transportAllowance ||
        parseFloat(currentSalary.mealAllowance.toString()) !== salaryUpdate.mealAllowance ||
        parseFloat(currentSalary.housingAllowance.toString()) !== salaryUpdate.housingAllowance
      ) : true;

      if (hasChanges) {
        // End current salary if exists
        if (currentSalary) {
          await prisma.salary.update({
            where: { id: currentSalary.id },
            data: { endDate: new Date() },
          });
        }

        // Create new salary record
        await prisma.salary.create({
          data: {
            accountId,
            ...salaryUpdate,
            effectiveDate: new Date(),
          },
        });
      }
    }

    // Update or create payment info (upsert primary payment info)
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

    res.json({ employee });
  } catch (error) {
    next(error);
  }
}

export async function deleteEmployee(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;

    // Soft delete by setting status to inactive
    await prisma.account.update({
      where: { id: parseInt(id) },
      data: { status: 'inactive' },
    });

    res.json({ message: 'Employee deactivated' });
  } catch (error) {
    next(error);
  }
}

// Departments
export async function getDepartments(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const departments = await prisma.department.findMany({
      include: {
        employment: {
          where: {
            level: 'Manager',
            status: 'Active',
          },
          include: {
            account: {
              include: {
                accountDetail: true,
              },
            },
          },
          take: 1, // Get first manager
        },
      },
      orderBy: { name: 'asc' },
    });

    // Get employee counts for each department (excluding terminated)
    const departmentIds = departments.map(dept => dept.id);
    const employeeCounts = await prisma.employment.groupBy({
      by: ['departmentId'],
      where: {
        departmentId: { in: departmentIds },
        status: { not: 'Terminated' },
      },
      _count: {
        id: true,
      },
    });

    // Create a map of departmentId -> count
    const countMap = new Map(
      employeeCounts.map(item => [item.departmentId, item._count.id])
    );

    // Convert DateTime back to time strings for response
    const response = departments.map(dept => {
      const { employment, ...deptWithoutEmployment } = dept;
      return {
        ...deptWithoutEmployment,
        startTime: dateTimeToTimeString(dept.startTime),
        endTime: dateTimeToTimeString(dept.endTime),
        _count: {
          employment: countMap.get(dept.id) || 0,
        },
        manager: employment && employment.length > 0
          ? {
              id: employment[0].account.id,
              name: employment[0].account.accountDetail?.fullName || employment[0].account.email,
              email: employment[0].account.email,
            }
          : null,
      };
    });

    res.json({ departments: response });
  } catch (error) {
    next(error);
  }
}

export async function getDepartmentById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;

    const department = await prisma.department.findUnique({
      where: { id: parseInt(id) },
      include: {
        employment: {
          include: {
            account: {
              include: {
                accountDetail: true,
              },
            },
          },
        },
      },
    });

    if (!department) {
      throw new AppError('Department not found', 404);
    }

    // Convert DateTime back to time strings for response
    const response = {
      ...department,
      startTime: dateTimeToTimeString(department.startTime),
      endTime: dateTimeToTimeString(department.endTime),
    };

    res.json({ department: response });
  } catch (error) {
    next(error);
  }
}

export async function createDepartment(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const {
      name,
      description,
      customWorkHours,
      timezone,
      startTime,
      endTime,
      lateThreshold,
      workingDays,
    } = req.body;

    const department = await prisma.department.create({
      data: {
        name,
        description,
        customWorkHours: customWorkHours || false,
        timezone,
        startTime: timeStringToDateTime(startTime),
        endTime: timeStringToDateTime(endTime),
        lateThreshold: lateThreshold ? parseInt(lateThreshold) : null,
        workingDays,
      },
    });

    // Convert DateTime back to time strings for response
    const response = {
      ...department,
      startTime: dateTimeToTimeString(department.startTime),
      endTime: dateTimeToTimeString(department.endTime),
    };

    res.status(201).json({ department: response });
  } catch (error) {
    next(error);
  }
}

export async function updateDepartment(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const updateData: any = { ...req.body };

    // Handle lateThreshold
    if (updateData.lateThreshold !== undefined) {
      updateData.lateThreshold = updateData.lateThreshold !== null 
        ? parseInt(updateData.lateThreshold) 
        : null;
    }

    // Convert time strings to DateTime if present, or set to null
    if (updateData.startTime !== undefined) {
      updateData.startTime = updateData.startTime !== null 
        ? timeStringToDateTime(updateData.startTime) 
        : null;
    }
    if (updateData.endTime !== undefined) {
      updateData.endTime = updateData.endTime !== null 
        ? timeStringToDateTime(updateData.endTime) 
        : null;
    }

    const department = await prisma.department.update({
      where: { id: parseInt(id) },
      data: updateData,
    });

    // Convert DateTime back to time strings for response
    const response = {
      ...department,
      startTime: dateTimeToTimeString(department.startTime),
      endTime: dateTimeToTimeString(department.endTime),
    };

    res.json({ department: response });
  } catch (error) {
    next(error);
  }
}

export async function deleteDepartment(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;

    await prisma.department.delete({
      where: { id: parseInt(id) },
    });

    res.json({ message: 'Department deleted' });
  } catch (error) {
    next(error);
  }
}

// Leave Requests
export async function getLeaveRequests(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { status, startDate, endDate, accountId, search, page = '1', limit = '100' } = req.query;

    const where: any = {};
    if (status) where.status = status;
    if (accountId) where.accountId = parseInt(accountId as string);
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

    // Add search functionality
    if (search) {
      where.account = {
        OR: [
          { email: { contains: search as string, mode: 'insensitive' } },
          { employeeId: { contains: search as string, mode: 'insensitive' } },
          {
            accountDetail: {
              fullName: { contains: search as string, mode: 'insensitive' },
            },
          },
        ],
      };
    }

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const [leaveRequests, total] = await Promise.all([
      prisma.leaveRequest.findMany({
        where,
        include: {
          account: {
            include: {
              accountDetail: true,
              employment: {
                include: {
                  department: true,
                },
              },
            },
          },
          leave: true,
          reviewer: {
            include: {
              accountDetail: true,
            },
          },
        },
        skip,
        take: parseInt(limit as string),
        orderBy: { createdAt: 'desc' },
      }),
      prisma.leaveRequest.count({ where }),
    ]);

    // Calculate stats (totals across all leave requests, not filtered)
    const statsWhere: any = {};
    const [totalCount, pendingCount, approvedCount, rejectedCount] = await Promise.all([
      prisma.leaveRequest.count({ where: statsWhere }),
      prisma.leaveRequest.count({ where: { ...statsWhere, status: 'Pending' } }),
      prisma.leaveRequest.count({ where: { ...statsWhere, status: 'Approved' } }),
      prisma.leaveRequest.count({ where: { ...statsWhere, status: 'Rejected' } }),
    ]);

    res.json({
      leaveRequests,
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total,
        totalPages: Math.ceil(total / parseInt(limit as string)),
      },
      stats: {
        total: totalCount,
        pending: pendingCount,
        approved: approvedCount,
        rejected: rejectedCount,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getLeaveRequestById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;

    const leaveRequest = await prisma.leaveRequest.findUnique({
      where: { id: parseInt(id) },
      include: {
        account: {
          include: {
            accountDetail: true,
            employment: {
              include: {
                department: true,
              },
            },
          },
        },
        leave: true,
        reviewer: {
          include: {
            accountDetail: true,
          },
        },
      },
    });

    if (!leaveRequest) {
      throw new AppError('Leave request not found', 404);
    }

    res.json({ leaveRequest });
  } catch (error) {
    next(error);
  }
}

export async function updateLeaveRequest(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const { status, reviewNotes } = req.body;

    const updateData: any = {
      status,
      reviewedBy: req.session.accountId,
      reviewedAt: new Date(),
    };
    if (reviewNotes) updateData.reviewNotes = reviewNotes;

    const leaveRequest = await prisma.leaveRequest.update({
      where: { id: parseInt(id) },
      data: updateData,
      include: {
        account: {
          include: {
            accountDetail: true,
          },
        },
        leave: true,
      },
    });

    // Update leave balance if approved
    if (status === 'Approved') {
      const currentYear = new Date().getFullYear();
      await prisma.leaveBalance.upsert({
        where: {
          accountId_leaveId_year: {
            accountId: leaveRequest.accountId,
            leaveId: leaveRequest.leaveId,
            year: currentYear,
          },
        },
        update: {
          usedDays: { increment: leaveRequest.totalDays },
          remainingDays: { decrement: leaveRequest.totalDays },
        },
        create: {
          accountId: leaveRequest.accountId,
          leaveId: leaveRequest.leaveId,
          year: currentYear,
          usedDays: leaveRequest.totalDays,
          remainingDays: 0 - leaveRequest.totalDays,
        },
      });
    }

    res.json({ leaveRequest });
  } catch (error) {
    next(error);
  }
}

export async function deleteLeaveRequest(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;

    await prisma.leaveRequest.delete({
      where: { id: parseInt(id) },
    });

    res.json({ message: 'Leave request deleted' });
  } catch (error) {
    next(error);
  }
}

// Leave Policies
export async function getLeavePolicies(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { level } = req.query;

    const where: any = {};
    if (level) where.level = level;

    const leavePolicies = await prisma.leave.findMany({
      where,
      orderBy: [{ level: 'asc' }, { type: 'asc' }],
    });

    res.json({ leavePolicies });
  } catch (error) {
    next(error);
  }
}

export async function createLeavePolicy(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const {
      level,
      type,
      officeDays,
      description,
      requiresAdvanceNotice,
      advanceNoticeDays,
    } = req.body;

    const leavePolicy = await prisma.leave.create({
      data: {
        level,
        type,
        officeDays: parseInt(officeDays),
        description,
        requiresAdvanceNotice: requiresAdvanceNotice !== false,
        advanceNoticeDays: advanceNoticeDays ? parseInt(advanceNoticeDays) : 5,
      },
    });

    res.status(201).json({ leavePolicy });
  } catch (error) {
    next(error);
  }
}

export async function updateLeavePolicy(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const updateData = req.body;

    if (updateData.officeDays) {
      updateData.officeDays = parseInt(updateData.officeDays);
    }
    if (updateData.advanceNoticeDays) {
      updateData.advanceNoticeDays = parseInt(updateData.advanceNoticeDays);
    }

    const leavePolicy = await prisma.leave.update({
      where: { id: parseInt(id) },
      data: updateData,
    });

    res.json({ leavePolicy });
  } catch (error) {
    next(error);
  }
}

export async function deleteLeavePolicy(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;

    await prisma.leave.delete({
      where: { id: parseInt(id) },
    });

    res.json({ message: 'Leave policy deleted' });
  } catch (error) {
    next(error);
  }
}

// Settings
export async function getSettings(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    let settings = await prisma.companySettings.findFirst();

    // If settings don't exist, create default settings
    if (!settings) {
      settings = await prisma.companySettings.create({
        data: {
          name: 'iHub Agency',
          email: '',
          address: '',
          startTime: timeStringToDateTime('09:00')!,
          endTime: timeStringToDateTime('18:00')!,
          lateThreshold: 15,
          timezone: 'Asia/Bangkok',
        },
      });
    }

    // Convert DateTime back to time strings and map field names for response
    const response = {
      id: settings.id,
      companyName: settings.name,
      companyEmail: settings.email,
      companyAddress: settings.address,
      startTime: dateTimeToTimeString(settings.startTime),
      endTime: dateTimeToTimeString(settings.endTime),
      lateThreshold: settings.lateThreshold,
      timezone: settings.timezone,
      createdAt: settings.createdAt,
      updatedAt: settings.updatedAt,
    };

    res.json({ settings: response });
  } catch (error) {
    next(error);
  }
}

export async function updateSettings(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const updateData = req.body;

    // Map frontend field names to database field names
    const dbUpdateData: any = {};
    
    if (updateData.companyName !== undefined) {
      dbUpdateData.name = updateData.companyName;
    }
    if (updateData.companyEmail !== undefined) {
      dbUpdateData.email = updateData.companyEmail;
    }
    if (updateData.companyAddress !== undefined) {
      dbUpdateData.address = updateData.companyAddress;
    }
    if (updateData.lateThreshold !== undefined) {
      dbUpdateData.lateThreshold = parseInt(updateData.lateThreshold);
    }
    if (updateData.timezone !== undefined) {
      dbUpdateData.timezone = updateData.timezone;
    }

    // Convert time strings to DateTime if present
    if (updateData.startTime !== undefined) {
      dbUpdateData.startTime = timeStringToDateTime(updateData.startTime);
    }
    if (updateData.endTime !== undefined) {
      dbUpdateData.endTime = timeStringToDateTime(updateData.endTime);
    }

    // Check if settings exist, if not create them first
    let settings = await prisma.companySettings.findFirst();
    
    if (!settings) {
      // Create default settings if they don't exist
      settings = await prisma.companySettings.create({
        data: {
          name: dbUpdateData.name || 'iHub Agency',
          email: dbUpdateData.email || '',
          address: dbUpdateData.address || '',
          startTime: dbUpdateData.startTime || timeStringToDateTime('09:00')!,
          endTime: dbUpdateData.endTime || timeStringToDateTime('18:00')!,
          lateThreshold: dbUpdateData.lateThreshold || 15,
          timezone: dbUpdateData.timezone || 'Asia/Bangkok',
        },
      });
    } else {
      // Update existing settings
      settings = await prisma.companySettings.update({
        where: { id: settings.id },
        data: dbUpdateData,
      });
    }

    // Convert DateTime back to time strings and map field names for response
    const response = {
      id: settings.id,
      companyName: settings.name,
      companyEmail: settings.email,
      companyAddress: settings.address,
      startTime: dateTimeToTimeString(settings.startTime),
      endTime: dateTimeToTimeString(settings.endTime),
      lateThreshold: settings.lateThreshold,
      timezone: settings.timezone,
      createdAt: settings.createdAt,
      updatedAt: settings.updatedAt,
    };

    res.json({ settings: response });
  } catch (error) {
    next(error);
  }
}

