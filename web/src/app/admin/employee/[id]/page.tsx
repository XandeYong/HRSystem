"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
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
  ArrowLeft,
  Save,
  User,
  DollarSign,
  CreditCard,
} from "lucide-react";
import { getEmployeeById, updateEmployee, getDepartments, Department } from "@/lib/api/admin";
import { logout } from "@/lib/api/auth";
import { handleApiError } from "@/lib/api";

export default function AdminEmployeeEdit() {
  const router = useRouter();
  const params = useParams();
  const employeeId = params?.id as string;
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [departments, setDepartments] = useState<Department[]>([]);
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
    if (employeeId) {
      fetchEmployee();
      fetchDepartments();
    }
  }, [employeeId]);

  const fetchEmployee = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await getEmployeeById(parseInt(employeeId));
      const emp = response.employee;
      
      // Transform camelCase to snake_case for form
      setFormData({
        full_name: emp.accountDetail?.fullName || "",
        email: emp.email || "",
        phone: emp.accountDetail?.phone || "",
        date_of_birth: emp.accountDetail?.dateOfBirth ? new Date(emp.accountDetail.dateOfBirth).toISOString().split('T')[0] : "",
        nationality: emp.accountDetail?.nationality || "",
        country: emp.accountDetail?.country || "",
        city: emp.accountDetail?.city || "",
        address: emp.accountDetail?.address || "",
        employee_id: emp.employeeId || "",
        department_id: emp.employment?.departmentId?.toString() || "",
        position: emp.employment?.position || "",
        join_date: emp.employment?.joinDate ? new Date(emp.employment.joinDate).toISOString().split('T')[0] : "",
        employment_type: emp.employment?.employmentType || "Full-time",
        work_location: emp.employment?.workLocation || "On-site",
        work_type: emp.employment?.workType || "Office",
        level: emp.employment?.level || "Junior",
        status: emp.employment?.status || "Active",
        emergency_contact_name: emp.emergencyContacts?.[0]?.name || "",
        emergency_contact_relation: emp.emergencyContacts?.[0]?.relation || "",
        emergency_contact_phone: emp.emergencyContacts?.[0]?.phone || "",
        base_salary: emp.salaries?.[0]?.baseSalary?.toString() || "",
        currency: emp.salaries?.[0]?.currency || "USD",
        transport_allowance: emp.salaries?.[0]?.transportAllowance?.toString() || "",
        meal_allowance: emp.salaries?.[0]?.mealAllowance?.toString() || "",
        housing_allowance: emp.salaries?.[0]?.housingAllowance?.toString() || "",
        payment_method: emp.paymentInfos?.[0]?.paymentMethod || "Bank Transfer",
        bank_name: emp.paymentInfos?.[0]?.bankName || "",
        bank_account_number: emp.paymentInfos?.[0]?.bankAccountNumber || "",
        bank_account_name: emp.paymentInfos?.[0]?.bankAccountName || "",
        swift_code: emp.paymentInfos?.[0]?.swiftCode || "",
      });
    } catch (err: any) {
      setError(handleApiError(err));
      console.error('Failed to fetch employee:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const response = await getDepartments();
      setDepartments(response.departments || []);
    } catch (err: any) {
      console.error('Failed to fetch departments:', err);
    }
  };

  const formRef = useRef<HTMLFormElement>(null);
  const [formData, setFormData] = useState({
    // Personal Information
    full_name: "",
    email: "",
    phone: "",
    date_of_birth: "",
    nationality: "",
    country: "",
    city: "",
    address: "",
    // Employment Details
    employee_id: "",
    department_id: "",
    position: "",
    join_date: "",
    employment_type: "Full-time",
    work_location: "On-site",
    work_type: "Office",
    level: "Junior",
    status: "Active",
    // Emergency Contact
    emergency_contact_name: "",
    emergency_contact_relation: "",
    emergency_contact_phone: "",
    // Salary & Benefits
    base_salary: "",
    currency: "USD",
    transport_allowance: "",
    meal_allowance: "",
    housing_allowance: "",
    // Payment Information
    payment_method: "Bank Transfer",
    bank_name: "",
    bank_account_number: "",
    bank_account_name: "",
    swift_code: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError("");
      
      // Transform snake_case to camelCase for API
      const payload: any = {
        email: formData.email,
        fullName: formData.full_name,
        phone: formData.phone || undefined,
        dateOfBirth: formData.date_of_birth || undefined,
        nationality: formData.nationality || undefined,
        country: formData.country || undefined,
        city: formData.city || undefined,
        address: formData.address || undefined,
        departmentId: formData.department_id || undefined,
        position: formData.position || undefined,
        joinDate: formData.join_date || undefined,
        employmentType: formData.employment_type || undefined,
        workLocation: formData.work_location || undefined,
        workType: formData.work_type,
        level: formData.level,
        status: formData.status,
        // Emergency Contact
        emergencyContactName: formData.emergency_contact_name || undefined,
        emergencyContactRelation: formData.emergency_contact_relation || undefined,
        emergencyContactPhone: formData.emergency_contact_phone || undefined,
        // Salary & Benefits
        baseSalary: formData.base_salary || undefined,
        currency: formData.currency || undefined,
        transportAllowance: formData.transport_allowance || undefined,
        mealAllowance: formData.meal_allowance || undefined,
        housingAllowance: formData.housing_allowance || undefined,
        // Payment Information
        paymentMethod: formData.payment_method || undefined,
        bankName: formData.bank_name || undefined,
        bankAccountNumber: formData.bank_account_number || undefined,
        bankAccountName: formData.bank_account_name || undefined,
        swiftCode: formData.swift_code || undefined,
      };

      await updateEmployee(parseInt(employeeId), payload);
    // After successful update, redirect to employees list
    router.push("/admin/employees");
    } catch (err: any) {
      setError(handleApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      // Ignore logout errors
    }
    router.push("/admin/login");
  };

  const handleTopSaveClick = () => {
    // Trigger form submission using native requestSubmit method
    if (formRef.current) {
      // Check if form is valid
      if (formRef.current.checkValidity()) {
        // Use requestSubmit() which will trigger the form's onSubmit handler naturally
        formRef.current.requestSubmit();
      } else {
        // If form is invalid, trigger validation
        formRef.current.reportValidity();
      }
    }
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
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
            className="flex items-center justify-between px-2.5 sm:px-3 lg:px-4 py-2 sm:py-2.5 lg:py-3 rounded-lg transition-all duration-200 bg-primary-600 text-white shadow-lg"
          >
            <div className="flex items-center space-x-2 sm:space-x-2.5 lg:space-x-3">
              <Users className="h-4 w-4 sm:h-4.5 sm:w-4.5 lg:h-5 lg:w-5 text-white" />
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
        <div className="max-w-6xl mx-auto px-3 sm:px-4 lg:px-6 py-3 sm:py-4 lg:py-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-3 sm:mb-4 lg:mb-6">
            <div className="flex items-center space-x-2 sm:space-x-3">
              <Link href="/admin/employees">
                <button className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-lg transition-colors">
                  <ArrowLeft className="h-5 w-5 sm:h-6 sm:w-6 text-gray-600" />
                </button>
              </Link>
              <div>
                <h1 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900">
                  Employee Details
                </h1>
                <p className="text-xs sm:text-sm text-gray-600">
                  ID: {formData.employee_id}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleTopSaveClick}
              disabled={loading || saving}
              className="bg-gradient-to-r from-primary-500 to-primary-600 text-white px-6 py-3 rounded-lg font-semibold text-sm sm:text-base border-none cursor-pointer transition-all hover:from-primary-600 hover:to-primary-700 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 flex items-center justify-center space-x-2 w-full sm:w-auto h-9 sm:h-10 lg:h-12 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
            >
              <Save className="h-4 w-4" />
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="text-center py-8">
              <p className="text-gray-500">Loading employee data...</p>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          {/* Form */}
          {!loading && (
          <form ref={formRef} onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
            {/* Personal Information */}
            <div className="bg-white rounded-xl p-3 sm:p-4 lg:p-5 shadow-sm border border-gray-200">
              <div className="flex items-center space-x-2 mb-3 sm:mb-4">
                <div className="bg-primary-100 p-1.5 sm:p-2 rounded-lg">
                  <User className="h-4 w-4 sm:h-5 sm:w-5 text-primary-600" />
                </div>
                <h2 className="text-base sm:text-lg font-bold text-gray-900">
                  Personal Information
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 lg:gap-4">
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    required
                    className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                    type="text"
                    name="full_name"
                    value={formData.full_name}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                    Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    required
                    disabled
                    className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-700 disabled:bg-gray-50 disabled:cursor-not-allowed"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                    Phone
                  </label>
                  <input
                    className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                    Date of Birth <span className="text-red-500">*</span>
                  </label>
                  <input
                    required
                    className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                    type="date"
                    name="date_of_birth"
                    value={formData.date_of_birth}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                    Nationality <span className="text-red-500">*</span>
                  </label>
                  <input
                    required
                    className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                    type="text"
                    name="nationality"
                    value={formData.nationality}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                    Country <span className="text-red-500">*</span>
                  </label>
                  <input
                    required
                    className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                    type="text"
                    name="country"
                    value={formData.country}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                    City
                  </label>
                  <input
                    className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                    Address
                  </label>
                  <textarea
                    name="address"
                    rows={3}
                    className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900 resize-none"
                    value={formData.address}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            {/* Employment Information */}
            <div className="bg-white rounded-xl p-3 sm:p-4 lg:p-5 shadow-sm border border-gray-200">
              <div className="flex items-center space-x-2 mb-3 sm:mb-4">
                <div className="bg-green-100 p-1.5 sm:p-2 rounded-lg">
                  <Building2 className="h-4 w-4 sm:h-5 sm:w-5 text-green-600" />
                </div>
                <h2 className="text-base sm:text-lg font-bold text-gray-900">
                  Employment Information
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 lg:gap-4">
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                    Employee ID <span className="text-red-500">*</span>
                  </label>
                  <input
                    required
                    disabled
                    className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-700 disabled:bg-gray-50 disabled:cursor-not-allowed"
                    type="text"
                    name="employee_id"
                    value={formData.employee_id}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                    Department <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="department_id"
                    className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                    required
                    value={formData.department_id}
                    onChange={handleChange}
                  >
                    <option value="">Select Department</option>
                    {departments.map((dept) => (
                      <option key={dept.id} value={dept.id}>
                        {dept.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                    Position <span className="text-red-500">*</span>
                  </label>
                  <input
                    required
                    className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                    type="text"
                    name="position"
                    value={formData.position}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                    Join Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    required
                    className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                    type="date"
                    name="join_date"
                    value={formData.join_date}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                    Employment Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="employment_type"
                    className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                    required
                    value={formData.employment_type}
                    onChange={handleChange}
                  >
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Contract">Contract</option>
                    <option value="Internship">Internship</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                    Work Location <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="work_location"
                    className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                    required
                    value={formData.work_location}
                    onChange={handleChange}
                  >
                    <option value="On-site">On-site</option>
                    <option value="Remote">Remote</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-6 mt-6">
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                    Work Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="work_type"
                    className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                    required
                    value={formData.work_type}
                    onChange={handleChange}
                  >
                    <option value="Office">Office</option>
                    <option value="Remote">Remote</option>
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    Remote staff receive 50% leave entitlement
                  </p>
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                    Employee Level <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="level"
                    className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                    required
                    value={formData.level}
                    onChange={handleChange}
                  >
                    <option value="Junior">Junior</option>
                    <option value="Team Lead">
                      Team Lead (Senior policies)
                    </option>
                    <option value="Senior">Senior</option>
                    <option value="Assistant Manager">
                      Assistant Manager (Manager policies)
                    </option>
                    <option value="Manager">Manager</option>
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    Determines leave entitlement policy
                  </p>
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                    Status <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="status"
                    className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                    required
                    value={formData.status}
                    onChange={handleChange}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="Terminated">Terminated</option>
                    <option value="On Leave">On Leave</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Emergency Contact */}
            <div className="bg-white rounded-xl p-3 sm:p-4 lg:p-5 shadow-sm border border-gray-200">
              <div className="flex items-center space-x-2 mb-3 sm:mb-4">
                <div className="bg-red-100 p-1.5 sm:p-2 rounded-lg">
                  <User className="h-4 w-4 sm:h-5 sm:w-5 text-red-600" />
                </div>
                <h2 className="text-base sm:text-lg font-bold text-gray-900">
                  Emergency Contact
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 lg:gap-4">
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                    Contact Name
                  </label>
                  <input
                    className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                    type="text"
                    name="emergency_contact_name"
                    value={formData.emergency_contact_name}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                    Relationship
                  </label>
                  <input
                    placeholder="e.g., Spouse, Parent"
                    className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                    type="text"
                    name="emergency_contact_relation"
                    value={formData.emergency_contact_relation}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                    Contact Phone
                  </label>
                  <input
                    className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                    type="tel"
                    name="emergency_contact_phone"
                    value={formData.emergency_contact_phone}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            {/* Salary & Benefits */}
            <div className="bg-white rounded-xl p-3 sm:p-4 lg:p-5 shadow-sm border border-gray-200">
              <div className="flex items-center space-x-2 mb-3 sm:mb-4">
                <div className="bg-blue-100 p-1.5 sm:p-2 rounded-lg">
                  <DollarSign className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600" />
                </div>
                <h2 className="text-base sm:text-lg font-bold text-gray-900">
                  Salary & Benefits
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 lg:gap-4">
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                    Base Salary <span className="text-red-500">*</span>
                  </label>
                  <input
                    step="0.01"
                    required
                    className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                    type="number"
                    name="base_salary"
                    value={formData.base_salary}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                    Currency <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="currency"
                    className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                    required
                    value={formData.currency}
                    onChange={handleChange}
                  >
                    <option value="USD">USD (US Dollar)</option>
                    <option value="MYR">MYR (Malaysian Ringgit)</option>
                    <option value="VND">VND (Vietnamese Dong)</option>
                    <option value="THB">THB (Thai Baht)</option>
                    <option value="PHP">PHP (Philippine Peso)</option>
                    <option value="SGD">SGD (Singapore Dollar)</option>
                    <option value="IDR">IDR (Indonesian Rupiah)</option>
                    <option value="CNY">CNY (Chinese Yuan)</option>
                    <option value="CUSTOM">Custom Currency</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                    Transport Allowance
                  </label>
                  <input
                    step="0.01"
                    className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                    type="number"
                    name="transport_allowance"
                    value={formData.transport_allowance}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                    Meal Allowance
                  </label>
                  <input
                    step="0.01"
                    className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                    type="number"
                    name="meal_allowance"
                    value={formData.meal_allowance}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                    Housing Allowance
                  </label>
                  <input
                    step="0.01"
                    className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                    type="number"
                    name="housing_allowance"
                    value={formData.housing_allowance}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            {/* Payment Information */}
            <div className="bg-white rounded-xl p-3 sm:p-4 lg:p-5 shadow-sm border border-gray-200">
              <div className="flex items-center space-x-2 mb-3 sm:mb-4">
                <div className="bg-purple-100 p-1.5 sm:p-2 rounded-lg">
                  <CreditCard className="h-4 w-4 sm:h-5 sm:w-5 text-purple-600" />
                </div>
                <h2 className="text-base sm:text-lg font-bold text-gray-900">
                  Payment Information
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 lg:gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                    Payment Method
                  </label>
                  <select
                    name="payment_method"
                    className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                    value={formData.payment_method}
                    onChange={handleChange}
                  >
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="USDT">USDT</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                    Bank Name
                  </label>
                  <input
                    className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                    type="text"
                    name="bank_name"
                    value={formData.bank_name}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                    Account Number
                  </label>
                  <input
                    className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                    type="text"
                    name="bank_account_number"
                    value={formData.bank_account_number}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                    Account Name
                  </label>
                  <input
                    className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                    type="text"
                    name="bank_account_name"
                    value={formData.bank_account_name}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-1.5">
                    SWIFT Code
                  </label>
                  <input
                    className="w-full px-3 py-1.5 sm:py-2 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 transition-colors text-gray-900"
                    type="text"
                    name="swift_code"
                    value={formData.swift_code}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2 sm:gap-3">
              <Link href="/admin/employees" className="order-2 sm:order-1">
                <button
                  type="button"
                  className="w-full px-4 py-2 text-sm border-2 border-gray-200 rounded-lg hover:border-gray-300 transition-colors text-gray-700 font-semibold"
                >
                  Cancel
                </button>
              </Link>
              <button
                type="submit"
                disabled={saving}
                className="bg-gradient-to-r from-primary-500 to-primary-600 text-white px-6 py-3 rounded-lg font-semibold text-sm sm:text-base border-none cursor-pointer transition-all hover:from-primary-600 hover:to-primary-700 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 flex items-center justify-center space-x-2 order-1 sm:order-2 h-9 sm:h-10 lg:h-12 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
              >
                <Save className="h-4 w-4" />
                <span>{saving ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </div>
          </form>
          )}
        </div>
      </main>
    </div>
  );
}

