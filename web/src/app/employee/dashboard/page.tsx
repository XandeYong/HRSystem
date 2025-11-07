"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  X,
  Menu,
  Building2,
  LogOut,
  LayoutDashboard,
  History,
  Calendar,
  FileText,
  User,
  Clock,
  Calendar as CalendarIcon,
  CircleCheckBig,
  Globe,
  LogIn,
  RefreshCw,
} from "lucide-react";
import { getEmployeeDashboard, clockIn, clockOut } from "@/lib/api/employee";
import { logout } from "@/lib/api/auth";
import { handleApiError } from "@/lib/api";

export default function EmployeeDashboard() {
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [currentTime, setCurrentTime] = useState("");
  const [currentDate, setCurrentDate] = useState("");
  const [timezone, setTimezone] = useState(""); // Will be set from department timezone
  const [timezoneOffset, setTimezoneOffset] = useState(""); // Will be set from department timezone
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [dashboardData, setDashboardData] = useState({
    employee: null as any,
    leaveBalance: [] as any[],
    pendingRequests: 0,
    recentAttendance: [] as any[],
  });

  // Function to convert GMT offset to IANA timezone identifier
  const convertToIANATimezone = (timezone: string): string => {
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
  };

  // Function to get timezone offset string (e.g., "GMT+7")
  const getTimezoneOffset = (tz: string) => {
    try {
      const now = new Date();
      // Check if tz is already an IANA timezone (contains '/') or needs conversion
      let ianaTz: string;
      if (tz.includes('/')) {
        // Already an IANA timezone
        ianaTz = tz;
      } else {
        // Convert GMT+X format to IANA
        ianaTz = convertToIANATimezone(tz);
      }
      
      // Use Intl.DateTimeFormat with timeZoneName to get offset
      const formatter = new Intl.DateTimeFormat("en", {
        timeZone: ianaTz,
        timeZoneName: "longOffset",
      });
      
      const parts = formatter.formatToParts(now);
      const offsetPart = parts.find((part) => part.type === "timeZoneName");
      
      if (offsetPart && offsetPart.value) {
        // Format: "GMT+07:00" -> "GMT+7"
        const offset = offsetPart.value.replace(/GMT([+-])(\d{2}):00/, (match, sign, hours) => {
          const h = parseInt(hours, 10);
          return `GMT${sign}${h}`;
        });
        return offset;
      }
      
      // Fallback: calculate using hour difference
      const utcHour = parseInt(
        new Intl.DateTimeFormat("en-US", {
          timeZone: "UTC",
          hour: "2-digit",
          hour12: false,
        }).format(now)
      );
      
      const tzHour = parseInt(
        new Intl.DateTimeFormat("en-US", {
          timeZone: ianaTz,
          hour: "2-digit",
          hour12: false,
        }).format(now)
      );
      
      let offsetHours = tzHour - utcHour;
      if (Math.abs(offsetHours) > 12) {
        offsetHours = offsetHours > 0 ? offsetHours - 24 : offsetHours + 24;
      }
      
      const sign = offsetHours >= 0 ? "+" : "";
      return `GMT${sign}${Math.abs(offsetHours)}`;
    } catch (error) {
      return "GMT+7"; // Fallback
    }
  };

  useEffect(() => {
    const checkMobile = () => {
      if (window.innerWidth < 1024) {
        setIsSidebarOpen(!isSidebarOpen);
      } else {
        setIsSidebarOpen(isSidebarOpen);
      }
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  useEffect(() => {
    const updateTime = () => {
      try {
        const now = new Date();
        
        // Get timezone from state or from dashboard data (fallback)
        let ianaTimezone = timezone;
        
        // If timezone not set yet, try to get it from dashboard data
        if (!ianaTimezone && dashboardData.employee?.employment?.department?.timezone) {
          const departmentTimezone = dashboardData.employee.employment.department.timezone;
          ianaTimezone = convertToIANATimezone(departmentTimezone);
        }
        
        // If still no timezone, use default
        if (!ianaTimezone) {
          ianaTimezone = 'Asia/Bangkok'; // Default fallback
        }
        
        // Format time with department timezone
        const timeFormatter = new Intl.DateTimeFormat("en-US", {
          timeZone: ianaTimezone,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        });
        
        // Format date with department timezone
        const dateFormatter = new Intl.DateTimeFormat("en-US", {
          timeZone: ianaTimezone,
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
        });
        
        setCurrentTime(timeFormatter.format(now));
        setCurrentDate(dateFormatter.format(now));
        
        // Update timezoneOffset if not set yet
        if (!timezoneOffset && dashboardData.employee?.employment?.department?.timezone) {
          const departmentTimezone = dashboardData.employee.employment.department.timezone;
          setTimezoneOffset(departmentTimezone);
        } else if (!timezoneOffset) {
          setTimezoneOffset('GMT+7');
        }
      } catch (error) {
        // Fallback to department timezone or default, never local time
        const now = new Date();
        
        // Try to use department timezone even on error
        let fallbackTimezone = timezone;
        if (!fallbackTimezone && dashboardData.employee?.employment?.department?.timezone) {
          fallbackTimezone = convertToIANATimezone(dashboardData.employee.employment.department.timezone);
        }
        if (!fallbackTimezone) {
          fallbackTimezone = 'Asia/Bangkok';
        }
        
        try {
          const timeFormatter = new Intl.DateTimeFormat("en-US", {
            timeZone: fallbackTimezone,
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: true,
          });
          
          const dateFormatter = new Intl.DateTimeFormat("en-US", {
            timeZone: fallbackTimezone,
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          });
          
          setCurrentTime(timeFormatter.format(now));
          setCurrentDate(dateFormatter.format(now));
        } catch (fallbackError) {
          // Last resort: use UTC to avoid local time
          const utcTimeFormatter = new Intl.DateTimeFormat("en-US", {
            timeZone: 'UTC',
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: true,
          });
          
          const utcDateFormatter = new Intl.DateTimeFormat("en-US", {
            timeZone: 'UTC',
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          });
          
          setCurrentTime(utcTimeFormatter.format(now));
          setCurrentDate(utcDateFormatter.format(now));
        }
        
        if (!timezoneOffset) {
          setTimezoneOffset('GMT+7');
        }
      }
    };

    // Always update time, even if timezone isn't set yet (it will use dashboard data or default)
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [timezone, dashboardData.employee, timezoneOffset]);

  // Calculate hours worked this week
  const calculateHoursThisWeek = () => {
    if (!dashboardData.recentAttendance || dashboardData.recentAttendance.length === 0) {
      return 0;
    }

    // Get start of week in the department timezone
    const now = new Date();
    let startOfWeek: Date;
    
    if (timezone) {
      // Get current date in department timezone
      const formatter = new Intl.DateTimeFormat('en-US', {
        timeZone: timezone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        weekday: 'long',
      });
      
      const parts = formatter.formatToParts(now);
      const year = parseInt(parts.find(p => p.type === 'year')?.value || '0', 10);
      const month = parseInt(parts.find(p => p.type === 'month')?.value || '0', 10) - 1;
      const day = parseInt(parts.find(p => p.type === 'day')?.value || '0', 10);
      const weekday = parts.find(p => p.type === 'weekday')?.value || 'Sunday';
      
      // Calculate days to subtract to get to Sunday (start of week)
      const dayOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].indexOf(weekday);
      const currentDate = new Date(Date.UTC(year, month, day, 0, 0, 0, 0));
      currentDate.setUTCDate(currentDate.getUTCDate() - dayOfWeek);
      startOfWeek = currentDate;
    } else {
      // Fallback to local time
      startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - now.getDay()); // Start of week (Sunday)
      startOfWeek.setHours(0, 0, 0, 0);
      startOfWeek.setMinutes(0, 0, 0);
    }

    let totalHours = 0;
    dashboardData.recentAttendance.forEach((attendance: any) => {
      // Skip if no clock in/out
      if (!attendance.clockIn || !attendance.clockOut) {
        return;
      }

      // Parse attendance date - handle both string and Date formats
      let attendanceDate: Date;
      if (typeof attendance.date === 'string') {
        attendanceDate = new Date(attendance.date);
      } else {
        attendanceDate = new Date(attendance.date);
      }
      // Normalize to UTC midnight for comparison
      attendanceDate.setUTCHours(0, 0, 0, 0);
      
      // Normalize startOfWeek to UTC midnight for comparison
      const startOfWeekUTC = new Date(startOfWeek);
      startOfWeekUTC.setUTCHours(0, 0, 0, 0);
      
      // Check if attendance is from this week (including today)
      if (attendanceDate.getTime() < startOfWeekUTC.getTime()) {
        return; // Skip if before this week
      }

      // Parse clock in and clock out times (format: "HH:MM:SS" or "HH:MM")
      const clockInStr = String(attendance.clockIn).trim();
      const clockOutStr = String(attendance.clockOut).trim();
      
      const clockInParts = clockInStr.split(':');
      const clockOutParts = clockOutStr.split(':');
      
      if (clockInParts.length >= 2 && clockOutParts.length >= 2) {
        const clockInHour = parseInt(clockInParts[0], 10);
        const clockInMin = parseInt(clockInParts[1], 10);
        const clockOutHour = parseInt(clockOutParts[0], 10);
        const clockOutMin = parseInt(clockOutParts[1], 10);
        
        // Validate parsed values
        if (isNaN(clockInHour) || isNaN(clockInMin) || isNaN(clockOutHour) || isNaN(clockOutMin)) {
          return; // Skip if parsing failed
        }
        
        const clockInMinutes = clockInHour * 60 + clockInMin;
        const clockOutMinutes = clockOutHour * 60 + clockOutMin;
        
        // Handle case where clock out is next day (e.g., night shift)
        let minutesWorked = clockOutMinutes - clockInMinutes;
        if (minutesWorked < 0) {
          minutesWorked += 24 * 60; // Add 24 hours
        }
        
        // Only add positive hours
        if (minutesWorked > 0) {
          totalHours += minutesWorked / 60;
        }
      }
    });

    return Math.max(0, Math.round(totalHours * 10) / 10); // Round to 1 decimal place, ensure non-negative
  };

  // Helper function to check if a time string is valid and meaningful
  const isValidTime = (time: any): boolean => {
    if (!time) return false;
    const timeStr = String(time).trim();
    if (!timeStr || timeStr === 'null' || timeStr === 'undefined' || timeStr === '') return false;
    
    // Check if it's a valid time format (HH:MM:SS or HH:MM)
    const timeParts = timeStr.split(':');
    if (timeParts.length < 2) return false;
    
    const hours = parseInt(timeParts[0], 10);
    const minutes = parseInt(timeParts[1], 10);
    
    // Valid time should have hours 0-23 and minutes 0-59
    if (isNaN(hours) || isNaN(minutes) || hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
      return false;
    }
    
    return true;
  };

  // Helper function to get today's date in the department timezone
  const getTodayInTimezone = (): Date => {
    if (!timezone) {
      // Fallback to local time if timezone not set
      const today = new Date();
      today.setUTCHours(0, 0, 0, 0);
      return today;
    }
    
    // Get current time in the department timezone
    const now = new Date();
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    
    const parts = formatter.formatToParts(now);
    const year = parseInt(parts.find(p => p.type === 'year')?.value || '0', 10);
    const month = parseInt(parts.find(p => p.type === 'month')?.value || '0', 10) - 1; // Month is 0-indexed
    const day = parseInt(parts.find(p => p.type === 'day')?.value || '0', 10);
    
    // Create date at midnight UTC that represents today in the department timezone
    // This ensures we compare UTC dates correctly
    const todayInTimezone = new Date(Date.UTC(year, month, day, 0, 0, 0, 0));
    
    return todayInTimezone;
  };

  // Helper function to compare dates (normalize to start of day)
  const isSameDate = (date1: Date, date2: Date): boolean => {
    const d1 = new Date(date1);
    d1.setUTCHours(0, 0, 0, 0);
    const d2 = new Date(date2);
    d2.setUTCHours(0, 0, 0, 0);
    return d1.getTime() === d2.getTime();
  };

  // Helper function to parse date in department timezone context
  // Since attendance dates are date-only (no time), we normalize to UTC midnight for comparison
  const parseDateInTimezone = (dateStr: string | Date): Date => {
    const dateObj = typeof dateStr === 'string' ? new Date(dateStr) : dateStr;
    
    // Normalize to UTC midnight for consistent date comparison
    // The timezone is already handled in getTodayInTimezone() when comparing with "today"
    const normalized = new Date(dateObj);
    normalized.setUTCHours(0, 0, 0, 0);
    return normalized;
  };

  // Helper function to format date in department timezone
  const formatDateInTimezone = (date: Date | string): string => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const tz = timezone || (dashboardData.employee?.employment?.department?.timezone 
      ? convertToIANATimezone(dashboardData.employee.employment.department.timezone)
      : 'Asia/Bangkok');
    
    try {
      const formatter = new Intl.DateTimeFormat('en-US', {
        timeZone: tz,
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
      return formatter.format(dateObj);
    } catch (error) {
      // Fallback to UTC if timezone fails
      const formatter = new Intl.DateTimeFormat('en-US', {
        timeZone: 'UTC',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
      return formatter.format(dateObj);
    }
  };

  // Get today's attendance status
  const getTodayStatus = () => {
    if (!dashboardData.recentAttendance || dashboardData.recentAttendance.length === 0) {
      return { 
        status: 'Not Clocked In', 
        bgColor: 'bg-gray-100', 
        dotColor: 'bg-gray-400',
        textColor: 'text-gray-600'
      };
    }

    const today = getTodayInTimezone();

    const todayAttendance = dashboardData.recentAttendance.find((attendance: any) => {
      if (!attendance.date) return false;
      const attendanceDate = new Date(attendance.date);
      return isSameDate(attendanceDate, today);
    });

    if (!todayAttendance) {
      return { 
        status: 'Not Clocked In', 
        bgColor: 'bg-gray-100', 
        dotColor: 'bg-gray-400',
        textColor: 'text-gray-600'
      };
    }

    const hasClockIn = isValidTime(todayAttendance.clockIn);
    const hasClockOut = isValidTime(todayAttendance.clockOut);

    if (hasClockIn && hasClockOut) {
      return { 
        status: 'Clocked Out', 
        bgColor: 'bg-green-100', 
        dotColor: 'bg-green-500',
        textColor: 'text-green-600'
      };
    } else if (hasClockIn) {
      return { 
        status: 'Clocked In', 
        bgColor: 'bg-blue-100', 
        dotColor: 'bg-blue-500',
        textColor: 'text-blue-600'
      };
    } else {
      return { 
        status: 'Not Clocked In', 
        bgColor: 'bg-gray-100', 
        dotColor: 'bg-gray-400',
        textColor: 'text-gray-600'
      };
    }
  };

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await getEmployeeDashboard();
      
      // Update timezone from employee's department if available
      if (response.employee?.employment?.department?.timezone) {
        const departmentTimezone = response.employee.employment.department.timezone;
        // Convert to IANA timezone if needed (for calculations)
        const ianaTimezone = convertToIANATimezone(departmentTimezone);
        setTimezone(ianaTimezone);
        // Set timezone offset directly from department timezone (e.g., "GMT+1")
        setTimezoneOffset(departmentTimezone);
      } else {
        // Fallback to default if no department timezone
        const defaultTimezone = 'Asia/Bangkok';
        setTimezone(defaultTimezone);
        setTimezoneOffset("GMT+7");
      }
      
      // Get today in the department timezone for comparison
      const currentTimezone = response.employee?.employment?.department?.timezone 
        ? convertToIANATimezone(response.employee.employment.department.timezone)
        : timezone || 'Asia/Bangkok';
      
      const getTodayInTimezoneLocal = (): Date => {
        const now = new Date();
        const formatter = new Intl.DateTimeFormat('en-US', {
          timeZone: currentTimezone,
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
        });
        
        const parts = formatter.formatToParts(now);
        const year = parseInt(parts.find(p => p.type === 'year')?.value || '0', 10);
        const month = parseInt(parts.find(p => p.type === 'month')?.value || '0', 10) - 1;
        const day = parseInt(parts.find(p => p.type === 'day')?.value || '0', 10);
        
        return new Date(Date.UTC(year, month, day, 0, 0, 0, 0));
      };
      
      const isSameDate = (date1: Date, date2: Date): boolean => {
        const d1 = new Date(date1);
        d1.setUTCHours(0, 0, 0, 0);
        const d2 = new Date(date2);
        d2.setUTCHours(0, 0, 0, 0);
        return d1.getTime() === d2.getTime();
      };
      
      const today = getTodayInTimezoneLocal();
      const todayAttendance = response.recentAttendance?.find((att: any) => {
        if (!att.date) return false;
        const attDate = new Date(att.date);
        return isSameDate(attDate, today);
      });
      
      // Ensure pendingRequests is set correctly
      setDashboardData({
        employee: response.employee,
        leaveBalance: response.leaveBalance || [],
        pendingRequests: response.pendingRequests ?? 0,
        recentAttendance: response.recentAttendance || [],
      });
    } catch (err: any) {
      setError(handleApiError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleClockIn = async () => {
    try {
      setLoading(true);
      setError("");
      await clockIn();
    } catch (err: any) {
      setError(handleApiError(err));
    } finally {
      setLoading(false);
      // Always refresh dashboard data after clock in attempt
      await fetchDashboardData();
    }
  };

  const handleClockOut = async (e?: React.MouseEvent) => {
    // Prevent any default behavior
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    
    try {
      setLoading(true);
      setError("");
      await clockOut();
      // Refresh dashboard data to show updated status
      await fetchDashboardData();
    } catch (err: any) {
      const errorMessage = handleApiError(err);
      setError(errorMessage);
      // Always refresh dashboard data even on error to get current state
      // This ensures UI shows correct state even if clock out was already done
      try {
        await fetchDashboardData();
      } catch (refreshErr) {
        // Ignore refresh errors
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      // Ignore logout errors
    }
    router.push("/employee/login");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-orange-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-100 fixed top-0 left-0 right-0 z-30">
        <div className="px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                {isSidebarOpen ? (
                  <X className="h-6 w-6 text-gray-600" />
                ) : (
                  <Menu className="h-6 w-6 text-gray-600" />
                )}
              </button>
              <div className="flex items-center space-x-3">
                <div className="bg-primary-600 p-2 rounded-lg">
                  <Building2 className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">iHub Agency</h1>
                  <p className="text-sm text-gray-700">Employee Portal</p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold text-gray-900">
                  {dashboardData.employee?.email || 'Employee'}
                </p>
                <p className="text-xs text-gray-700">Employee</p>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 text-gray-600 hover:text-primary-600 transition-colors px-4 py-2 rounded-lg hover:bg-gray-100"
              >
                <LogOut className="h-5 w-5" />
                <span className="font-semibold hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-black/50 z-10 lg:hidden"
        ></div>
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-[73px] bottom-0 bg-white border-r border-gray-200 z-20 overflow-hidden shadow-xl lg:shadow-none transition-all duration-300 ${
          isSidebarOpen
            ? "translate-x-0 w-64"
            : "-translate-x-full lg:translate-x-0 lg:w-0"
        }`}
      >
        <nav className="p-4 space-y-2">
          <Link
            href="/employee/dashboard"
            onClick={() => {
              if (window.innerWidth < 1024) {
                setIsSidebarOpen(false);
              }
            }}
            className="flex items-center justify-between px-4 py-3 rounded-lg transition-all duration-200 bg-primary-600 text-white shadow-lg"
          >
            <div className="flex items-center space-x-3">
              <LayoutDashboard className="h-5 w-5 text-white" />
              <span className="font-semibold whitespace-nowrap">Dashboard</span>
            </div>
          </Link>
          <Link
            href="/employee/history"
            onClick={() => {
              if (window.innerWidth < 1024) {
                setIsSidebarOpen(false);
              }
            }}
            className="flex items-center justify-between px-4 py-3 rounded-lg transition-all duration-200 text-gray-700 hover:bg-primary-50 hover:text-primary-600"
          >
            <div className="flex items-center space-x-3">
              <History className="h-5 w-5" />
              <span className="font-semibold whitespace-nowrap">
                Attendance History
              </span>
            </div>
          </Link>
          <Link
            href="/employee/leave"
            onClick={() => {
              if (window.innerWidth < 1024) {
                setIsSidebarOpen(false);
              }
            }}
            className="flex items-center justify-between px-4 py-3 rounded-lg transition-all duration-200 text-gray-700 hover:bg-primary-50 hover:text-primary-600"
          >
            <div className="flex items-center space-x-3">
              <CalendarIcon className="h-5 w-5" />
              <span className="font-semibold whitespace-nowrap">
                Leave Request
              </span>
            </div>
          </Link>
          <a
            href="#"
            onClick={() => {
              if (window.innerWidth < 1024) {
                setIsSidebarOpen(false);
              }
            }}
            className="flex items-center justify-between px-4 py-3 rounded-lg transition-all duration-200 text-gray-400 cursor-not-allowed"
          >
            <div className="flex items-center space-x-3">
              <FileText className="h-5 w-5" />
              <span className="font-semibold whitespace-nowrap">Documents</span>
            </div>
            <span className="text-xs bg-gray-200 text-gray-600 px-2 py-1 rounded-full">
              Soon
            </span>
          </a>
          <Link
            href="/employee/profile"
            onClick={() => {
              if (window.innerWidth < 1024) {
                setIsSidebarOpen(false);
              }
            }}
            className="flex items-center justify-between px-4 py-3 rounded-lg transition-all duration-200 text-gray-700 hover:bg-primary-50 hover:text-primary-600"
          >
            <div className="flex items-center space-x-3">
              <User className="h-5 w-5" />
              <span className="font-semibold whitespace-nowrap">My Profile</span>
            </div>
          </Link>
        </nav>
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 bg-gradient-to-r from-primary-50 to-orange-50">
          <div className="text-center">
            <p className="text-sm font-semibold text-gray-900">Employee Panel</p>
            <p className="text-xs text-gray-600">Quick Access Portal</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main
        className={`pt-[73px] transition-all duration-300 ml-0 ${
          isSidebarOpen ? "lg:ml-64" : "lg:ml-0"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Error Display */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
          )}
          
          {/* Dashboard Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
                {loading ? (
                  <p className="text-gray-600">Loading...</p>
                ) : (
                  <>
                    <p className="text-gray-600">
                      Welcome back, {dashboardData.employee?.accountDetail?.fullName || dashboardData.employee?.email || 'Employee'}
                    </p>
                    <p className="text-sm text-gray-700 mt-1">
                      Department: {dashboardData.employee?.employment?.department?.name || 'N/A'}
                </p>
                  </>
                )}
              </div>
              <div className="text-right">
                <div className="flex items-center justify-end gap-2 mb-1">
                  <Globe className="h-4 w-4 text-gray-700" />
                  <p className="text-xs text-gray-700">{timezoneOffset || '--'}</p>
                </div>
                <p className="text-sm text-gray-600">{currentDate || '--'}</p>
                <p className="text-2xl font-bold text-primary-600">{currentTime || '--'}</p>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <div className="rounded-xl p-6 shadow-sm text-center bg-gradient-to-br from-primary-500 to-primary-600 text-white">
              <Clock className="h-10 w-10 mx-auto mb-3" />
              <p className="text-primary-100 text-sm mb-1">Current Time</p>
              <p className="text-2xl font-bold">{currentTime || '--'}</p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm text-center border-2 border-orange-100">
              <CalendarIcon className="h-10 w-10 text-orange-600 mx-auto mb-3" />
              <p className="text-sm text-gray-600 mb-1">Hours This Week</p>
              <p className="text-2xl font-bold text-orange-600">
                {loading ? '...' : calculateHoursThisWeek().toFixed(1)}
              </p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm text-center border-2 border-green-100">
              <CircleCheckBig className="h-10 w-10 text-green-600 mx-auto mb-3" />
              <p className="text-sm text-gray-600 mb-1">Pending Requests</p>
              <p className="text-2xl font-bold text-green-600">
                {loading ? '...' : (dashboardData.pendingRequests || 0)}
              </p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm text-center border-2 border-gray-200 relative overflow-hidden">
              <div className="relative z-10">
                <p className="text-sm text-gray-600 mb-3 font-semibold">Status</p>
                <div className="flex items-center justify-center">
                  <div className="text-center">
                    {loading ? (
                      <p className="text-sm text-gray-700">Loading...</p>
                    ) : (() => {
                      const todayStatus = getTodayStatus();
                      return (
                        <>
                          <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full ${todayStatus.bgColor} mb-2`}>
                            <div className={`w-3 h-3 rounded-full ${todayStatus.dotColor}`}></div>
                    </div>
                          <p className={`text-sm font-bold ${todayStatus.textColor}`}>
                            {todayStatus.status}
                    </p>
                        </>
                      );
                    })()}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content Grid */}
          <div className="grid lg:grid-cols-3 gap-8 mb-8">
            {/* Clock In/Out Section */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-xl p-6 shadow-sm h-full">
                <h2 className="text-xl font-bold text-gray-900 mb-6">
                  Clock In / Out
                </h2>
                <div className="space-y-6">
                  <div className="text-center bg-orange-50 rounded-lg py-8">
                    <Clock className="h-16 w-16 text-orange-600 mx-auto mb-4" />
                    <p className="text-sm text-gray-600 mb-2">Current Date</p>
                    <p className="text-2xl font-bold text-gray-900">{currentDate || '--'}</p>
                  </div>
                  {loading ? (
                    <div className="text-center py-4">
                      <p className="text-gray-500">Loading...</p>
                    </div>
                  ) : (() => {
                    const todayStatus = getTodayStatus();
                    const today = getTodayInTimezone();

                    const todayAttendance = dashboardData.recentAttendance?.find((attendance: any) => {
                      if (!attendance.date) return false;
                      const attendanceDate = attendance.date;
                      return isSameDate(attendanceDate, today);
                    });

                    const hasClockIn = isValidTime(todayAttendance?.clockIn);
                    const hasClockOut = isValidTime(todayAttendance?.clockOut);
                    
                    // Format clock in/out times (remove seconds if present)
                    const formatTime = (timeStr: string | null | undefined): string => {
                      if (!timeStr || !isValidTime(timeStr)) return '';
                      const parts = String(timeStr).trim().split(':');
                      if (parts.length >= 2) {
                        return `${parts[0]}:${parts[1]}`;
                      }
                      return timeStr;
                    };
                    
                    const clockInTime = formatTime(todayAttendance?.clockIn);
                    const clockOutTime = formatTime(todayAttendance?.clockOut);

                    // Check if clock-in is available based on department work hours
                    // Clock-in window: 30 min before start time until late_threshold minutes after start time
                    const getClockInAvailability = () => {
                      // Get department start time and late threshold from department table
                      const departmentStartTime = dashboardData.employee?.employment?.department?.startTime || '09:00:00';
                      const lateThreshold = dashboardData.employee?.employment?.department?.lateThreshold || 15; // minutes
                      
                      // Parse start time
                      const startParts = String(departmentStartTime).split(':');
                      const startHour = parseInt(startParts[0] || '9', 10);
                      const startMinute = parseInt(startParts[1] || '0', 10);
                      
                      // Calculate available time (30 minutes before start) - window opens here
                      let availableHour = startHour;
                      let availableMinute = startMinute - 30;
                      
                      if (availableMinute < 0) {
                        availableHour -= 1;
                        availableMinute += 60;
                      }
                      
                      // Calculate closing time (late_threshold minutes after start) - window closes here
                      let closingHour = startHour;
                      let closingMinute = startMinute + lateThreshold;
                      
                      if (closingMinute >= 60) {
                        closingHour += Math.floor(closingMinute / 60);
                        closingMinute = closingMinute % 60;
                      }
                      
                      const availableTime = `${availableHour.toString().padStart(2, '0')}:${availableMinute.toString().padStart(2, '0')}`;
                      const startTimeFormatted = `${startHour.toString().padStart(2, '0')}:${startMinute.toString().padStart(2, '0')}:${startParts[2] || '00'}`;
                      const closingTimeFormatted = `${closingHour.toString().padStart(2, '0')}:${closingMinute.toString().padStart(2, '0')}`;
                      
                      // Get current time in department timezone
                      const now = new Date();
                      const deptTimezone = timezone || (dashboardData.employee?.employment?.department?.timezone 
                        ? convertToIANATimezone(dashboardData.employee.employment.department.timezone)
                        : 'Asia/Bangkok');
                      
                      const timeFormatter = new Intl.DateTimeFormat('en-US', {
                        timeZone: deptTimezone,
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                        hour12: false,
                      });
                      
                      const timeParts = timeFormatter.formatToParts(now);
                      const currentHour = parseInt(timeParts.find(p => p.type === 'hour')?.value || '0', 10);
                      const currentMinute = parseInt(timeParts.find(p => p.type === 'minute')?.value || '0', 10);
                      
                      // Convert times to minutes for comparison
                      const currentTimeMinutes = currentHour * 60 + currentMinute;
                      const availableTimeMinutes = availableHour * 60 + availableMinute;
                      const startTimeMinutes = startHour * 60 + startMinute;
                      const closingTimeMinutes = closingHour * 60 + closingMinute;
                      
                      // Check if current time is:
                      // 1. Before available time (30 min before start) - not available yet
                      // 2. After closing time (late_threshold after start) - window closed
                      // 3. Between available time and closing time - available (on time or late)
                      let isAvailable = false;
                      let message = '';
                      let isOnTime = false;
                      let isLate = false;
                      
                      if (currentTimeMinutes < availableTimeMinutes) {
                        // Before clock-in window opens
                        isAvailable = false;
                        message = `Available from ${availableTime} (30 min before ${startTimeFormatted})`;
                      } else if (currentTimeMinutes > closingTimeMinutes) {
                        // After clock-in window closes (after late_threshold)
                        isAvailable = false;
                        message = `Clock-in window closed (closed at ${closingTimeFormatted}, ${lateThreshold} min after ${startTimeFormatted})`;
                      } else {
                        // Within clock-in window
                        isAvailable = true;
                        
                        // Determine if on time or late
                        if (currentTimeMinutes < startTimeMinutes) {
                          // Before start time (30 min before to start) = on time
                          isOnTime = true;
                          message = 'Ready to clock in (On Time)';
                        } else {
                          // Between start time and late_threshold = late
                          isLate = true;
                          message = 'Ready to clock in (Late)';
                        }
                      }
                      
                      return {
                        isAvailable,
                        availableTime,
                        startTime: startTimeFormatted,
                        closingTime: closingTimeFormatted,
                        lateThreshold,
                        message,
                        isOnTime,
                        isLate,
                      };
                    };
                    
                    const clockInAvailability = getClockInAvailability();

                    if (hasClockIn && hasClockOut) {
                      // Already clocked out
                      return (
                        <div className="space-y-3">
                          <div className="text-center p-4 rounded-lg bg-green-50 border border-green-200">
                            <p className="text-sm font-semibold text-green-700 mb-2">
                              ✓ You have completed your attendance for today
                            </p>
                            <div className="text-xs text-green-600 space-y-1">
                              <p>Clock In: <span className="font-semibold">{clockInTime}</span></p>
                              <p>Clock Out: <span className="font-semibold">{clockOutTime}</span></p>
                            </div>
                    </div>
                    <button
                      className="w-full py-4 text-lg flex items-center justify-center space-x-2 rounded-lg font-semibold transition-colors bg-gray-300 text-gray-500 cursor-not-allowed"
                      disabled
                          >
                            <CircleCheckBig className="h-6 w-6" />
                            <span>Already Clocked Out</span>
                          </button>
                        </div>
                      );
                    } else if (hasClockIn && !hasClockOut) {
                      // Clocked in but not clocked out
                      return (
                        <div className="space-y-3">
                          <div className="text-center p-4 rounded-lg bg-blue-50 border border-blue-200">
                            <p className="text-sm font-semibold text-blue-700 mb-2">
                              ✓ You are currently clocked in
                            </p>
                            <p className="text-xs text-blue-600">
                              Clock In Time: <span className="font-semibold">{clockInTime}</span>
                            </p>
                          </div>
                          <button
                            type="button"
                            className="w-full py-4 text-lg flex items-center justify-center space-x-2 rounded-lg font-semibold transition-colors bg-red-500 hover:bg-red-600 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleClockOut(e);
                            }}
                            disabled={loading}
                          >
                            <LogOut className="h-6 w-6" />
                            <span>{loading ? 'Processing...' : 'Clock Out'}</span>
                          </button>
                        </div>
                      );
                    } else {
                      // Not clocked in
                      const canClockIn = clockInAvailability.isAvailable;
                      
                      return (
                        <div className="space-y-3">
                          <div className="text-center p-3 rounded-lg bg-yellow-50 border border-yellow-200">
                            <p className="text-sm font-semibold text-yellow-700">
                              {clockInAvailability.message}
                            </p>
                          </div>
                          <button
                            className={`w-full py-4 text-lg flex items-center justify-center space-x-2 rounded-lg font-semibold transition-colors ${
                              canClockIn
                                ? 'bg-green-500 hover:bg-green-600 text-white'
                                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            } disabled:opacity-50 disabled:cursor-not-allowed`}
                            onClick={handleClockIn}
                            disabled={loading || !canClockIn}
                          >
                            <LogIn className="h-6 w-6" />
                            <span>
                              {loading ? 'Processing...' : canClockIn ? 'Clock In' : 'Clock In (Not Available)'}
                            </span>
                          </button>
                        </div>
                      );
                    }
                  })()}
                </div>
              </div>
            </div>

            {/* Recent Activity Section */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl p-6 shadow-sm h-full">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-gray-900">
                    Recent Activity
                  </h2>
                  <button
                    onClick={fetchDashboardData}
                    disabled={loading}
                    className="text-primary-600 hover:text-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    title="Refresh activity"
                  >
                    <RefreshCw className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`} />
                  </button>
                </div>
                <div className="space-y-3">
                  {loading ? (
                    <div className="text-center py-8 text-gray-700">
                      <p className="text-sm">Loading...</p>
                    </div>
                  ) : dashboardData.recentAttendance.length === 0 ? (
                    <div className="text-center py-8 text-gray-700">
                    <Clock className="h-12 w-12 text-gray-300 mx-auto mb-2" />
                    <p className="text-sm">No attendance records yet</p>
                  </div>
                  ) : (
                    dashboardData.recentAttendance.map((attendance: any) => (
                      <div key={attendance.id} className="p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-semibold text-gray-900">
                              {formatDateInTimezone(attendance.date)}
                            </p>
                            <p className="text-xs text-gray-600">
                              {attendance.clockIn ? `In: ${attendance.clockIn}` : 'Not clocked in'}
                              {attendance.clockOut && ` | Out: ${attendance.clockOut}`}
                            </p>
                          </div>
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            attendance.status === 'Present' ? 'bg-green-100 text-green-700' :
                            attendance.status === 'Late' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {attendance.status}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
