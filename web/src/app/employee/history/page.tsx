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
  Calendar as CalendarIcon,
  FileText,
  User,
  Download,
  Filter,
  TrendingUp,
  Clock,
} from "lucide-react";
import { getAttendanceHistory } from "@/lib/api/employee";
import { logout, getCurrentUser } from "@/lib/api/auth";
import { handleApiError } from "@/lib/api";

export default function AttendanceHistory() {
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attendanceHistory, setAttendanceHistory] = useState<any[]>([]);
  const [userEmail, setUserEmail] = useState("");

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
    fetchUserEmail();
  }, []);

  useEffect(() => {
    fetchAttendanceHistory();
  }, [status, startDate, endDate]);

  const fetchUserEmail = async () => {
    try {
      const response = await getCurrentUser();
      setUserEmail(response.user.email);
    } catch (err) {
      console.error('Failed to fetch user email:', err);
    }
  };

  const fetchAttendanceHistory = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await getAttendanceHistory({
        status: status !== 'all' ? status : undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      });
      console.log('Attendance history response:', response);
      setAttendanceHistory(response.attendanceHistory || []);
    } catch (err: any) {
      setError(handleApiError(err));
      console.error('Failed to fetch attendance history:', err);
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

  const handleClearFilters = () => {
    setStartDate("");
    setEndDate("");
    setStatus("all");
  };

  const calculateStats = () => {
    const totalDays = attendanceHistory.length;
    const presentDays = attendanceHistory.filter((a: any) => a.status === 'Present').length;
    const lateDays = attendanceHistory.filter((a: any) => a.status === 'Late').length;
    
    // Calculate total work hours
    let totalHours = 0;
    attendanceHistory.forEach((record: any) => {
      if (record.clockIn && record.clockOut) {
        const [inHours, inMinutes] = record.clockIn.split(':').map(Number);
        const [outHours, outMinutes] = record.clockOut.split(':').map(Number);
        const hours = outHours - inHours + (outMinutes - inMinutes) / 60;
        totalHours += Math.max(0, hours);
      }
    });
    
    // Calculate attendance rate
    const attendanceRate = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 0;
    
    return {
      totalDays,
      attendanceRate,
      lateDays,
      totalHours: Math.round(totalHours * 10) / 10, // Round to 1 decimal
    };
  };

  const handleExportCSV = () => {
    if (attendanceHistory.length === 0) {
      alert('No data to export');
      return;
    }

    // CSV Headers
    const headers = ['Date', 'Clock In', 'Clock Out', 'Status', 'Work Hours', 'Notes'];
    
    // Convert data to CSV rows
    const csvRows = attendanceHistory.map((record: any) => {
      const dateStr = new Date(record.date).toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' });
      
      // Calculate work hours
      let workHours = '-';
      if (record.clockIn && record.clockOut) {
        const [inHours, inMinutes] = record.clockIn.split(':').map(Number);
        const [outHours, outMinutes] = record.clockOut.split(':').map(Number);
        const hours = outHours - inHours + (outMinutes - inMinutes) / 60;
        workHours = Math.max(0, hours).toFixed(1);
      }
      
      // Escape commas and quotes in notes
      const notes = (record.notes || '').replace(/"/g, '""');
      
      return [
        dateStr,
        record.clockIn || '-',
        record.clockOut || '-',
        record.status || 'N/A',
        workHours,
        `"${notes}"`
      ].join(',');
    });

    // Combine headers and rows
    const csvContent = [
      headers.join(','),
      ...csvRows
    ].join('\n');

    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `attendance-history-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Check if date range is set
  const hasDateRange = startDate || endDate;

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
                  {userEmail || 'Employee'}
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
            className="flex items-center justify-between px-4 py-3 rounded-lg transition-all duration-200 text-gray-700 hover:bg-primary-50 hover:text-primary-600"
          >
            <div className="flex items-center space-x-3">
              <LayoutDashboard className="h-5 w-5" />
              <span className="font-semibold whitespace-nowrap">Dashboard</span>
            </div>
          </Link>
          <Link
            href="/employee/history"
            className="flex items-center justify-between px-4 py-3 rounded-lg transition-all duration-200 bg-primary-600 text-white shadow-lg"
          >
            <div className="flex items-center space-x-3">
              <History className="h-5 w-5 text-white" />
              <span className="font-semibold whitespace-nowrap">
                Attendance History
              </span>
            </div>
          </Link>
          <Link
            href="/employee/leave"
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
            className="flex items-center justify-between px-4 py-3 rounded-lg transition-all duration-200 text-gray-600 cursor-not-allowed"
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
            <p className="text-xs text-gray-700">Quick Access Portal</p>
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
          {/* Header Section */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Attendance History
              </h1>
              <p className="text-gray-700">View your complete attendance record</p>
            </div>
            <button
              onClick={handleExportCSV}
              disabled={loading || attendanceHistory.length === 0}
              className="bg-gradient-to-r from-primary-500 to-primary-600 text-white px-6 py-3 rounded-lg font-semibold text-base border-none cursor-pointer transition-all hover:from-primary-600 hover:to-primary-700 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="h-4 w-4" />
              <span>Export CSV</span>
            </button>
          </div>

          {/* Stats Cards */}
          {(() => {
            const stats = calculateStats();
            return (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="bg-white rounded-xl p-6 shadow-sm bg-gradient-to-br from-primary-50 to-orange-50 border-2 border-primary-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-700 mb-1 font-medium">Total Days</p>
                      <p className="text-3xl font-bold text-primary-600">
                        {loading ? '...' : stats.totalDays}
                      </p>
                </div>
                <CalendarIcon className="h-12 w-12 text-primary-300" />
              </div>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm bg-gradient-to-br from-green-50 to-green-100 border-2 border-green-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-700 mb-1 font-medium">Attendance Rate</p>
                      <p className="text-3xl font-bold text-green-600">
                        {loading ? '...' : `${stats.attendanceRate}%`}
                      </p>
                </div>
                <TrendingUp className="h-12 w-12 text-green-300" />
              </div>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm bg-gradient-to-br from-orange-50 to-orange-100 border-2 border-orange-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-700 mb-1 font-medium">Late Arrivals</p>
                      <p className="text-3xl font-bold text-orange-600">
                        {loading ? '...' : stats.lateDays}
                      </p>
                </div>
                <Clock className="h-12 w-12 text-orange-300" />
              </div>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm bg-gradient-to-br from-blue-50 to-blue-100 border-2 border-blue-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-700 mb-1 font-medium">Total Work Hours</p>
                      <p className="text-3xl font-bold text-blue-600">
                        {loading ? '...' : `${stats.totalHours}h`}
                      </p>
                </div>
                <Clock className="h-12 w-12 text-blue-300" />
              </div>
            </div>
          </div>
            );
          })()}

          {/* Filters Section */}
          <div className="bg-white rounded-xl p-6 shadow-sm mb-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-2">
                <Filter className="h-5 w-5 text-gray-700" />
                <h2 className="text-lg font-bold text-gray-900">Filters</h2>
              </div>
              <button
                onClick={handleClearFilters}
                className="px-4 py-2 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-colors font-semibold text-sm flex items-center space-x-2"
              >
                <span>Clear Filters</span>
              </button>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Start Date
                </label>
                <input
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base text-gray-900 transition-all outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 placeholder:text-gray-400"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  End Date
                </label>
                <input
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base text-gray-900 transition-all outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 placeholder:text-gray-400"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Status
                </label>
                <select
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base text-gray-900 transition-all outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="all">All Status</option>
                  <option value="Present">Present</option>
                  <option value="Late">Late</option>
                  <option value="Absent">Absent</option>
                  <option value="On Leave">On Leave</option>
                  <option value="Half-day">Half-day</option>
                </select>
              </div>
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          {/* Attendance Records Section */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-6">
              Attendance Records
            </h2>
            {loading ? (
              <div className="text-center py-12">
                <p className="text-gray-700">Loading attendance records...</p>
              </div>
            ) : attendanceHistory.length === 0 ? (
            <div className="text-center py-12">
                <CalendarIcon className="h-16 w-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-700 mb-2 font-medium">No attendance records found</p>
                <p className="text-sm text-gray-600">
                {hasDateRange ? "Try adjusting your filters" : "Your attendance records will appear here"}
              </p>
            </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Date</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Clock In</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Clock Out</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Work Hours</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendanceHistory.map((record: any) => {
                      // Calculate work hours
                      let workHours = '-';
                      if (record.clockIn && record.clockOut) {
                        const [inHours, inMinutes] = record.clockIn.split(':').map(Number);
                        const [outHours, outMinutes] = record.clockOut.split(':').map(Number);
                        const hours = outHours - inHours + (outMinutes - inMinutes) / 60;
                        workHours = `${Math.max(0, hours).toFixed(1)}h`;
                      }
                      
                      return (
                        <tr key={record.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <span className="font-medium text-gray-900">
                              {new Date(record.date).toLocaleDateString()}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-gray-700">
                            {record.clockIn || '-'}
                          </td>
                          <td className="py-3 px-4 text-gray-700">
                            {record.clockOut || '-'}
                          </td>
                          <td className="py-3 px-4 text-gray-700">
                            {workHours}
                          </td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                              record.status === 'Present' ? 'bg-green-100 text-green-700' :
                              record.status === 'Late' ? 'bg-orange-100 text-orange-700' :
                              record.status === 'Absent' ? 'bg-red-100 text-red-700' :
                              record.status === 'On Leave' ? 'bg-blue-100 text-blue-700' :
                              record.status === 'Half-day' ? 'bg-yellow-100 text-yellow-700' :
                              'bg-gray-100 text-gray-700'
                            }`}>
                              {record.status}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-gray-700">
                            {record.notes || '-'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
