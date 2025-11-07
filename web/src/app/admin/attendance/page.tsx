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
  Plus,
  Download,
  Search,
  UserPlus,
  Save,
} from "lucide-react";
import { getAttendanceRecords, createAttendanceRecord, getEmployees, Employee, Attendance } from "@/lib/api/admin";
import { logout } from "@/lib/api/auth";
import { handleApiError } from "@/lib/api";

export default function AdminAttendance() {
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [attendanceRecords, setAttendanceRecords] = useState<Attendance[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [stats, setStats] = useState({
    present: 0,
    late: 0,
    absent: 0,
    onLeave: 0,
  });
  const [formData, setFormData] = useState({
    employeeId: "",
    date: new Date().toISOString().split('T')[0],
    clockIn: "",
    clockOut: "",
    status: "Present",
    notes: "",
  });
  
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
    fetchAttendanceData();
  }, [selectedDate]);

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchAttendanceData = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await getAttendanceRecords({
        date: selectedDate,
        page: 1,
        limit: 100,
      });
      
      const records = response.attendance || [];
      setAttendanceRecords(records);
      
      // Calculate stats
      const present = records.filter((a: Attendance) => a.status === 'Present').length || 0;
      const late = records.filter((a: Attendance) => a.status === 'Late').length || 0;
      const absent = records.filter((a: Attendance) => a.status === 'Absent').length || 0;
      const onLeave = records.filter((a: Attendance) => a.status === 'On Leave').length || 0;
      setStats({ present, late, absent, onLeave });
    } catch (err: any) {
      setError(handleApiError(err));
      console.error('Failed to fetch attendance:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployees = async () => {
    try {
      const response = await getEmployees({ limit: 1000 });
      setEmployees(response.employees || []);
    } catch (err: any) {
      console.error('Failed to fetch employees:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError("");
      await createAttendanceRecord({
        accountId: parseInt(formData.employeeId),
        date: formData.date,
        clockIn: formData.clockIn || undefined,
        clockOut: formData.clockOut || undefined,
        status: formData.status,
        notes: formData.notes || undefined,
      });
    // Reset form and close modal
    setFormData({
      employeeId: "",
        date: new Date().toISOString().split('T')[0],
      clockIn: "",
      clockOut: "",
      status: "Present",
      notes: "",
    });
    setIsModalOpen(false);
      fetchAttendanceData(); // Refresh data
    } catch (err: any) {
      setError(handleApiError(err));
    }
  };

  const handleCancel = () => {
    setFormData({
      employeeId: "",
      date: new Date().toISOString().split('T')[0],
      clockIn: "",
      clockOut: "",
      status: "Present",
      notes: "",
    });
    setIsModalOpen(false);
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

  const handleExport = () => {
    // Filter records based on search query
    const filteredRecords = attendanceRecords.filter(record => {
      if (!searchQuery) return true;
      const name = record.account?.accountDetail?.fullName || '';
      const email = record.account?.email || '';
      return name.toLowerCase().includes(searchQuery.toLowerCase()) ||
             email.toLowerCase().includes(searchQuery.toLowerCase());
    });

    // Create CSV content
    const headers = ['Employee Name', 'Email', 'Employee ID', 'Department', 'Date', 'Clock In', 'Clock Out', 'Status', 'Notes'];
    const rows = filteredRecords.map(record => {
      const employeeName = record.account?.accountDetail?.fullName || 'N/A';
      const email = record.account?.email || 'N/A';
      const employeeId = record.account?.employment?.employeeId || record.account?.employeeId || 'N/A';
      const department = record.account?.employment?.department?.name || 'No Department';
      const date = record.date || 'N/A';
      const clockIn = record.clockIn || 'N/A';
      const clockOut = record.clockOut || 'N/A';
      const status = record.status || 'N/A';
      const notes = record.notes || '';

      // Escape commas and quotes in CSV
      const escapeCSV = (value: string) => {
        if (value.includes(',') || value.includes('"') || value.includes('\n')) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value;
      };

      return [
        escapeCSV(employeeName),
        escapeCSV(email),
        escapeCSV(employeeId),
        escapeCSV(department),
        escapeCSV(date),
        escapeCSV(clockIn),
        escapeCSV(clockOut),
        escapeCSV(status),
        escapeCSV(notes)
      ].join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');

    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `attendance_${selectedDate.replace(/-/g, '_')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
            className="flex items-center justify-between px-2.5 sm:px-3 lg:px-4 py-2 sm:py-2.5 lg:py-3 rounded-lg transition-all duration-200 text-gray-700 hover:bg-primary-50 hover:text-primary-600"
          >
            <div className="flex items-center space-x-2 sm:space-x-2.5 lg:space-x-3">
              <LayoutDashboard className="h-4 w-4 sm:h-4.5 sm:w-4.5 lg:h-5 lg:w-5" />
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
            className="flex items-center justify-between px-2.5 sm:px-3 lg:px-4 py-2 sm:py-2.5 lg:py-3 rounded-lg transition-all duration-200 bg-primary-600 text-white shadow-lg"
          >
            <div className="flex items-center space-x-2 sm:space-x-2.5 lg:space-x-3">
              <Clock className="h-4 w-4 sm:h-4.5 sm:w-4.5 lg:h-5 lg:w-5 text-white" />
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
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 mb-4 sm:mb-6 lg:mb-8">
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">
              Attendance Records
            </h1>
            <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
              <button
                onClick={() => setIsModalOpen(true)}
                className="bg-gradient-to-r from-primary-500 to-primary-600 text-white px-6 py-3 rounded-lg font-semibold text-sm sm:text-base border-none cursor-pointer transition-all hover:from-primary-600 hover:to-primary-700 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 flex items-center justify-center space-x-1.5 sm:space-x-2 flex-1 sm:flex-initial h-9 sm:h-10 lg:h-12"
              >
                <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                <span>Add Record</span>
              </button>
              <button 
                onClick={handleExport}
                disabled={loading || attendanceRecords.length === 0}
                className="border-2 border-primary-600 bg-white text-primary-600 px-6 py-3 rounded-lg font-semibold text-sm sm:text-base transition-all hover:bg-gray-50 hover:border-primary-700 flex items-center justify-center space-x-1.5 sm:space-x-2 flex-1 sm:flex-initial h-9 sm:h-10 lg:h-12 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Download className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">Export</span>
              </button>
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="text-center py-8">
              <p className="text-gray-500">Loading attendance data...</p>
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
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3 lg:gap-6 mb-4 sm:mb-6 lg:mb-8">
            <div className="bg-white rounded-xl p-3 sm:p-4 lg:p-6 bg-gradient-to-br from-green-500 to-green-600 text-white shadow-sm border border-gray-200">
              <div className="text-center">
                <p className="text-green-100 text-xs sm:text-sm mb-0.5 sm:mb-1">
                  Present Today
                </p>
                  <p className="text-xl sm:text-2xl lg:text-3xl font-bold">{stats.present}</p>
              </div>
            </div>
            <div className="bg-white rounded-xl p-3 sm:p-4 lg:p-6 bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-sm border border-gray-200">
              <div className="text-center">
                <p className="text-orange-100 text-xs sm:text-sm mb-0.5 sm:mb-1">
                  Late Arrivals
                </p>
                  <p className="text-xl sm:text-2xl lg:text-3xl font-bold">{stats.late}</p>
              </div>
            </div>
            <div className="bg-white rounded-xl p-3 sm:p-4 lg:p-6 bg-gradient-to-br from-red-500 to-red-600 text-white shadow-sm border border-gray-200">
              <div className="text-center">
                <p className="text-red-100 text-xs sm:text-sm mb-0.5 sm:mb-1">
                  Absent
                </p>
                  <p className="text-xl sm:text-2xl lg:text-3xl font-bold">{stats.absent}</p>
              </div>
            </div>
            <div className="bg-white rounded-xl p-3 sm:p-4 lg:p-6 bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-sm border border-gray-200">
              <div className="text-center">
                <p className="text-blue-100 text-xs sm:text-sm mb-0.5 sm:mb-1">
                  On Leave
                </p>
                  <p className="text-xl sm:text-2xl lg:text-3xl font-bold">{stats.onLeave}</p>
                </div>
              </div>
            </div>
          )}

          {/* Attendance List Card */}
          <div className="bg-white rounded-xl p-3 sm:p-4 lg:p-6 shadow-sm border border-gray-200">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 mb-4 sm:mb-6">
              <h2 className="text-base sm:text-lg lg:text-xl font-bold text-gray-900 flex items-center space-x-2">
                <Clock className="h-5 w-5 sm:h-6 sm:w-6 text-primary-600" />
                <span>Attendance List</span>
              </h2>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 w-full sm:w-auto">
                <div className="relative">
                  <Calendar className="absolute left-2.5 sm:left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
                  <input
                    className="pl-8 sm:pl-10 pr-3 sm:pr-4 py-2 text-sm sm:text-base border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors w-full sm:w-auto text-gray-900"
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                  />
                </div>
                <div className="relative flex-1 sm:flex-initial sm:w-48 lg:w-64">
                  <Search className="absolute left-2.5 sm:left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
                  <input
                    placeholder="Search employee..."
                    className="w-full pl-8 sm:pl-10 pr-3 sm:pr-4 py-2 text-sm sm:text-base border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Attendance List */}
            {!loading && (
              <>
                {attendanceRecords.length === 0 ? (
            <div className="text-center py-8 sm:py-12">
              <Clock className="h-10 w-10 sm:h-12 sm:w-12 text-gray-400 mx-auto mb-2 sm:mb-3" />
              <p className="text-sm sm:text-base text-gray-500 mb-3 sm:mb-4">
                No attendance records found for this date
              </p>
              <button
                onClick={() => setIsModalOpen(true)}
                className="bg-gradient-to-r from-primary-500 to-primary-600 text-white px-6 py-3 rounded-lg font-semibold text-sm sm:text-base border-none cursor-pointer transition-all hover:from-primary-600 hover:to-primary-700 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 inline-flex items-center space-x-2"
              >
                <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                <span>Add First Record</span>
              </button>
            </div>
                ) : (
                  <div className="space-y-3">
                    {attendanceRecords
                      .filter(record => {
                        if (!searchQuery) return true;
                        const name = record.account?.accountDetail?.fullName || '';
                        const email = record.account?.email || '';
                        return name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                               email.toLowerCase().includes(searchQuery.toLowerCase());
                      })
                      .map((record) => (
                        <div
                          key={record.id}
                          className="border border-gray-200 rounded-lg p-3 sm:p-4 hover:bg-gray-50 transition-colors"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <p className="font-semibold text-gray-900 text-sm sm:text-base">
                                {record.account?.accountDetail?.fullName || record.account?.email || 'Unknown Employee'}
                              </p>
                              <p className="text-xs sm:text-sm text-gray-600 mt-1">
                                {record.account?.employment?.department?.name || 'No Department'}
                              </p>
                              <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                                {record.clockIn && (
                                  <span>Clock In: {record.clockIn}</span>
                                )}
                                {record.clockOut && (
                                  <span>Clock Out: {record.clockOut}</span>
                                )}
                              </div>
                              {record.notes && (
                                <p className="text-xs text-gray-500 mt-2">Notes: {record.notes}</p>
                              )}
                            </div>
                            <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              record.status === 'Present' 
                                ? 'bg-green-100 text-green-700'
                                : record.status === 'Late'
                                ? 'bg-orange-100 text-orange-700'
                                : record.status === 'Absent'
                                ? 'bg-red-100 text-red-700'
                                : 'bg-gray-100 text-gray-700'
                            }`}>
                              {record.status}
                            </span>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </main>

      {/* Add Attendance Record Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-3 sm:p-4">
          <div className="bg-white rounded-lg sm:rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white border-b border-gray-100 px-3 sm:px-4 lg:px-6 py-3 sm:py-4 flex items-center justify-between">
              <h2 className="text-base sm:text-lg lg:text-xl font-bold text-gray-900 flex items-center space-x-2">
                <UserPlus className="h-5 w-5 sm:h-6 sm:w-6 text-primary-600" />
                <span className="hidden sm:inline">Create Attendance Record</span>
                <span className="sm:hidden">Create Record</span>
              </h2>
              <button
                onClick={handleCancel}
                className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="h-5 w-5 sm:h-6 sm:w-6 text-gray-500" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="p-3 sm:p-4 lg:p-6 space-y-3 sm:space-y-4">
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                  Select Employee <span className="text-red-500">*</span>
                </label>
                <select
                  className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                  required
                  value={formData.employeeId}
                  onChange={(e) =>
                    setFormData({ ...formData, employeeId: e.target.value })
                  }
                >
                  <option value="">Choose an employee...</option>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.accountDetail?.fullName || emp.email} ({emp.employment?.employeeId || emp.employeeId || 'N/A'}) - {emp.employment?.department?.name || 'No Department'}
                  </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                  Date <span className="text-red-500">*</span>
                </label>
                <input
                  className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                  required
                  type="date"
                  value={formData.date}
                  onChange={(e) =>
                    setFormData({ ...formData, date: e.target.value })
                  }
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                    Clock In <span className="text-red-500">*</span>
                  </label>
                  <input
                    className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                    required
                    type="time"
                    value={formData.clockIn}
                    onChange={(e) =>
                      setFormData({ ...formData, clockIn: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                    Clock Out
                  </label>
                  <input
                    className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                    type="time"
                    value={formData.clockOut}
                    onChange={(e) =>
                      setFormData({ ...formData, clockOut: e.target.value })
                    }
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                  Status <span className="text-red-500">*</span>
                </label>
                <select
                  className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                  required
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({ ...formData, status: e.target.value })
                  }
                >
                  <option value="Present">Present</option>
                  <option value="Late">Late</option>
                  <option value="Absent">Absent</option>
                  <option value="On Leave">On Leave</option>
                  <option value="Half-day">Half-day</option>
                  <option value="Remote">Remote</option>
                </select>
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                  Notes
                </label>
                <textarea
                  rows={3}
                  className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900 resize-none"
                  placeholder="Additional notes..."
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                />
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 pt-2 sm:pt-4">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="flex-1 px-4 py-2 sm:py-2.5 text-sm border-2 border-gray-200 rounded-lg hover:border-gray-300 transition-colors font-semibold order-2 sm:order-1 text-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-primary-600 text-white hover:bg-primary-700 rounded-lg flex items-center justify-center space-x-2 py-2 sm:py-2.5 text-sm transition-colors font-semibold order-1 sm:order-2"
                >
                  <Save className="h-4 w-4 sm:h-5 sm:w-5" />
                  <span>Create Record</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

