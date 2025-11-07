"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  X,
  Menu,
  Shield,
  LogOut,
  LayoutDashboard,
  Users,
  Building2,
  Clock,
  Calendar,
  ClipboardList,
  FileText,
  Settings,
  TrendingUp,
} from "lucide-react";
import { getDashboardStats, getLeaveRequests, getTodayClockInStatus, getWeeklyOverview, Attendance } from "@/lib/api/admin";
import { logout } from "@/lib/api/auth";
import { handleApiError } from "@/lib/api";

interface DashboardStats {
  totalEmployees: number;
  activeEmployees: number;
  pendingLeaveRequests: number;
  todayAttendance: number;
}

interface LeaveRequest {
  id: number;
  startDate: string;
  endDate: string;
  reason: string;
  status: string;
  account?: {
    accountDetail?: {
      fullName?: string;
    };
  };
  leave?: {
    name?: string;
  };
}

export default function AdminDashboard() {
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [stats, setStats] = useState<DashboardStats>({
    totalEmployees: 0,
    activeEmployees: 0,
    pendingLeaveRequests: 0,
    todayAttendance: 0,
  });
  const [pendingLeaves, setPendingLeaves] = useState<LeaveRequest[]>([]);
  const [upcomingLeaves, setUpcomingLeaves] = useState<LeaveRequest[]>([]);
  const [todayAttendances, setTodayAttendances] = useState<Attendance[]>([]);
  const [weeklyOverview, setWeeklyOverview] = useState({
    totalWorkHours: 0,
    attendanceRate: 0,
    lateArrivals: 0,
    departmentBreakdown: [] as Array<{ name: string; employeeCount: number; attendanceCount: number }>,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      // Fetch all dashboard data in parallel
      const [
        statsData,
        pendingResponse,
        todayClockInResponse,
        weeklyOverviewResponse,
      ] = await Promise.all([
        getDashboardStats(),
        getLeaveRequests({ status: 'Pending', limit: 5 }),
        getTodayClockInStatus(),
        getWeeklyOverview(),
      ]);

      setStats(statsData);
      setPendingLeaves(pendingResponse.leaveRequests || []);
      setTodayAttendances(todayClockInResponse.attendances || []);

      // Fetch upcoming leaves (next 7 days)
      const today = new Date();
      const nextWeek = new Date();
      nextWeek.setDate(today.getDate() + 7);
      
      const upcomingResponse = await getLeaveRequests({
        status: 'Approved',
        startDate: today.toISOString().split('T')[0],
        endDate: nextWeek.toISOString().split('T')[0],
        limit: 5,
      });
      setUpcomingLeaves(upcomingResponse.leaveRequests || []);

      // Set weekly overview data
      setWeeklyOverview(weeklyOverviewResponse);

    } catch (err: any) {
      const errorMessage = handleApiError(err);
      setError(errorMessage);
      console.error('Failed to fetch dashboard data:', {
        error: err,
        message: errorMessage,
        response: err?.response,
        status: err?.status,
        stack: err?.stack,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      router.push("/admin/login");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-orange-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-100 fixed top-0 left-0 right-0 z-30">
        <div className="px-3 sm:px-4 lg:px-6 py-2.5 sm:py-3 lg:py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 sm:space-x-3 lg:space-x-4">
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                {isSidebarOpen ? (
                  <X className="h-5 w-5 sm:h-6 sm:w-6 text-gray-600" />
                ) : (
                  <Menu className="h-5 w-5 sm:h-6 sm:w-6 text-gray-600" />
                )}
              </button>
              <div className="flex items-center space-x-2 sm:space-x-3">
                <div className="bg-primary-600 p-1.5 sm:p-2 rounded-lg">
                  <Shield className="h-4 w-4 sm:h-5 sm:w-5 lg:h-6 lg:w-6 text-white" />
                </div>
                <div className="hidden sm:block">
                  <h1 className="text-base sm:text-lg lg:text-xl font-bold text-gray-900">
                    iHub Agency
                  </h1>
                  <p className="text-xs sm:text-sm text-gray-500 hidden md:block">
                    HR Management System
                  </p>
                </div>
                <div className="block sm:hidden">
                  <h1 className="text-sm font-bold text-gray-900">iHub HR</h1>
                </div>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center space-x-1.5 sm:space-x-2 text-gray-600 hover:text-primary-600 transition-colors px-2 sm:px-3 lg:px-4 py-1.5 sm:py-2 rounded-lg hover:bg-gray-100"
            >
              <LogOut className="h-4 w-4 sm:h-5 sm:w-5" />
              <span className="text-xs sm:text-sm lg:text-base font-semibold hidden sm:inline">
                Logout
              </span>
            </button>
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
        className={`fixed left-0 top-0 bottom-0 bg-white border-r border-gray-200 z-20 overflow-hidden shadow-xl lg:shadow-none pt-[57px] sm:pt-[65px] lg:pt-[73px] transition-all duration-300 ${
          isSidebarOpen
            ? "translate-x-0 w-56 sm:w-64"
            : "-translate-x-full lg:translate-x-0 lg:w-0"
        }`}
      >
        <nav className="p-2 sm:p-3 lg:p-4 space-y-1 sm:space-y-1.5 lg:space-y-2">
          <Link
            href="/admin/dashboard"
            onClick={() => {
              if (window.innerWidth < 1024) {
                setIsSidebarOpen(false);
              }
            }}
            className="flex items-center justify-between px-2.5 sm:px-3 lg:px-4 py-2 sm:py-2.5 lg:py-3 rounded-lg transition-all duration-200 bg-primary-600 text-white shadow-lg"
          >
            <div className="flex items-center space-x-2 sm:space-x-2.5 lg:space-x-3">
              <LayoutDashboard className="h-4 w-4 sm:h-4.5 sm:w-4.5 lg:h-5 lg:w-5 text-white" />
              <span className="font-semibold whitespace-nowrap text-xs sm:text-sm lg:text-base">
                Dashboard
              </span>
            </div>
          </Link>
          <Link
            href="/admin/employees"
            onClick={() => {
              if (window.innerWidth < 1024) {
                setIsSidebarOpen(false);
              }
            }}
            className="flex items-center justify-between px-2.5 sm:px-3 lg:px-4 py-2 sm:py-2.5 lg:py-3 rounded-lg transition-all duration-200 text-gray-700 hover:bg-primary-50 hover:text-primary-600"
          >
            <div className="flex items-center space-x-2 sm:space-x-2.5 lg:space-x-3">
              <Users className="h-4 w-4 sm:h-4.5 sm:w-4.5 lg:h-5 lg:w-5" />
              <span className="font-semibold whitespace-nowrap text-xs sm:text-sm lg:text-base">
                Employees
              </span>
            </div>
          </Link>
          <Link
            href="/admin/departments"
            onClick={() => {
              if (window.innerWidth < 1024) {
                setIsSidebarOpen(false);
              }
            }}
            className="flex items-center justify-between px-2.5 sm:px-3 lg:px-4 py-2 sm:py-2.5 lg:py-3 rounded-lg transition-all duration-200 text-gray-700 hover:bg-primary-50 hover:text-primary-600"
          >
            <div className="flex items-center space-x-2 sm:space-x-2.5 lg:space-x-3">
              <Building2 className="h-4 w-4 sm:h-4.5 sm:w-4.5 lg:h-5 lg:w-5" />
              <span className="font-semibold whitespace-nowrap text-xs sm:text-sm lg:text-base">
                Departments
              </span>
            </div>
          </Link>
          <Link
            href="/admin/attendance"
            onClick={() => {
              if (window.innerWidth < 1024) {
                setIsSidebarOpen(false);
              }
            }}
            className="flex items-center justify-between px-2.5 sm:px-3 lg:px-4 py-2 sm:py-2.5 lg:py-3 rounded-lg transition-all duration-200 text-gray-700 hover:bg-primary-50 hover:text-primary-600"
          >
            <div className="flex items-center space-x-2 sm:space-x-2.5 lg:space-x-3">
              <Clock className="h-4 w-4 sm:h-4.5 sm:w-4.5 lg:h-5 lg:w-5" />
              <span className="font-semibold whitespace-nowrap text-xs sm:text-sm lg:text-base">
                Attendance
              </span>
            </div>
          </Link>
          <Link
            href="/admin/leave-requests"
            onClick={() => {
              if (window.innerWidth < 1024) {
                setIsSidebarOpen(false);
              }
            }}
            className="flex items-center justify-between px-2.5 sm:px-3 lg:px-4 py-2 sm:py-2.5 lg:py-3 rounded-lg transition-all duration-200 text-gray-700 hover:bg-primary-50 hover:text-primary-600"
          >
            <div className="flex items-center space-x-2 sm:space-x-2.5 lg:space-x-3">
              <Calendar className="h-4 w-4 sm:h-4.5 sm:w-4.5 lg:h-5 lg:w-5" />
              <span className="font-semibold whitespace-nowrap text-xs sm:text-sm lg:text-base">
                Leave Requests
              </span>
            </div>
          </Link>
          <Link
            href="/admin/leave-policies"
            onClick={() => {
              if (window.innerWidth < 1024) {
                setIsSidebarOpen(false);
              }
            }}
            className="flex items-center justify-between px-2.5 sm:px-3 lg:px-4 py-2 sm:py-2.5 lg:py-3 rounded-lg transition-all duration-200 text-gray-700 hover:bg-primary-50 hover:text-primary-600"
          >
            <div className="flex items-center space-x-2 sm:space-x-2.5 lg:space-x-3">
              <ClipboardList className="h-4 w-4 sm:h-4.5 sm:w-4.5 lg:h-5 lg:w-5" />
              <span className="font-semibold whitespace-nowrap text-xs sm:text-sm lg:text-base">
                Leave Policies
              </span>
            </div>
          </Link>
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              if (window.innerWidth < 1024) {
                setIsSidebarOpen(false);
              }
            }}
            className="flex items-center justify-between px-2.5 sm:px-3 lg:px-4 py-2 sm:py-2.5 lg:py-3 rounded-lg transition-all duration-200 text-gray-400 cursor-not-allowed"
          >
            <div className="flex items-center space-x-2 sm:space-x-2.5 lg:space-x-3">
              <FileText className="h-4 w-4 sm:h-4.5 sm:w-4.5 lg:h-5 lg:w-5" />
              <span className="font-semibold whitespace-nowrap text-xs sm:text-sm lg:text-base">
                Payslips
              </span>
            </div>
            <span className="text-xs bg-gray-200 text-gray-600 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full">
              Soon
            </span>
          </a>
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              if (window.innerWidth < 1024) {
                setIsSidebarOpen(false);
              }
            }}
            className="flex items-center justify-between px-2.5 sm:px-3 lg:px-4 py-2 sm:py-2.5 lg:py-3 rounded-lg transition-all duration-200 text-gray-400 cursor-not-allowed"
          >
            <div className="flex items-center space-x-2 sm:space-x-2.5 lg:space-x-3">
              <FileText className="h-4 w-4 sm:h-4.5 sm:w-4.5 lg:h-5 lg:w-5" />
              <span className="font-semibold whitespace-nowrap text-xs sm:text-sm lg:text-base">
                Reports
              </span>
            </div>
            <span className="text-xs bg-gray-200 text-gray-600 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full">
              Soon
            </span>
          </a>
          <Link
            href="/admin/settings"
            onClick={() => {
              if (window.innerWidth < 1024) {
                setIsSidebarOpen(false);
              }
            }}
            className="flex items-center justify-between px-2.5 sm:px-3 lg:px-4 py-2 sm:py-2.5 lg:py-3 rounded-lg transition-all duration-200 text-gray-700 hover:bg-primary-50 hover:text-primary-600"
          >
            <div className="flex items-center space-x-2 sm:space-x-2.5 lg:space-x-3">
              <Settings className="h-4 w-4 sm:h-4.5 sm:w-4.5 lg:h-5 lg:w-5" />
              <span className="font-semibold whitespace-nowrap text-xs sm:text-sm lg:text-base">
                Settings
              </span>
            </div>
          </Link>
        </nav>
        <div className="absolute bottom-0 left-0 right-0 p-2 sm:p-3 lg:p-4 border-t border-gray-200 bg-gradient-to-r from-primary-50 to-orange-50">
          <div className="text-center">
            <p className="text-xs sm:text-sm font-semibold text-gray-900">
              Admin Panel
            </p>
            <p className="text-xs text-gray-600">v1.0.0</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main
        className={`pt-[57px] sm:pt-[65px] lg:pt-[73px] transition-all duration-300 ml-0 ${
          isSidebarOpen ? "lg:ml-56 xl:ml-64" : "lg:ml-0"
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-4 sm:py-6 lg:py-8">
          {/* Loading State */}
          {loading && (
            <div className="text-center py-8">
              <p className="text-gray-500">Loading dashboard data...</p>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          {/* Stats Cards */}
          {!loading && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 mb-4 sm:mb-6 lg:mb-8">
              <div className="rounded-xl p-3 sm:p-4 lg:p-6 bg-gradient-to-br from-primary-500 to-primary-600 text-white shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-primary-100 text-xs sm:text-sm font-semibold mb-0.5 sm:mb-1">
                      Total Employees
                    </p>
                    <p className="text-xl sm:text-2xl lg:text-3xl font-bold">{stats.totalEmployees}</p>
                  </div>
                  <Users className="h-8 w-8 sm:h-10 sm:w-10 lg:h-12 lg:w-12 text-primary-200" />
                </div>
              </div>
              <div className="rounded-xl p-3 sm:p-4 lg:p-6 bg-gradient-to-br from-green-500 to-green-600 text-white shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-green-100 text-xs sm:text-sm font-semibold mb-0.5 sm:mb-1">
                      Active
                    </p>
                    <p className="text-xl sm:text-2xl lg:text-3xl font-bold">{stats.activeEmployees}</p>
                  </div>
                  <Clock className="h-8 w-8 sm:h-10 sm:w-10 lg:h-12 lg:w-12 text-green-200" />
                </div>
              </div>
              <div className="rounded-xl p-3 sm:p-4 lg:p-6 bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-blue-100 text-xs sm:text-sm font-semibold mb-0.5 sm:mb-1">
                      Pending Requests
                    </p>
                    <p className="text-xl sm:text-2xl lg:text-3xl font-bold">{stats.pendingLeaveRequests}</p>
                  </div>
                  <Calendar className="h-8 w-8 sm:h-10 sm:w-10 lg:h-12 lg:w-12 text-blue-200" />
                </div>
              </div>
              <div className="rounded-xl p-3 sm:p-4 lg:p-6 bg-gradient-to-br from-purple-500 to-purple-600 text-white shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-purple-100 text-xs sm:text-sm font-semibold mb-0.5 sm:mb-1">
                      Today's Attendance
                    </p>
                    <p className="text-xl sm:text-2xl lg:text-3xl font-bold">{stats.todayAttendance}</p>
                  </div>
                  <TrendingUp className="h-8 w-8 sm:h-10 sm:w-10 lg:h-12 lg:w-12 text-purple-200" />
                </div>
              </div>
            </div>
          )}

          {/* Two Column Grid */}
          {!loading && (
            <div className="grid lg:grid-cols-2 gap-3 sm:gap-4 lg:gap-8">
              <div className="bg-white rounded-xl p-3 sm:p-4 lg:p-6 shadow-sm">
                <h2 className="text-base sm:text-lg lg:text-xl font-bold text-gray-900 mb-3 sm:mb-4 lg:mb-6">
                  Pending Leave Requests
                </h2>
                {pendingLeaves.length === 0 ? (
                  <p className="text-gray-500 text-center py-6 sm:py-8 text-sm">
                    No pending leave requests
                  </p>
                ) : (
                  <div className="space-y-3">
                    {pendingLeaves.map((leave) => (
                      <div
                        key={leave.id}
                        className="border border-gray-200 rounded-lg p-3 sm:p-4 hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <p className="font-semibold text-gray-900 text-sm sm:text-base">
                              {leave.account?.accountDetail?.fullName || 'Unknown Employee'}
                            </p>
                            <p className="text-xs sm:text-sm text-gray-600 mt-1">
                              {leave.leave?.name || 'Leave'}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                              {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                            </p>
                          </div>
                          <span className="bg-yellow-100 text-yellow-800 text-xs font-semibold px-2 py-1 rounded-full">
                            Pending
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="bg-white rounded-xl p-3 sm:p-4 lg:p-6 shadow-sm">
                <h2 className="text-base sm:text-lg lg:text-xl font-bold text-gray-900 mb-3 sm:mb-4 lg:mb-6">
                  Upcoming Leaves (Next 7 Days)
                </h2>
                {upcomingLeaves.length === 0 ? (
                  <p className="text-gray-500 text-center py-6 sm:py-8 text-sm">
                    No upcoming leaves
                  </p>
                ) : (
                  <div className="space-y-3">
                    {upcomingLeaves.map((leave) => (
                      <div
                        key={leave.id}
                        className="border border-gray-200 rounded-lg p-3 sm:p-4 hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <p className="font-semibold text-gray-900 text-sm sm:text-base">
                              {leave.account?.accountDetail?.fullName || 'Unknown Employee'}
                            </p>
                            <p className="text-xs sm:text-sm text-gray-600 mt-1">
                              {leave.leave?.name || 'Leave'}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                              {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                            </p>
                          </div>
                          <span className="bg-green-100 text-green-800 text-xs font-semibold px-2 py-1 rounded-full">
                            Approved
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Bottom Grid */}
          <div className="mt-4 sm:mt-6 lg:mt-8 grid lg:grid-cols-2 gap-3 sm:gap-4 lg:gap-8">
            <div className="bg-white rounded-xl p-3 sm:p-4 lg:p-6 shadow-sm">
              <h2 className="text-base sm:text-lg lg:text-xl font-bold text-gray-900 mb-3 sm:mb-4 lg:mb-6">
                Today's Clock-In Status
              </h2>
              {todayAttendances.length === 0 ? (
                <p className="text-gray-500 text-center py-6 sm:py-8 text-sm">
                  No attendance records for today
                </p>
              ) : (
                <div className="space-y-3">
                  {todayAttendances.map((attendance) => (
                    <div
                      key={attendance.id}
                      className="border border-gray-200 rounded-lg p-3 sm:p-4 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900 text-sm sm:text-base">
                            {attendance.account?.accountDetail?.fullName || 'Unknown Employee'}
                          </p>
                          <p className="text-xs sm:text-sm text-gray-600 mt-1">
                            {attendance.account?.employment?.department?.name || 'No Department'}
                          </p>
                          <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                            {attendance.clockIn && (
                              <span>Clock In: {attendance.clockIn}</span>
                            )}
                            {attendance.clockOut && (
                              <span>Clock Out: {attendance.clockOut}</span>
                            )}
                          </div>
                        </div>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          attendance.status === 'Present' 
                            ? 'bg-green-100 text-green-700'
                            : attendance.status === 'Late'
                            ? 'bg-orange-100 text-orange-700'
                            : attendance.status === 'Absent'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}>
                          {attendance.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="bg-white rounded-xl p-3 sm:p-4 lg:p-6 shadow-sm">
              <h2 className="text-base sm:text-lg lg:text-xl font-bold text-gray-900 mb-3 sm:mb-4 lg:mb-6">
                Weekly Overview
              </h2>
              <div className="space-y-3 sm:space-y-4">
                <div className="bg-gradient-to-r from-primary-50 to-orange-50 p-4 sm:p-5 lg:p-6 rounded-lg">
                  <p className="text-gray-600 mb-1 sm:mb-2 text-xs sm:text-sm">
                    Total Work Hours This Week
                  </p>
                  <p className="text-2xl sm:text-3xl lg:text-4xl font-bold text-primary-600">
                    {weeklyOverview.totalWorkHours.toFixed(1)}
                  </p>
                  <p className="text-xs sm:text-sm text-gray-500 mt-0.5 sm:mt-1">
                    Across all employees
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:gap-4">
                  <div className="bg-green-50 p-3 sm:p-4 rounded-lg">
                    <p className="text-green-700 text-xs sm:text-sm font-semibold mb-0.5 sm:mb-1">
                      Attendance Rate
                    </p>
                    <p className="text-xl sm:text-2xl font-bold text-green-900">{weeklyOverview.attendanceRate}%</p>
                  </div>
                  <div className="bg-orange-50 p-3 sm:p-4 rounded-lg">
                    <p className="text-orange-700 text-xs sm:text-sm font-semibold mb-0.5 sm:mb-1">
                      Late Arrivals
                    </p>
                    <p className="text-xl sm:text-2xl font-bold text-orange-900">{weeklyOverview.lateArrivals}</p>
                  </div>
                </div>
                <div className="bg-gray-50 p-3 sm:p-4 rounded-lg">
                  <h3 className="font-semibold text-gray-900 mb-2 sm:mb-3 text-sm sm:text-base">
                    Department Breakdown
                  </h3>
                  {weeklyOverview.departmentBreakdown.length === 0 ? (
                    <p className="text-gray-500 text-xs sm:text-sm text-center py-2">
                      No department data available
                    </p>
                  ) : (
                    <div className="space-y-1.5 sm:space-y-2">
                      {weeklyOverview.departmentBreakdown.map((dept) => (
                        <div key={dept.name} className="flex justify-between text-xs sm:text-sm">
                          <span className="text-gray-600 truncate mr-2">
                            {dept.name}
                          </span>
                          <span className="font-semibold text-gray-900 whitespace-nowrap">
                            {dept.employeeCount} employee{dept.employeeCount !== 1 ? 's' : ''}
                          </span>
                        </div>
                      ))}
                    </div>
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

