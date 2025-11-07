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
  Plus,
  CircleAlert,
  Clock,
  DollarSign,
  CircleX,
  CircleCheckBig,
  AlertCircle,
} from "lucide-react";
import { getLeaveTypes, getLeaveBalance, submitLeaveRequest, getLeaveHistory } from "@/lib/api/employee";
import { logout, getCurrentUser } from "@/lib/api/auth";
import { handleApiError } from "@/lib/api";

export default function EmployeeLeave() {
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [leaveBalances, setLeaveBalances] = useState<any[]>([]);
  const [leaveTypes, setLeaveTypes] = useState<any[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<any[]>([]);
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
    fetchLeaveData();
  }, []);

  const fetchUserEmail = async () => {
    try {
      const response = await getCurrentUser();
      setUserEmail(response.user.email);
    } catch (err) {
      console.error('Failed to fetch user email:', err);
    }
  };

  const fetchLeaveData = async () => {
    try {
      setLoading(true);
      setError("");
      const [typesResponse, balanceResponse, historyResponse] = await Promise.all([
        getLeaveTypes(),
        getLeaveBalance(),
        getLeaveHistory(),
      ]);
      
      console.log('Leave types response:', typesResponse);
      console.log('Leave balance response:', balanceResponse);
      console.log('Leave history response:', historyResponse);
      
      // Map leave types - backend returns 'type' field, not 'name'
      setLeaveTypes(
        (typesResponse.leaveTypes || []).map((lt: any) => ({
          value: lt.id.toString(),
          label: `${lt.type}${lt.description ? ` - ${lt.description}` : ''}`,
          advanceNoticeDays: lt.advanceNoticeDays || 0,
        }))
      );
      
      // Map leave balances - backend returns totalDays, usedDays, remainingDays
      setLeaveBalances(
        (balanceResponse.leaveBalance || []).map((lb: any) => ({
          id: lb.leave?.id || lb.leaveId,
          name: lb.leave?.type || 'Unknown',
          remaining: lb.remainingDays ?? 0,
          total: lb.totalDays ?? 0,
          used: lb.usedDays ?? 0,
        }))
      );
      
      // Set leave requests (limit to recent 10 for the leave page)
      setLeaveRequests((historyResponse.leaveHistory || []).slice(0, 10));
    } catch (err: any) {
      setError(handleApiError(err));
      console.error('Failed to fetch leave data:', err);
    } finally {
      setLoading(false);
    }
  };

  const [formData, setFormData] = useState({
    leave_type_id: "",
    start_date: "",
    end_date: "",
    reason: "",
  });

  const calculatePercentage = (remaining: number, total: number) => {
    return (remaining / total) * 100;
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    // Check if dates meet advance notice requirement
    if (formData.leave_type_id && formData.start_date && !meetsAdvanceNotice()) {
      // Get leave type name
      const leaveType = leaveTypes.find(type => type.value === formData.leave_type_id)?.label.split(" - ")[0] || "This leave type";
      
      // Calculate days before leave starts
      const today = new Date();
      const startDate = new Date(formData.start_date);
      const daysDiff = Math.ceil((startDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      
      // Show alert
      alert(
        `${leaveType} must be applied at least 5 days in advance. You are applying ${daysDiff} day(s) before the leave starts. Please apply earlier or use Emergency Leave for urgent matters.`
      );
      return; // Prevent submission
    }
    
    try {
      setSubmitting(true);
      setError("");
      
      await submitLeaveRequest({
        leaveId: parseInt(formData.leave_type_id),
        startDate: formData.start_date,
        endDate: formData.end_date,
        reason: formData.reason,
      });
      
    setIsModalOpen(false);
    // Reset form
    setFormData({
      leave_type_id: "",
      start_date: "",
      end_date: "",
      reason: "",
    });
      // Refresh leave balance
      fetchLeaveData();
    } catch (err: any) {
      setError(handleApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    setIsModalOpen(false);
    setFormData({
      leave_type_id: "",
      start_date: "",
      end_date: "",
      reason: "",
    });
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      // Ignore logout errors
    }
    router.push("/employee/login");
  };

  // Get minimum date (current date - allow selection from today)
  const getTodayDate = () => {
    const date = new Date();
    return date.toISOString().split("T")[0];
  };

  // Get minimum date for advance notice (5 days from today)
  const getMinDate = () => {
    const date = new Date();
    date.setDate(date.getDate() + 5);
    return date.toISOString().split("T")[0];
  };

  // Calculate total days between start and end date (inclusive)
  const calculateTotalDays = () => {
    if (!formData.start_date || !formData.end_date) {
      return 0;
    }
    const start = new Date(formData.start_date);
    const end = new Date(formData.end_date);
    
    // Check if end date is before start date
    if (end < start) {
      return 0;
    }
    
    // Calculate difference in days (inclusive)
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays;
  };

  // Check if leave type requires advance notice
  const requiresAdvanceNotice = (leaveTypeId: string) => {
    const leaveType = leaveTypes.find(type => type.value === leaveTypeId);
    return leaveType?.advanceNoticeDays && leaveType.advanceNoticeDays > 0;
  };

  // Get advance notice days for a leave type
  const getAdvanceNoticeDays = (leaveTypeId: string) => {
    const leaveType = leaveTypes.find(type => type.value === leaveTypeId);
    return leaveType?.advanceNoticeDays || 0;
  };

  // Check if dates meet advance notice requirement
  const meetsAdvanceNotice = () => {
    if (!formData.leave_type_id || !formData.start_date) {
      return true; // Don't show error if fields are empty
    }
    
    const advanceNoticeDays = getAdvanceNoticeDays(formData.leave_type_id);
    if (advanceNoticeDays === 0) {
      return true; // No advance notice required
    }
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const startDate = new Date(formData.start_date);
    startDate.setHours(0, 0, 0, 0);
    const daysDiff = Math.ceil((startDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    
    return daysDiff >= advanceNoticeDays;
  };

  // Check if form is valid for submission
  const isFormValid = () => {
    if (!formData.leave_type_id || !formData.start_date || !formData.end_date) {
      return false;
    }
    
    // Check if end date is before start date
    const start = new Date(formData.start_date);
    const end = new Date(formData.end_date);
    if (end < start) {
      return false;
    }
    
    // Check advance notice requirement
    if (!meetsAdvanceNotice()) {
      return false;
    }
    
    return true;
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
            className="flex items-center justify-between px-4 py-3 rounded-lg transition-all duration-200 bg-primary-600 text-white shadow-lg"
          >
            <div className="flex items-center space-x-3">
              <CalendarIcon className="h-5 w-5 text-white" />
              <span className="font-semibold whitespace-nowrap">Leave Request</span>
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
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Leave Management
              </h1>
              <p className="text-gray-700">
                Apply for leave and track your requests
              </p>
            </div>
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-gradient-to-r from-primary-500 to-primary-600 text-white px-6 py-3 rounded-lg font-semibold text-base border-none cursor-pointer transition-all hover:from-primary-600 hover:to-primary-700 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 flex items-center space-x-2"
            >
              <Plus className="h-4 w-4" />
              <span>Apply for Leave</span>
            </button>
          </div>

          {/* Leave Application Rules */}
          <div className="bg-white rounded-xl p-6 shadow-sm mb-8 bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200">
            <div className="flex items-start space-x-4">
              <div className="bg-blue-600 p-3 rounded-lg flex-shrink-0">
                <CircleAlert className="h-6 w-6 text-white" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-bold text-gray-900 mb-3">
                  Leave Application Rules
                </h2>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="bg-white rounded-lg p-4 border border-blue-200">
                    <h3 className="font-semibold text-gray-900 mb-2 flex items-center space-x-2">
                      <CalendarIcon className="h-4 w-4 text-blue-600" />
                      <span>5-Day Advance Notice</span>
                    </h3>
                    <p className="text-sm text-gray-700">
                      <strong>Annual Leave, Marriage Leave, Paternity Leave, and Birthday Leave</strong> must be applied at least <strong>5 days in advance</strong>. For urgent matters, use Emergency Leave instead.
                    </p>
                  </div>
                  <div className="bg-white rounded-lg p-4 border border-orange-200">
                    <h3 className="font-semibold text-gray-900 mb-2 flex items-center space-x-2">
                      <FileText className="h-4 w-4 text-orange-600" />
                      <span>Medical Certificate</span>
                    </h3>
                    <p className="text-sm text-gray-700">
                      Medical Leave exceeding <strong>2 days</strong> requires a medical certificate from a registered doctor or clinic.
                    </p>
                  </div>
                  <div className="bg-white rounded-lg p-4 border border-yellow-200">
                    <h3 className="font-semibold text-gray-900 mb-2 flex items-center space-x-2">
                      <Clock className="h-4 w-4 text-yellow-600" />
                      <span>Emergency Leave</span>
                    </h3>
                    <p className="text-sm text-gray-700">
                      Limited to <strong>5 days per year</strong>. Can be applied anytime for urgent matters that cannot be planned in advance.
                    </p>
                  </div>
                  <div className="bg-white rounded-lg p-4 border border-gray-200">
                    <h3 className="font-semibold text-gray-900 mb-2 flex items-center space-x-2">
                      <DollarSign className="h-4 w-4 text-gray-600" />
                      <span>Unpaid Leave</span>
                    </h3>
                    <p className="text-sm text-gray-700">
                      Available when other leave types are exhausted. <strong>Salary will be deducted</strong> based on the number of days taken.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Leave Balance */}
          <div className="bg-white rounded-xl p-6 shadow-sm mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Leave Balance</h2>
            {loading ? (
              <div className="text-center py-8">
                <p className="text-gray-700">Loading leave balances...</p>
              </div>
            ) : leaveBalances.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-700">No leave balances available</p>
              </div>
            ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              {leaveBalances.map((leave) => {
                  const percentage = leave.total > 0 ? calculatePercentage(leave.remaining, leave.total) : 0;
                return (
                  <div
                      key={leave.id || leave.name}
                    className="bg-gradient-to-br from-primary-50 to-orange-50 rounded-lg p-4 border-2 border-primary-200"
                  >
                    <p className="text-sm text-gray-600 mb-2 font-semibold">
                      {leave.name}
                    </p>
                    <div className="flex items-baseline space-x-2 mb-3">
                      <span className="text-4xl font-bold text-primary-600">
                        {leave.remaining}
                      </span>
                        <span className="text-sm text-gray-700">/ {leave.total} days</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                      <div
                        className="bg-primary-600 h-2 rounded-full transition-all"
                          style={{ width: `${Math.min(100, Math.max(0, percentage))}%` }}
                      ></div>
                    </div>
                      <p className="text-xs text-gray-700">Used: {leave.used} days</p>
                  </div>
                );
              })}
            </div>
            )}
          </div>

          {/* My Leave Requests */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">
              My Leave Requests
            </h2>
              <Link
                href="/employee/history"
                className="text-sm text-primary-600 hover:text-primary-700 font-semibold"
              >
                View All →
              </Link>
            </div>
            {loading ? (
              <div className="text-center py-12">
                <p className="text-gray-700">Loading leave requests...</p>
              </div>
            ) : leaveRequests.length === 0 ? (
            <div className="text-center py-12">
              <CalendarIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-700 mb-4">No leave requests yet</p>
              <button
                onClick={() => setIsModalOpen(true)}
                className="bg-gradient-to-r from-primary-500 to-primary-600 text-white px-6 py-3 rounded-lg font-semibold text-base border-none cursor-pointer transition-all hover:from-primary-600 hover:to-primary-700 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 inline-flex items-center space-x-2"
              >
                <Plus className="h-4 w-4" />
                <span>Apply for Leave</span>
              </button>
            </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Leave Type</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Start Date</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">End Date</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Days</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Reason</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaveRequests.map((request: any) => {
                      const start = new Date(request.startDate);
                      const end = new Date(request.endDate);
                      const days = request.totalDays || Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
                      
                      return (
                        <tr key={request.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <span className="font-medium text-gray-900">
                              {request.leave?.type || request.leave?.name || 'N/A'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-gray-700">
                            {new Date(request.startDate).toLocaleDateString()}
                          </td>
                          <td className="py-3 px-4 text-gray-700">
                            {new Date(request.endDate).toLocaleDateString()}
                          </td>
                          <td className="py-3 px-4 text-gray-700">
                            {days} day{days !== 1 ? 's' : ''}
                          </td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                              request.status === 'Approved' ? 'bg-green-100 text-green-700' :
                              request.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                              request.status === 'Cancelled' ? 'bg-gray-100 text-gray-700' :
                              'bg-yellow-100 text-yellow-700'
                            }`}>
                              {request.status}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-gray-700">
                            {request.reason || '-'}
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

      {/* Apply for Leave Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">Apply for Leave</h2>
              <button
                onClick={handleCancel}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <CircleX className="h-6 w-6 text-gray-700" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Leave Type <span className="text-red-500">*</span>
                </label>
                <select
                  name="leave_type_id"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base text-gray-900 transition-all outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 placeholder:text-gray-400"
                  required
                  value={formData.leave_type_id}
                  onChange={handleInputChange}
                  disabled={loading || leaveTypes.length === 0}
                >
                  <option value="">{loading ? 'Loading...' : 'Select Leave Type'}</option>
                  {leaveTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Start Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    min={getTodayDate()}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base text-gray-900 transition-all outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 placeholder:text-gray-400"
                    required
                    type="date"
                    value={formData.start_date}
                    onChange={handleInputChange}
                    name="start_date"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    End Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    min={formData.start_date || getTodayDate()}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base text-gray-900 transition-all outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 placeholder:text-gray-400"
                    required
                    type="date"
                    value={formData.end_date}
                    onChange={handleInputChange}
                    name="end_date"
                  />
                </div>
              </div>

              {/* Total Days Display */}
              {formData.start_date && formData.end_date && calculateTotalDays() > 0 && (
                <div className="bg-primary-50 border border-primary-200 rounded-lg p-4">
                  <p className="text-sm text-primary-800">
                    <strong>Total Days:</strong> {calculateTotalDays()} day{calculateTotalDays() !== 1 ? "s" : ""}
                  </p>
                </div>
              )}

              {/* Validation Alert */}
              {formData.leave_type_id && formData.start_date && !meetsAdvanceNotice() && (
                <div className="bg-red-50 border-2 border-red-400 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold text-red-800">
                        5-Day Advance Notice Required
                      </p>
                      <p className="text-sm text-red-700 mt-1">
                        This leave type requires at least <strong>5 days advance notice</strong>. Your application will be rejected if submitted now. Please apply earlier or use <strong>Emergency Leave</strong> for urgent matters.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* End date before start date alert */}
              {formData.start_date && formData.end_date && new Date(formData.end_date) < new Date(formData.start_date) && (
                <div className="bg-red-50 border-2 border-red-400 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold text-red-800">
                        Invalid Date Range
                      </p>
                      <p className="text-sm text-red-700 mt-1">
                        End date cannot be before start date. Please select a valid date range.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Reason
                </label>
                <textarea
                  name="reason"
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base text-gray-900 transition-all outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 placeholder:text-gray-400"
                  placeholder="Please provide a reason for your leave request..."
                  value={formData.reason}
                  onChange={handleInputChange}
                ></textarea>
              </div>

              <div className="flex items-center space-x-4 pt-4">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="flex-1 px-6 py-2 border-2 border-gray-200 rounded-lg hover:border-gray-300 transition-colors text-gray-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || !isFormValid()}
                  className="flex-1 bg-gradient-to-r from-primary-500 to-primary-600 text-white px-6 py-3 rounded-lg font-semibold text-base border-none cursor-pointer transition-all hover:from-primary-600 hover:to-primary-700 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <CircleCheckBig className="h-4 w-4" />
                  <span>{submitting ? 'Submitting...' : 'Submit Request'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
