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
  Bell,
  Save,
} from "lucide-react";
import { getCompanySettings, updateCompanySettings } from "@/lib/api/admin";
import { logout } from "@/lib/api/auth";
import { handleApiError } from "@/lib/api";

export default function AdminSettings() {
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await getCompanySettings();
      const settings = response.settings;
      
      setCompanyInfo({
        name: settings.companyName || "iHub Agency",
        email: settings.companyEmail || "",
        address: settings.companyAddress || "",
      });
      
      setWorkingHours({
        startTime: settings.startTime || "09:00",
        endTime: settings.endTime || "18:00",
        lateThreshold: settings.lateThreshold || 15,
      });
    } catch (err: any) {
      setError(handleApiError(err));
      console.error('Failed to fetch settings:', err);
    } finally {
      setLoading(false);
    }
  };

  const [companyInfo, setCompanyInfo] = useState({
    name: "iHub Agency",
    email: "",
    address: "",
  });
  const [workingHours, setWorkingHours] = useState({
    startTime: "09:00",
    endTime: "18:00",
    lateThreshold: 15,
  });

  const handleCompanyInfoChange = (field: string, value: string) => {
    setCompanyInfo({ ...companyInfo, [field]: value });
  };

  const handleWorkingHoursChange = (field: string, value: string | number) => {
    setWorkingHours({ ...workingHours, [field]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError("");
      await updateCompanySettings({
        companyName: companyInfo.name,
        companyEmail: companyInfo.email || undefined,
        companyAddress: companyInfo.address || undefined,
        startTime: workingHours.startTime,
        endTime: workingHours.endTime,
        lateThreshold: workingHours.lateThreshold,
    });
      // Refresh settings to get updated data
      await fetchSettings();
    } catch (err: any) {
      setError(handleApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    await fetchSettings();
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      // Ignore logout errors
    }
    router.push("/admin/login");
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
            className="flex items-center justify-between px-2.5 sm:px-3 lg:px-4 py-2 sm:py-2.5 lg:py-3 rounded-lg transition-all duration-200 bg-primary-600 text-white shadow-lg"
          >
            <div className="flex items-center space-x-2 sm:space-x-2.5 lg:space-x-3">
              <Settings className="h-4 w-4 sm:h-4.5 sm:w-4.5 lg:h-5 lg:w-5 text-white" />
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
        <div className="max-w-4xl mx-auto px-3 sm:px-4 lg:px-6 py-3 sm:py-4 lg:py-6">
          <h1 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 mb-3 sm:mb-4 lg:mb-6">
            System Settings
          </h1>

          {/* Loading State */}
          {loading && (
            <div className="text-center py-8">
              <p className="text-gray-500">Loading settings...</p>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          {!loading && (
          <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
            {/* Company Info Card */}
            <div className="bg-white rounded-xl p-3 sm:p-4 lg:p-5 shadow-sm border border-gray-200">
              <div className="flex items-center space-x-2 mb-3 sm:mb-4">
                <div className="bg-primary-100 p-1.5 sm:p-2 rounded-lg">
                  <Building2 className="h-4 w-4 sm:h-5 sm:w-5 text-primary-600" />
                </div>
                <h2 className="text-base sm:text-lg font-bold text-gray-900">
                  Company Info
                </h2>
              </div>
              <div className="space-y-2.5 sm:space-y-3">
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                    Company Name
                  </label>
                  <input
                      disabled={saving}
                      className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900 disabled:bg-gray-100 disabled:cursor-not-allowed"
                    type="text"
                    value={companyInfo.name}
                    onChange={(e) =>
                      handleCompanyInfoChange("name", e.target.value)
                    }
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                    Company Email
                  </label>
                  <input
                      disabled={saving}
                    placeholder="hr@company.com"
                      className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900 disabled:bg-gray-100 disabled:cursor-not-allowed"
                    type="email"
                    value={companyInfo.email}
                    onChange={(e) =>
                      handleCompanyInfoChange("email", e.target.value)
                    }
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                    Company Address
                  </label>
                  <textarea
                      disabled={saving}
                    placeholder="Company physical address"
                    rows={3}
                      className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900 resize-none disabled:bg-gray-100 disabled:cursor-not-allowed"
                    value={companyInfo.address}
                    onChange={(e) =>
                      handleCompanyInfoChange("address", e.target.value)
                    }
                  />
                </div>
              </div>
            </div>

            {/* Working Hours Card */}
            <div className="bg-white rounded-xl p-3 sm:p-4 lg:p-5 shadow-sm border border-gray-200">
              <div className="flex items-center space-x-2 mb-3 sm:mb-4">
                <div className="bg-green-100 p-1.5 sm:p-2 rounded-lg">
                  <Clock className="h-4 w-4 sm:h-5 sm:w-5 text-green-600" />
                </div>
                <h2 className="text-base sm:text-lg font-bold text-gray-900">
                  Working Hours
                </h2>
              </div>
              <div className="space-y-2.5 sm:space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                  <div>
                    <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                      Start Time
                    </label>
                    <input
                        disabled={saving}
                        className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900 disabled:bg-gray-100 disabled:cursor-not-allowed"
                      type="time"
                      value={workingHours.startTime}
                      onChange={(e) =>
                        handleWorkingHoursChange("startTime", e.target.value)
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                      End Time
                    </label>
                    <input
                        disabled={saving}
                        className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900 disabled:bg-gray-100 disabled:cursor-not-allowed"
                      type="time"
                      value={workingHours.endTime}
                      onChange={(e) =>
                        handleWorkingHoursChange("endTime", e.target.value)
                      }
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                    Late Threshold (minutes)
                  </label>
                  <input
                      disabled={saving}
                      className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900 disabled:bg-gray-100 disabled:cursor-not-allowed"
                    min="0"
                    placeholder="15"
                    type="number"
                    value={workingHours.lateThreshold}
                    onChange={(e) =>
                      handleWorkingHoursChange(
                        "lateThreshold",
                        parseInt(e.target.value) || 0
                      )
                    }
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Late if {workingHours.lateThreshold}+ min after{" "}
                    {workingHours.startTime}
                  </p>
                </div>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-2 sm:p-3">
                  <p className="text-xs sm:text-sm text-blue-800">
                    <strong>Hours:</strong> {workingHours.startTime} -{" "}
                    {workingHours.endTime}
                  </p>
                </div>
              </div>
            </div>

            {/* Notifications Card */}
            <div className="bg-white rounded-xl p-3 sm:p-4 shadow-sm border border-gray-200 bg-gray-50">
              <div className="flex items-center space-x-2 mb-2">
                <div className="bg-gray-300 p-1.5 sm:p-2 rounded-lg">
                  <Bell className="h-4 w-4 sm:h-5 sm:w-5 text-gray-600" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h2 className="text-base sm:text-lg font-bold text-gray-900">
                      Notifications
                    </h2>
                    <span className="bg-yellow-100 text-yellow-800 text-xs font-semibold px-1.5 py-0.5 rounded">
                      Soon
                    </span>
                  </div>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-gray-600">
                Email notifications coming in future update.
              </p>
            </div>

            {/* Security Card */}
            <div className="bg-white rounded-xl p-3 sm:p-4 shadow-sm border border-gray-200 bg-gray-50">
              <div className="flex items-center space-x-2 mb-2">
                <div className="bg-gray-300 p-1.5 sm:p-2 rounded-lg">
                  <Shield className="h-4 w-4 sm:h-5 sm:w-5 text-gray-600" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h2 className="text-base sm:text-lg font-bold text-gray-900">
                      Security
                    </h2>
                    <span className="bg-yellow-100 text-yellow-800 text-xs font-semibold px-1.5 py-0.5 rounded">
                      Soon
                    </span>
                  </div>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-gray-600">
                Password change, 2FA & session timeout coming soon.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row justify-end gap-2 sm:gap-3">
              <button
                type="button"
                onClick={handleReset}
                  disabled={loading || saving}
                  className="px-4 py-2 text-sm border-2 border-gray-200 rounded-lg hover:border-gray-300 transition-colors order-2 sm:order-1 text-gray-700 font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Reset
              </button>
              <button
                type="submit"
                  disabled={loading || saving}
                className="bg-primary-600 text-white hover:bg-primary-700 rounded-lg flex items-center justify-center space-x-2 px-4 py-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-semibold order-1 sm:order-2"
              >
                <Save className="h-4 w-4" />
                  <span>{saving ? 'Saving...' : 'Save Settings'}</span>
              </button>
            </div>
          </form>
          )}
        </div>
      </main>
    </div>
  );
}

