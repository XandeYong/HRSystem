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
  Search,
  Filter,
  Check,
  X as XIcon,
} from "lucide-react";
import { getLeaveRequests, updateLeaveRequestStatus, LeaveRequest } from "@/lib/api/admin";
import { logout } from "@/lib/api/auth";
import { handleApiError } from "@/lib/api";

export default function AdminLeaveRequests() {
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  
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
    // Debounce search to avoid too many API calls
    const timeoutId = setTimeout(() => {
      fetchLeaveRequests();
    }, searchQuery ? 500 : 0);

    return () => clearTimeout(timeoutId);
  }, [statusFilter, searchQuery]);

  const fetchLeaveRequests = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await getLeaveRequests({
        status: statusFilter !== 'All' ? statusFilter : undefined,
        search: searchQuery || undefined,
        page: 1,
        limit: 100,
      });
      setLeaveRequests(response.leaveRequests || []);
      
      // Use stats from API response (totals across all leave requests)
      setStats({
        total: response.stats?.total || 0,
        pending: response.stats?.pending || 0,
        approved: response.stats?.approved || 0,
        rejected: response.stats?.rejected || 0,
      });
    } catch (err: any) {
      setError(handleApiError(err));
      console.error('Failed to fetch leave requests:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: number) => {
    try {
      setError("");
      await updateLeaveRequestStatus(id, 'Approved');
      fetchLeaveRequests(); // Refresh data
    } catch (err: any) {
      setError(handleApiError(err));
    }
  };

  const handleReject = async (id: number) => {
    try {
      setError("");
      await updateLeaveRequestStatus(id, 'Rejected');
      fetchLeaveRequests(); // Refresh data
    } catch (err: any) {
      setError(handleApiError(err));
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
            className="flex items-center justify-between px-2.5 sm:px-3 lg:px-4 py-2 sm:py-2.5 lg:py-3 rounded-lg transition-all duration-200 bg-primary-600 text-white shadow-lg"
          >
            <div className="flex items-center space-x-2 sm:space-x-2.5 lg:space-x-3">
              <Calendar className="h-4 w-4 sm:h-4.5 sm:w-4.5 lg:h-5 lg:w-5 text-white" />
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
          <div className="mb-4 sm:mb-6 lg:mb-8">
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">
              Leave Requests Management
            </h1>
            <p className="text-sm sm:text-base text-gray-600">
              Review and manage employee leave applications
            </p>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="text-center py-8">
              <p className="text-gray-500">Loading leave requests...</p>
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
            <div className="bg-white rounded-xl p-3 sm:p-4 lg:p-6 shadow-sm border border-gray-200">
              <div className="text-center">
                <p className="text-gray-600 text-xs sm:text-sm mb-0.5 sm:mb-1">
                  Total Requests
                </p>
                <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">
                    {stats.total}
                </p>
              </div>
            </div>
            <div className="bg-white rounded-xl p-3 sm:p-4 lg:p-6 shadow-sm border-2 border-yellow-200 bg-yellow-50">
              <div className="text-center">
                <p className="text-yellow-700 text-xs sm:text-sm mb-0.5 sm:mb-1">
                  Pending
                </p>
                <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-yellow-600">
                    {stats.pending}
                </p>
              </div>
            </div>
            <div className="bg-white rounded-xl p-3 sm:p-4 lg:p-6 shadow-sm border-2 border-green-200 bg-green-50">
              <div className="text-center">
                <p className="text-green-700 text-xs sm:text-sm mb-0.5 sm:mb-1">
                  Approved
                </p>
                <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-green-600">
                    {stats.approved}
                </p>
              </div>
            </div>
            <div className="bg-white rounded-xl p-3 sm:p-4 lg:p-6 shadow-sm border-2 border-red-200 bg-red-50">
              <div className="text-center">
                <p className="text-red-700 text-xs sm:text-sm mb-0.5 sm:mb-1">
                  Rejected
                </p>
                <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-red-600">
                    {stats.rejected}
                </p>
                </div>
              </div>
            </div>
          )}

          {/* Filters Card */}
          <div className="bg-white rounded-xl p-3 sm:p-4 lg:p-6 shadow-sm border border-gray-200 mb-4 sm:mb-6 lg:mb-8">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-2.5 sm:left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
                  <input
                    placeholder="Search by employee name or ID..."
                    className="w-full pl-8 sm:pl-10 pr-3 sm:pr-4 py-2 text-sm sm:text-base border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex items-center space-x-2 sm:space-x-2">
                <Filter className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
                <select
                  className="flex-1 sm:flex-initial px-3 sm:px-4 py-2 text-sm sm:text-base border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="All">All Status</option>
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
            </div>
          </div>

          {/* Leave Requests List */}
          {!loading && (
          <div className="space-y-3 sm:space-y-4">
              {leaveRequests.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 text-center py-12">
              <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No leave requests found</p>
            </div>
              ) : (
                leaveRequests
                  .map((request) => (
                    <div key={request.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-lg font-bold text-gray-900">
                              {request.account?.accountDetail?.fullName || request.account?.email || 'Unknown Employee'}
                            </h3>
                            <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              request.status === 'Pending'
                                ? 'bg-yellow-100 text-yellow-700'
                                : request.status === 'Approved'
                                ? 'bg-green-100 text-green-700'
                                : 'bg-red-100 text-red-700'
                            }`}>
                              {request.status}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 mb-1">
                            <strong>Leave Type:</strong> {request.leave?.name || 'N/A'}
                          </p>
                          <p className="text-sm text-gray-600 mb-1">
                            <strong>Dates:</strong> {new Date(request.startDate).toLocaleDateString()} - {new Date(request.endDate).toLocaleDateString()}
                          </p>
                          {request.reason && (
                            <p className="text-sm text-gray-600 mt-2">
                              <strong>Reason:</strong> {request.reason}
                            </p>
                          )}
                        </div>
                        {request.status === 'Pending' && (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleApprove(request.id)}
                              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
                            >
                              <Check className="h-4 w-4" />
                              <span>Approve</span>
                            </button>
                            <button
                              onClick={() => handleReject(request.id)}
                              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center space-x-2"
                            >
                              <XIcon className="h-4 w-4" />
                              <span>Reject</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))
              )}
          </div>
          )}
        </div>
      </main>
    </div>
  );
}

