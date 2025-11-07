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
  SquarePen,
  Trash2,
} from "lucide-react";
import { getDepartments, createDepartment, updateDepartment, deleteDepartment, getDepartmentById, Department } from "@/lib/api/admin";
import { logout } from "@/lib/api/auth";
import { handleApiError } from "@/lib/api";

export default function AdminDepartments() {
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [departments, setDepartments] = useState<Department[]>([]);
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
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await getDepartments();
      setDepartments(response.departments || []);
    } catch (err: any) {
      setError(handleApiError(err));
      console.error('Failed to fetch departments:', err);
    } finally {
      setLoading(false);
    }
  };

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDepartmentId, setEditingDepartmentId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    customWorkHours: false,
    timezone: "GMT+7",
    startTime: "09:00",
    endTime: "18:00",
    lateThreshold: 15,
    workingDays: "Mon,Tue,Wed,Thu,Fri",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError("");
      const departmentData: any = {
        name: formData.name,
        description: formData.description,
      };

      // Include custom work hours fields if customWorkHours is enabled
      if (formData.customWorkHours) {
        departmentData.customWorkHours = true;
        departmentData.timezone = formData.timezone;
        departmentData.startTime = formData.startTime;
        departmentData.endTime = formData.endTime;
        departmentData.lateThreshold = formData.lateThreshold;
        departmentData.workingDays = formData.workingDays;
      } else {
        departmentData.customWorkHours = false;
        // Clear custom work hours when disabled
        departmentData.startTime = null;
        departmentData.endTime = null;
        departmentData.lateThreshold = null;
        departmentData.workingDays = null;
      }

    if (editingDepartmentId) {
        await updateDepartment(editingDepartmentId, departmentData);
    } else {
        await createDepartment(departmentData);
    }
    // Reset form and close modal
    setFormData({
      name: "",
      description: "",
      customWorkHours: false,
      timezone: "GMT+7",
      startTime: "09:00",
      endTime: "18:00",
      lateThreshold: 15,
      workingDays: "Mon,Tue,Wed,Thu,Fri",
    });
    setEditingDepartmentId(null);
    setIsModalOpen(false);
      fetchDepartments(); // Refresh data
    } catch (err: any) {
      setError(handleApiError(err));
    }
  };

  const handleCancel = () => {
    setFormData({
      name: "",
      description: "",
      customWorkHours: false,
      timezone: "GMT+7",
      startTime: "09:00",
      endTime: "18:00",
      lateThreshold: 15,
      workingDays: "Mon,Tue,Wed,Thu,Fri",
    });
    setEditingDepartmentId(null);
    setIsModalOpen(false);
  };

  const handleEdit = async (departmentId: number) => {
    try {
      const response = await getDepartmentById(departmentId);
      const dept = response.department;
    setFormData({
        name: dept.name,
        description: dept.description || "",
        customWorkHours: dept.customWorkHours || false,
        timezone: dept.timezone || "GMT+7",
        startTime: dept.startTime || "09:00",
        endTime: dept.endTime || "18:00",
        lateThreshold: dept.lateThreshold || 15,
        workingDays: dept.workingDays || "Mon,Tue,Wed,Thu,Fri",
    });
    setEditingDepartmentId(departmentId);
    setIsModalOpen(true);
    } catch (err: any) {
      setError(handleApiError(err));
    }
  };

  const handleDelete = async (departmentId: number) => {
    if (!confirm('Are you sure you want to delete this department?')) return;
    try {
      setError("");
      await deleteDepartment(departmentId);
      fetchDepartments(); // Refresh data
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
            className="flex items-center justify-between px-2.5 sm:px-3 lg:px-4 py-2 sm:py-2.5 lg:py-3 rounded-lg transition-all duration-200 bg-primary-600 text-white shadow-lg"
          >
            <div className="flex items-center space-x-2 sm:space-x-2.5 lg:space-x-3">
              <Building2 className="h-4 w-4 sm:h-4.5 sm:w-4.5 lg:h-5 lg:w-5 text-white" />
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
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 mb-4 sm:mb-6 lg:mb-8">
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">
              Department Management
            </h1>
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-gradient-to-r from-primary-500 to-primary-600 text-white px-6 py-3 rounded-lg font-semibold text-sm sm:text-base border-none cursor-pointer transition-all hover:from-primary-600 hover:to-primary-700 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 flex items-center justify-center space-x-2 w-full sm:w-auto h-9 sm:h-10 lg:h-12"
            >
              <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              <span>Add Department</span>
            </button>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="text-center py-8">
              <p className="text-gray-500">Loading departments...</p>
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
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 lg:gap-6 mb-4 sm:mb-6 lg:mb-8">
            <div className="bg-white rounded-xl p-4 sm:p-6 bg-gradient-to-br from-primary-500 to-primary-600 text-white shadow-sm border border-gray-200">
              <div className="text-center">
                <p className="text-primary-100 text-xs sm:text-sm mb-0.5 sm:mb-1">
                  Total Departments
                </p>
                  <p className="text-2xl sm:text-3xl font-bold">{departments.length}</p>
              </div>
            </div>
            <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm border border-gray-200">
              <div className="text-center">
                <p className="text-gray-600 text-xs sm:text-sm mb-0.5 sm:mb-1">
                  Total Employees
                </p>
                  <p className="text-2xl sm:text-3xl font-bold text-primary-600">
                    {departments.reduce((sum, dept) => sum + (dept._count?.employment || 0), 0)}
                  </p>
              </div>
            </div>
            <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm border border-gray-200">
              <div className="text-center">
                <p className="text-gray-600 text-xs sm:text-sm mb-0.5 sm:mb-1">
                  Average Team Size
                </p>
                  <p className="text-2xl sm:text-3xl font-bold text-green-600">
                    {departments.length > 0
                      ? Math.round(
                          (departments.reduce((sum, dept) => sum + (dept._count?.employment || 0), 0) /
                            departments.length) *
                            10
                        ) / 10
                      : 0}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Department Cards */}
          {!loading && (
          <div className="grid sm:grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 lg:gap-6">
              {departments.length === 0 ? (
                <div className="col-span-full text-center py-12">
                  <Building2 className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 mb-4">No departments found</p>
                  <button
                    onClick={() => setIsModalOpen(true)}
                    className="bg-gradient-to-r from-primary-500 to-primary-600 text-white px-6 py-3 rounded-lg font-semibold text-sm sm:text-base border-none cursor-pointer transition-all hover:from-primary-600 hover:to-primary-700 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 inline-flex items-center space-x-2"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add First Department</span>
                  </button>
                </div>
              ) : (
                departments.map((dept) => (
                  <div key={dept.id} className="bg-white rounded-xl p-4 sm:p-5 lg:p-6 shadow-sm border border-gray-200 hover:shadow-xl transition-all duration-300 border-2 border-transparent hover:border-primary-500">
              <div className="flex items-start justify-between mb-3 sm:mb-4">
                <div className="flex items-center space-x-2 sm:space-x-3 flex-1 min-w-0">
                  <div className="bg-primary-100 p-2 sm:p-2.5 lg:p-3 rounded-lg flex-shrink-0">
                    <Building2 className="h-6 w-6 sm:h-7 sm:w-7 lg:h-8 lg:w-8 text-primary-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 truncate">
                            {dept.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-500">
                            Department ID: {dept.id}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-1 sm:space-x-2 flex-shrink-0 ml-2">
                  <button
                          onClick={() => handleEdit(dept.id)}
                    className="p-1.5 sm:p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <SquarePen className="h-4 w-4 sm:h-5 sm:w-5" />
                  </button>
                        <button
                          onClick={() => handleDelete(dept.id)}
                          className="p-1.5 sm:p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                    <Trash2 className="h-4 w-4 sm:h-5 sm:w-5" />
                  </button>
                </div>
              </div>
              <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6 line-clamp-2">
                      {dept.description || 'No description'}
              </p>
              <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:gap-4">
                <div className="bg-gradient-to-br from-primary-50 to-orange-50 rounded-lg p-3 sm:p-4">
                  <div className="flex items-center space-x-1.5 sm:space-x-2 mb-1 sm:mb-2">
                    <Users className="h-4 w-4 sm:h-5 sm:w-5 text-primary-600" />
                    <p className="text-xs sm:text-sm text-gray-600">Employees</p>
                  </div>
                        <p className="text-xl sm:text-2xl font-bold text-primary-600">
                          {dept._count?.employment || 0}
                        </p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
                  <p className="text-xs sm:text-sm text-gray-600 mb-1 sm:mb-2">
                    Manager
                  </p>
                  <p className="text-sm sm:text-base lg:text-lg font-semibold text-gray-900 truncate">
                          {dept.manager?.name || 'Not assigned'}
                  </p>
                </div>
              </div>
              </div>
                ))
              )}
            </div>
          )}
        </div>
      </main>

      {/* Add Department Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-3 sm:p-4">
          <div className="bg-white rounded-lg sm:rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white border-b border-gray-100 px-3 sm:px-4 lg:px-6 py-3 sm:py-4 flex items-center justify-between">
              <h2 className="text-base sm:text-lg lg:text-xl font-bold text-gray-900">
                {editingDepartmentId ? "Edit Department" : "Add Department"}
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
                <label
                  htmlFor="name"
                  className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5"
                >
                  Department Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="name"
                  className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                  placeholder="e.g. SEO, IT, Marketing"
                  required
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                />
              </div>

              <div>
                <label
                  htmlFor="description"
                  className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5"
                >
                  Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="description"
                  className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900 min-h-[80px] resize-none"
                  placeholder="Describe the department's role"
                  required
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                />
              </div>

              <div className="border-t border-gray-200 pt-3 sm:pt-4">
                <div className="flex items-center justify-between mb-2 sm:mb-3">
                  <div className="flex-1 mr-2">
                    <h3 className="text-sm sm:text-base font-semibold text-gray-900">
                      Custom Work Hours
                    </h3>
                    <p className="text-xs text-gray-600">Override global hours</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      className="sr-only peer"
                      type="checkbox"
                      checked={formData.customWorkHours}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          customWorkHours: e.target.checked,
                        })
                      }
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                  </label>
                </div>
                {formData.customWorkHours && (
                  <div className="space-y-2.5 sm:space-y-3 bg-gray-50 p-2.5 sm:p-3 rounded-lg">
                    <div>
                      <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                        Timezone
                      </label>
                      <select
                        className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                        value={formData.timezone}
                        onChange={(e) =>
                          setFormData({ ...formData, timezone: e.target.value })
                        }
                      >
                        <option value="GMT-12">GMT-12 (Baker Island)</option>
                        <option value="GMT-11">GMT-11 (American Samoa)</option>
                        <option value="GMT-10">GMT-10 (Hawaii)</option>
                        <option value="GMT-9">GMT-9 (Alaska)</option>
                        <option value="GMT-8">GMT-8 (Pacific Time)</option>
                        <option value="GMT-7">GMT-7 (Mountain Time)</option>
                        <option value="GMT-6">GMT-6 (Central Time)</option>
                        <option value="GMT-5">GMT-5 (Eastern Time)</option>
                        <option value="GMT-4">GMT-4 (Atlantic Time)</option>
                        <option value="GMT-3">GMT-3 (Buenos Aires)</option>
                        <option value="GMT-2">GMT-2 (Mid-Atlantic)</option>
                        <option value="GMT-1">GMT-1 (Azores)</option>
                        <option value="GMT+0">GMT+0 (London, UTC)</option>
                        <option value="GMT+1">GMT+1 (Paris, Berlin)</option>
                        <option value="GMT+2">GMT+2 (Cairo, Athens)</option>
                        <option value="GMT+3">GMT+3 (Moscow, Istanbul)</option>
                        <option value="GMT+4">GMT+4 (Dubai, Baku)</option>
                        <option value="GMT+5">GMT+5 (Pakistan)</option>
                        <option value="GMT+5.5">GMT+5:30 (India, Sri Lanka)</option>
                        <option value="GMT+6">GMT+6 (Bangladesh)</option>
                        <option value="GMT+7">GMT+7 (Bangkok, Jakarta)</option>
                        <option value="GMT+8">GMT+8 (Singapore, Beijing, Manila)</option>
                        <option value="GMT+9">GMT+9 (Tokyo, Seoul)</option>
                        <option value="GMT+10">GMT+10 (Sydney, Melbourne)</option>
                        <option value="GMT+11">GMT+11 (Solomon Islands)</option>
                        <option value="GMT+12">GMT+12 (Fiji, Auckland)</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                      <div>
                        <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                          Start Time
                        </label>
                        <input
                          className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                          type="time"
                          value={formData.startTime}
                          onChange={(e) =>
                            setFormData({ ...formData, startTime: e.target.value })
                          }
                        />
                      </div>
                      <div>
                        <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                          End Time
                        </label>
                        <input
                          className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                          type="time"
                          value={formData.endTime}
                          onChange={(e) =>
                            setFormData({ ...formData, endTime: e.target.value })
                          }
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                        Late Threshold (minutes)
                      </label>
                      <input
                        className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                        min="0"
                        type="number"
                        value={formData.lateThreshold}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            lateThreshold: parseInt(e.target.value) || 0,
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                        Working Days
                      </label>
                      <input
                        className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                        placeholder="Mon,Tue,Wed,Thu,Fri"
                        type="text"
                        value={formData.workingDays}
                        onChange={(e) =>
                          setFormData({ ...formData, workingDays: e.target.value })
                        }
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Comma-separated days (e.g., Mon,Tue,Wed,Thu,Fri)
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 pt-2 sm:pt-4">
                <button
                  type="submit"
                  className="bg-primary-600 text-white hover:bg-primary-700 rounded-lg flex-1 w-full text-sm py-2 sm:py-2.5 order-1 sm:order-1 transition-colors font-semibold"
                >
                  {editingDepartmentId ? "Update Department" : "Add Department"}
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="bg-white border-2 border-gray-200 text-gray-700 hover:bg-gray-50 rounded-lg flex-1 w-full text-sm py-2 sm:py-2.5 order-2 sm:order-2 transition-colors font-semibold"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

