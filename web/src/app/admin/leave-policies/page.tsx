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
  Save,
  Info,
  Award,
  Crown,
} from "lucide-react";
import { getLeavePolicies, createLeavePolicy, updateLeavePolicy, LeavePolicy } from "@/lib/api/admin";
import { logout } from "@/lib/api/auth";
import { handleApiError } from "@/lib/api";

export default function AdminLeavePolicies() {
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [allPolicies, setAllPolicies] = useState<LeavePolicy[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  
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
    fetchLeavePolicies();
  }, []);

  const fetchLeavePolicies = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await getLeavePolicies();
      setAllPolicies(response.leavePolicies || []);
    } catch (err: any) {
      setError(handleApiError(err));
      console.error('Failed to fetch leave policies:', err);
    } finally {
      setLoading(false);
    }
  };

  // Group policies by level
  const managerPolicies = allPolicies.filter(p => p.level === 'Manager');
  const seniorPolicies = allPolicies.filter(p => p.level === 'Senior');
  const juniorPolicies = allPolicies.filter(p => p.level === 'Junior');

  // Store original values for comparison
  const [originalPolicies, setOriginalPolicies] = useState<LeavePolicy[]>([]);
  
  useEffect(() => {
    if (allPolicies.length > 0 && originalPolicies.length === 0) {
      setOriginalPolicies(JSON.parse(JSON.stringify(allPolicies)));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allPolicies]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    level: "Junior" as 'Junior' | 'Senior' | 'Manager',
    leaveType: "",
    officeDays: 0,
    description: "",
  });

  const calculateRemoteDays = (officeDays: number) => {
    return Math.floor(officeDays / 2);
  };

  // Prevent scroll from changing number input values
  const handleNumberInputWheel = (e: React.WheelEvent<HTMLInputElement>) => {
    e.currentTarget.blur();
  };

  // Check if a specific policy has been modified
  const isPolicyModified = (policy: LeavePolicy): boolean => {
    const original = originalPolicies.find(p => p.id === policy.id);
    if (!original) return false;
    return original.officeDays !== policy.officeDays;
  };

  // Check if there are any changes across all policies
  const hasChanges = (): boolean => {
    return allPolicies.some(policy => isPolicyModified(policy));
  };

  // Count total number of changes
  const getChangeCount = (): number => {
    return allPolicies.filter(policy => isPolicyModified(policy)).length;
  };

  // Handle save button click
  const handleSaveChanges = async () => {
    try {
      setSaving(true);
      setError("");
      const changedPolicies = allPolicies.filter(policy => isPolicyModified(policy));
    
      // Update all changed policies
      await Promise.all(
        changedPolicies.map(policy =>
          updateLeavePolicy(policy.id, {
            officeDays: policy.officeDays,
          })
        )
      );
      
      // Refresh data and reset original values
      await fetchLeavePolicies();
      setOriginalPolicies([]); // Reset to trigger re-initialization
    } catch (err: any) {
      setError(handleApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    router.push("/admin/login");
  };

  const updatePolicy = async (
    policyId: number,
    value: number
  ) => {
    setAllPolicies(prev => 
      prev.map(p => p.id === policyId ? { ...p, officeDays: value } : p)
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError("");
      await createLeavePolicy({
        level: formData.level,
      type: formData.leaveType,
      officeDays: formData.officeDays,
      description: formData.description || `${formData.leaveType} for ${formData.level} level`,
      });
    // Reset form and close modal
    setFormData({
      level: "Junior",
      leaveType: "",
      officeDays: 0,
      description: "",
    });
    setIsModalOpen(false);
      fetchLeavePolicies(); // Refresh data
    } catch (err: any) {
      setError(handleApiError(err));
    }
  };

  const handleCancel = () => {
    setFormData({
      level: "Junior",
      leaveType: "",
      officeDays: 0,
      description: "",
    });
    setIsModalOpen(false);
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
            className="flex items-center justify-between px-2.5 sm:px-3 lg:px-4 py-2 sm:py-2.5 lg:py-3 rounded-lg transition-all duration-200 bg-primary-600 text-white shadow-lg"
          >
            <div className="flex items-center space-x-2 sm:space-x-2.5 lg:space-x-3">
              <ClipboardList className="h-4 w-4 sm:h-4.5 sm:w-4.5 lg:h-5 lg:w-5 text-white" />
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
        <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-3 sm:py-4 lg:py-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-3 mb-3 sm:mb-4 lg:mb-6">
            <div>
              <h1 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900">
                Leave Policies
              </h1>
              <p className="text-xs sm:text-sm text-gray-600 mt-0.5">
                Configure leave entitlements by level
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
              <button
                onClick={() => setIsModalOpen(true)}
                className="bg-white border-2 border-gray-200 text-gray-700 hover:bg-gray-50 rounded-lg flex items-center justify-center space-x-1.5 text-sm py-2 px-3 transition-colors"
              >
                <Plus className="h-4 w-4 sm:h-5 sm:w-5" />
                <span className="hidden sm:inline">Add Leave Type</span>
                <span className="sm:hidden">Add Type</span>
              </button>
              <button
                onClick={handleSaveChanges}
                disabled={!hasChanges() || saving}
                className={`rounded-lg flex items-center justify-center space-x-1.5 text-sm py-2 px-3 transition-colors ${
                  hasChanges() && !saving
                    ? "bg-primary-600 text-white hover:bg-primary-700 cursor-pointer"
                    : "bg-primary-600 text-white opacity-50 cursor-not-allowed"
                }`}
              >
                <Save className="h-4 w-4 sm:h-5 sm:w-5" />
                <span>
                  {saving ? 'Saving...' : 'Save'}
                  {hasChanges() && !saving && (
                    <span className="ml-1.5 bg-white/20 text-white px-1.5 py-0.5 rounded-full text-xs font-semibold">
                      {getChangeCount()}
                    </span>
                  )}
                </span>
              </button>
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="text-center py-8">
              <p className="text-gray-500">Loading leave policies...</p>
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
          <div className="grid grid-cols-3 gap-2 sm:gap-3 md:gap-4 mb-3 sm:mb-4 lg:mb-6">
            <div className="bg-white rounded-xl p-3 sm:p-4 shadow-sm border border-gray-200 bg-gradient-to-br from-purple-500 to-purple-600 text-white">
              <div className="text-center">
                <p className="text-purple-100 text-xs sm:text-sm mb-0.5 sm:mb-1">
                  Manager
                </p>
                  <p className="text-xl sm:text-2xl lg:text-3xl font-bold">{managerPolicies.length}</p>
              </div>
            </div>
            <div className="bg-white rounded-xl p-3 sm:p-4 shadow-sm border border-gray-200 bg-gradient-to-br from-blue-500 to-blue-600 text-white">
              <div className="text-center">
                <p className="text-blue-100 text-xs sm:text-sm mb-0.5 sm:mb-1">
                  Senior
                </p>
                  <p className="text-xl sm:text-2xl lg:text-3xl font-bold">{seniorPolicies.length}</p>
              </div>
            </div>
            <div className="bg-white rounded-xl p-3 sm:p-4 shadow-sm border border-gray-200 bg-gradient-to-br from-green-500 to-green-600 text-white">
              <div className="text-center">
                <p className="text-green-100 text-xs sm:text-sm mb-0.5 sm:mb-1">
                  Junior
                </p>
                  <p className="text-xl sm:text-2xl lg:text-3xl font-bold">{juniorPolicies.length}</p>
              </div>
            </div>
          </div>
          )}

          {/* Policy Guide */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-3 sm:p-4 lg:p-5 mb-3 sm:mb-4 lg:mb-6">
            <div className="flex items-start gap-2 sm:gap-3">
              <div className="bg-blue-600 p-1.5 sm:p-2 rounded-lg shrink-0">
                <Info className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-sm sm:text-base lg:text-lg font-bold text-gray-900 mb-2 sm:mb-3 flex items-center gap-2">
                  Policy Guide
                </h3>
                <div className="bg-white rounded-lg p-2 sm:p-3 mb-2 sm:mb-3 border border-blue-100">
                  <h4 className="text-xs sm:text-sm font-semibold text-gray-900 mb-2 flex items-center gap-1.5">
                    <Award className="h-3 w-3 sm:h-4 sm:w-4 text-blue-600" />
                    Policy Levels
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div className="bg-green-50 border border-green-200 rounded p-2">
                      <div className="flex items-center gap-1.5 mb-1">
                        <Users className="h-3 w-3 sm:h-4 sm:w-4 text-green-600" />
                        <span className="text-xs sm:text-sm font-bold text-green-900">
                          Junior
                        </span>
                      </div>
                      <p className="text-xs text-green-700">Entry level</p>
                    </div>
                    <div className="bg-blue-50 border border-blue-200 rounded p-2">
                      <div className="flex items-center gap-1.5 mb-1">
                        <Award className="h-3 w-3 sm:h-4 sm:w-4 text-blue-600" />
                        <span className="text-xs sm:text-sm font-bold text-blue-900">
                          Senior
                        </span>
                      </div>
                      <p className="text-xs text-blue-700">
                        Experienced & Team Leads
                      </p>
                    </div>
                    <div className="bg-purple-50 border border-purple-200 rounded p-2">
                      <div className="flex items-center gap-1.5 mb-1">
                        <Crown className="h-3 w-3 sm:h-4 sm:w-4 text-purple-600" />
                        <span className="text-xs sm:text-sm font-bold text-purple-900">
                          Manager
                        </span>
                      </div>
                      <p className="text-xs text-purple-700">Management level</p>
                    </div>
                  </div>
                </div>
                <div className="hidden sm:block bg-white rounded-lg p-2 sm:p-3 mb-2 sm:mb-3 border border-blue-100">
                  <h4 className="text-xs sm:text-sm font-semibold text-gray-900 mb-2">
                    Employee → Policy Mapping
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2 text-xs">
                    <div className="flex items-center gap-1.5 p-1.5 bg-gray-50 rounded">
                      <span className="text-gray-700">
                        <strong>Junior</strong>
                      </span>
                      <span className="text-gray-400">→</span>
                      <span className="px-1.5 py-0.5 bg-green-100 text-green-700 rounded font-semibold text-xs">
                        Junior
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 p-1.5 bg-gray-50 rounded">
                      <span className="text-gray-700">
                        <strong>Team Lead</strong>
                      </span>
                      <span className="text-gray-400">→</span>
                      <span className="px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded font-semibold text-xs">
                        Senior
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 p-1.5 bg-gray-50 rounded">
                      <span className="text-gray-700">
                        <strong>Senior</strong>
                      </span>
                      <span className="text-gray-400">→</span>
                      <span className="px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded font-semibold text-xs">
                        Senior
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 p-1.5 bg-gray-50 rounded">
                      <span className="text-gray-700">
                        <strong>Asst Manager</strong>
                      </span>
                      <span className="text-gray-400">→</span>
                      <span className="px-1.5 py-0.5 bg-purple-100 text-purple-700 rounded font-semibold text-xs">
                        Manager
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 p-1.5 bg-gray-50 rounded">
                      <span className="text-gray-700">
                        <strong>Manager</strong>
                      </span>
                      <span className="text-gray-400">→</span>
                      <span className="px-1.5 py-0.5 bg-purple-100 text-purple-700 rounded font-semibold text-xs">
                        Manager
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-2 bg-orange-50 border border-orange-200 rounded-lg p-2 sm:p-3">
                  <div className="shrink-0 bg-orange-500 text-white rounded-full w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center text-xs sm:text-sm font-bold">
                    !
                  </div>
                  <div className="flex-1 space-y-1 sm:space-y-1.5 text-xs sm:text-sm">
                    <p className="text-orange-900">
                      <strong>Remote:</strong> Get{" "}
                      <span className="bg-orange-200 px-1.5 py-0.5 rounded font-bold">
                        50% days
                      </span>
                    </p>
                    <p className="text-orange-800 hidden sm:block">
                      Changes apply to <strong>all employees</strong> immediately
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Policy Sections */}
          <div className="space-y-3 sm:space-y-4">
            {/* Manager Level */}
            <div className="rounded-xl p-3 sm:p-4 lg:p-6 shadow-sm border-2 border-purple-200 bg-purple-50">
              <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
                <Crown className="h-5 w-5 text-purple-600" />
                <h2 className="text-base sm:text-lg lg:text-xl font-bold text-gray-900">
                  Manager Level
                </h2>
                <span className="text-xs sm:text-sm text-gray-500">(8)</span>
              </div>

              {/* Mobile View */}
              <div className="lg:hidden space-y-2">
                {managerPolicies.map((policy) => (
                  <div
                    key={policy.id}
                    className={`border rounded-lg p-3 bg-white border-gray-200 ${
                      isPolicyModified(policy)
                        ? "border-primary-500 bg-primary-50"
                        : ""
                    }`}
                  >
                    <div className="font-medium text-gray-900 mb-2 text-sm">
                      {policy.type}
                    </div>
                    <div className="grid grid-cols-2 gap-2 mb-2">
                      <div>
                        <label className="text-xs text-gray-500 block mb-1">
                          Office Days
                        </label>
                        <div className="flex items-center gap-1">
                          <input
                            min="0"
                            max="365"
                            className="w-16 px-2 py-1 text-sm border rounded focus:outline-none focus:ring-1 focus:ring-primary-500 border-gray-300 text-gray-900"
                            type="number"
                            value={policy.officeDays}
                            onWheel={handleNumberInputWheel}
                            onChange={(e) =>
                              updatePolicy(
                                policy.id,
                                parseInt(e.target.value) || 0
                              )
                            }
                          />
                          <span className="text-xs text-gray-500">days</span>
                        </div>
                      </div>
                      <div>
                        <label className="text-xs text-gray-500 block mb-1">
                          Remote Days
                        </label>
                        <div className="flex items-center gap-1">
                          <span className="text-base font-bold text-orange-600">
                            {calculateRemoteDays(policy.officeDays)}
                          </span>
                          <span className="text-xs text-gray-500">days</span>
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-gray-600 mt-2 pt-2 border-t border-gray-200">
                      {policy.description || 'No description'}
                    </p>
                  </div>
                ))}
              </div>

              {/* Desktop View */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                        Leave Type
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                        Days (Office)
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                        Days (Remote)
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                        Description
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {managerPolicies.map((policy) => (
                      <tr
                        key={policy.id}
                        className={
                          isPolicyModified(policy)
                            ? "bg-primary-50 border-l-4 border-primary-500"
                            : ""
                        }
                      >
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="font-medium text-gray-900 text-sm">
                            {policy.type}
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <input
                              min="0"
                              max="365"
                              className="w-20 px-2 py-1.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 border-gray-300 text-gray-900"
                              type="number"
                              value={policy.officeDays}
                              onWheel={handleNumberInputWheel}
                              onChange={(e) =>
                                updatePolicy(
                                  policy.id,
                                  parseInt(e.target.value) || 0
                                )
                              }
                            />
                            <span className="text-sm text-gray-500">days</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <span className="text-base font-bold text-orange-600">
                              {calculateRemoteDays(policy.officeDays)}
                            </span>
                            <span className="text-sm text-gray-500">
                              days (÷2)
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-sm text-gray-600">
                            {policy.description || 'No description'}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Senior Level */}
            <div className="rounded-xl p-3 sm:p-4 lg:p-6 shadow-sm border-2 border-blue-200 bg-blue-50">
              <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
                <Award className="h-5 w-5 text-blue-600" />
                <h2 className="text-base sm:text-lg lg:text-xl font-bold text-gray-900">
                  Senior Level
                </h2>
                <span className="text-xs sm:text-sm text-gray-500">(8)</span>
              </div>

              {/* Mobile View */}
              <div className="lg:hidden space-y-2">
                {seniorPolicies.map((policy) => (
                  <div
                    key={policy.id}
                    className={`border rounded-lg p-3 bg-white border-gray-200 ${
                      isPolicyModified(policy)
                        ? "border-primary-500 bg-primary-50"
                        : ""
                    }`}
                  >
                    <div className="font-medium text-gray-900 mb-2 text-sm">
                      {policy.type}
                    </div>
                    <div className="grid grid-cols-2 gap-2 mb-2">
                      <div>
                        <label className="text-xs text-gray-500 block mb-1">
                          Office Days
                        </label>
                        <div className="flex items-center gap-1">
                          <input
                            min="0"
                            max="365"
                            className="w-16 px-2 py-1 text-sm border rounded focus:outline-none focus:ring-1 focus:ring-primary-500 border-gray-300 text-gray-900"
                            type="number"
                            value={policy.officeDays}
                            onWheel={handleNumberInputWheel}
                            onChange={(e) =>
                              updatePolicy(
                                policy.id,
                                parseInt(e.target.value) || 0
                              )
                            }
                          />
                          <span className="text-xs text-gray-500">days</span>
                        </div>
                      </div>
                      <div>
                        <label className="text-xs text-gray-500 block mb-1">
                          Remote Days
                        </label>
                        <div className="flex items-center gap-1">
                          <span className="text-base font-bold text-orange-600">
                            {calculateRemoteDays(policy.officeDays)}
                          </span>
                          <span className="text-xs text-gray-500">days</span>
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-gray-600 mt-2 pt-2 border-t border-gray-200">
                      {policy.description || 'No description'}
                    </p>
                  </div>
                ))}
              </div>

              {/* Desktop View */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                        Leave Type
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                        Days (Office)
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                        Days (Remote)
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                        Description
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {seniorPolicies.map((policy) => (
                      <tr
                        key={policy.id}
                        className={
                          isPolicyModified(policy)
                            ? "bg-primary-50 border-l-4 border-primary-500"
                            : ""
                        }
                      >
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="font-medium text-gray-900 text-sm">
                            {policy.type}
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <input
                              min="0"
                              max="365"
                              className="w-20 px-2 py-1.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 border-gray-300 text-gray-900"
                              type="number"
                              value={policy.officeDays}
                              onWheel={handleNumberInputWheel}
                              onChange={(e) =>
                                updatePolicy(
                                  policy.id,
                                  parseInt(e.target.value) || 0
                                )
                              }
                            />
                            <span className="text-sm text-gray-500">days</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <span className="text-base font-bold text-orange-600">
                              {calculateRemoteDays(policy.officeDays)}
                            </span>
                            <span className="text-sm text-gray-500">
                              days (÷2)
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-sm text-gray-600">
                            {policy.description || 'No description'}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Junior Level */}
            <div className="rounded-xl p-3 sm:p-4 lg:p-6 shadow-sm border-2 border-green-200 bg-green-50">
              <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
                <Users className="h-5 w-5 text-green-600" />
                <h2 className="text-base sm:text-lg lg:text-xl font-bold text-gray-900">
                  Junior Level
                </h2>
                <span className="text-xs sm:text-sm text-gray-500">(8)</span>
              </div>

              {/* Mobile View */}
              <div className="lg:hidden space-y-2">
                {juniorPolicies.map((policy) => (
                  <div
                    key={policy.id}
                    className={`border rounded-lg p-3 bg-white border-gray-200 ${
                      isPolicyModified(policy)
                        ? "border-primary-500 bg-primary-50"
                        : ""
                    }`}
                  >
                    <div className="font-medium text-gray-900 mb-2 text-sm">
                      {policy.type}
                    </div>
                    <div className="grid grid-cols-2 gap-2 mb-2">
                      <div>
                        <label className="text-xs text-gray-500 block mb-1">
                          Office Days
                        </label>
                        <div className="flex items-center gap-1">
                          <input
                            min="0"
                            max="365"
                            className="w-16 px-2 py-1 text-sm border rounded focus:outline-none focus:ring-1 focus:ring-primary-500 border-gray-300 text-gray-900"
                            type="number"
                            value={policy.officeDays}
                            onWheel={handleNumberInputWheel}
                            onChange={(e) =>
                              updatePolicy(
                                policy.id,
                                parseInt(e.target.value) || 0
                              )
                            }
                          />
                          <span className="text-xs text-gray-500">days</span>
                        </div>
                      </div>
                      <div>
                        <label className="text-xs text-gray-500 block mb-1">
                          Remote Days
                        </label>
                        <div className="flex items-center gap-1">
                          <span className="text-base font-bold text-orange-600">
                            {calculateRemoteDays(policy.officeDays)}
                          </span>
                          <span className="text-xs text-gray-500">days</span>
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-gray-600 mt-2 pt-2 border-t border-gray-200">
                      {policy.description || 'No description'}
                    </p>
                  </div>
                ))}
              </div>

              {/* Desktop View */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                        Leave Type
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                        Days (Office)
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                        Days (Remote)
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                        Description
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {juniorPolicies.map((policy) => (
                      <tr
                        key={policy.id}
                        className={
                          isPolicyModified(policy)
                            ? "bg-primary-50 border-l-4 border-primary-500"
                            : ""
                        }
                      >
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="font-medium text-gray-900 text-sm">
                            {policy.type}
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <input
                              min="0"
                              max="365"
                              className="w-20 px-2 py-1.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 border-gray-300 text-gray-900"
                              type="number"
                              value={policy.officeDays}
                              onWheel={handleNumberInputWheel}
                              onChange={(e) =>
                                updatePolicy(
                                  policy.id,
                                  parseInt(e.target.value) || 0
                                )
                              }
                            />
                            <span className="text-sm text-gray-500">days</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <span className="text-base font-bold text-orange-600">
                              {calculateRemoteDays(policy.officeDays)}
                            </span>
                            <span className="text-sm text-gray-500">
                              days (÷2)
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-sm text-gray-600">
                            {policy.description || 'No description'}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Example Section */}
          <div className="hidden sm:block mt-4 sm:mt-6 bg-gradient-to-r from-gray-50 to-gray-100 border border-gray-300 rounded-lg p-3 sm:p-4">
            <div className="flex items-start gap-2 sm:gap-3">
              <div className="bg-gray-600 p-1.5 sm:p-2 rounded-lg shrink-0">
                <Info className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-bold text-gray-900 mb-2">Example</h3>
                <div className="bg-white rounded-lg p-2 sm:p-3 border border-gray-200">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 text-xs sm:text-sm">
                    <div className="space-y-1.5">
                      <div className="font-semibold text-gray-900 text-xs sm:text-sm">
                        Office Manager
                      </div>
                      <div className="flex justify-between items-center p-1.5 sm:p-2 bg-purple-50 rounded">
                        <span className="text-gray-700">Annual:</span>
                        <span className="font-bold text-purple-600">20 days</span>
                      </div>
                      <div className="flex justify-between items-center p-1.5 sm:p-2 bg-purple-50 rounded">
                        <span className="text-gray-700">Medical:</span>
                        <span className="font-bold text-purple-600">14 days</span>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <div className="font-semibold text-gray-900 text-xs sm:text-sm">
                        Remote Manager
                      </div>
                      <div className="flex justify-between items-center p-1.5 sm:p-2 bg-orange-50 rounded">
                        <span className="text-gray-700">Annual:</span>
                        <span className="font-bold text-orange-600">10 days</span>
                      </div>
                      <div className="flex justify-between items-center p-1.5 sm:p-2 bg-orange-50 rounded">
                        <span className="text-gray-700">Medical:</span>
                        <span className="font-bold text-orange-600">7 days</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Add Leave Type Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-3 sm:p-4">
          <div className="bg-white rounded-lg sm:rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white border-b border-gray-100 px-3 sm:px-4 lg:px-6 py-3 sm:py-4 flex items-center justify-between">
              <h2 className="text-base sm:text-lg lg:text-xl font-bold text-gray-900 flex items-center space-x-2">
                <Plus className="h-5 w-5 sm:h-6 sm:w-6 text-primary-600" />
                <span className="hidden sm:inline">Add New Leave Type</span>
                <span className="sm:hidden">Add Leave Type</span>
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
                <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5 sm:mb-2">
                  Employee Level <span className="text-red-500">*</span>
                </label>
                <select
                  className="w-full px-3 sm:px-4 py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                  required
                  value={formData.level}
                  onChange={(e) =>
                    setFormData({ ...formData, level: e.target.value as 'Junior' | 'Senior' | 'Manager' })
                  }
                >
                  <option value="Junior">Junior</option>
                  <option value="Senior">Senior</option>
                  <option value="Manager">Manager</option>
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  Team Lead → Senior, Asst Manager → Manager
                </p>
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5 sm:mb-2">
                  Leave Type <span className="text-red-500">*</span>
                </label>
                <input
                  className="w-full px-3 sm:px-4 py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                  placeholder="e.g. Study Leave, Maternity Leave"
                  required
                  type="text"
                  value={formData.leaveType}
                  onChange={(e) =>
                    setFormData({ ...formData, leaveType: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5 sm:mb-2">
                  Days (Office Staff) <span className="text-red-500">*</span>
                </label>
                <input
                  min="0"
                  max="365"
                  className="w-full px-3 sm:px-4 py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                  required
                  type="number"
                  value={formData.officeDays}
                  onWheel={handleNumberInputWheel}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      officeDays: parseInt(e.target.value) || 0,
                    })
                  }
                />
                <p className="text-xs text-gray-500 mt-1">
                  Remote staff get 50% automatically
                </p>
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5 sm:mb-2">
                  Description
                </label>
                <textarea
                  rows={3}
                  className="w-full px-3 sm:px-4 py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900 resize-none"
                  placeholder="Describe this leave type..."
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                />
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 pt-2 sm:pt-4">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="flex-1 px-4 py-2.5 sm:py-3 text-sm border-2 border-gray-200 rounded-lg hover:border-gray-300 transition-colors font-semibold text-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-primary-600 text-white hover:bg-primary-700 rounded-lg flex items-center justify-center space-x-2 py-2.5 sm:py-3 text-sm transition-colors font-semibold"
                >
                  <Save className="h-4 w-4 sm:h-5 sm:w-5" />
                  <span className="hidden sm:inline">Create Leave Policy</span>
                  <span className="sm:hidden">Create</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

