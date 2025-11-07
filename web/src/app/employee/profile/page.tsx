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
  SquarePen,
  Phone,
  DollarSign,
  CreditCard,
  Save,
  XCircle,
} from "lucide-react";
import { getEmployeeProfile, updateEmployeeProfile } from "@/lib/api/employee";
import { logout } from "@/lib/api/auth";
import { handleApiError } from "@/lib/api";

export default function EmployeeProfile() {
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [employmentData, setEmploymentData] = useState({
    employeeId: "",
    department: "",
    position: "",
    joinDate: "",
    employmentType: "",
    workLocation: "",
    workType: "",
    employeeLevel: "",
    status: "",
  });
  const [salaryData, setSalaryData] = useState({
    baseSalary: "",
    currency: "MYR",
    transportAllowance: "",
    mealAllowance: "",
    housingAllowance: "",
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
    fetchProfile();
  }, []);

  const [formData, setFormData] = useState({
    full_name: "",
    phone: "",
    date_of_birth: "",
    nationality: "",
    country: "",
    city: "",
    address: "",
    emergency_contact_name: "",
    emergency_contact_relation: "",
    emergency_contact_phone: "",
    payment_method: "",
    bank_name: "",
    bank_account_number: "",
    bank_account_name: "",
    swift_code: "",
  });

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await getEmployeeProfile();
      const profile = response.profile;
      
      console.log('Profile data:', profile);
      
      setUserEmail(profile.email || "");
      
      // Get primary emergency contact
      const primaryEmergencyContact = profile.emergencyContacts?.find(ec => ec.isPrimary) || profile.emergencyContacts?.[0];
      
      // Get primary payment info
      const primaryPaymentInfo = profile.paymentInfos?.find(pi => pi.isPrimary) || profile.paymentInfos?.[0];
      
      setFormData({
        full_name: profile.accountDetail?.fullName || "",
        phone: profile.accountDetail?.phone || "",
        date_of_birth: profile.accountDetail?.dateOfBirth 
          ? new Date(profile.accountDetail.dateOfBirth).toISOString().split('T')[0] 
          : "",
        nationality: profile.accountDetail?.nationality || "",
        country: profile.accountDetail?.country || "",
        city: profile.accountDetail?.city || "",
        address: profile.accountDetail?.address || "",
        emergency_contact_name: primaryEmergencyContact?.name || "",
        emergency_contact_relation: primaryEmergencyContact?.relation || "",
        emergency_contact_phone: primaryEmergencyContact?.phone || "",
        payment_method: primaryPaymentInfo?.paymentMethod || "",
        bank_name: primaryPaymentInfo?.bankName || "",
        bank_account_number: primaryPaymentInfo?.bankAccountNumber || "",
        bank_account_name: primaryPaymentInfo?.bankAccountName || "",
        swift_code: primaryPaymentInfo?.swiftCode || "",
      });
      
      // Set employment data
      // employeeId is at account level, not employment level
      setEmploymentData({
        employeeId: profile.employeeId || "",
        department: profile.employment?.department?.name || "",
        position: profile.employment?.position || "",
        joinDate: profile.employment?.joinDate 
          ? new Date(profile.employment.joinDate).toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' })
          : "",
        employmentType: profile.employment?.employmentType || "",
        workLocation: profile.employment?.workLocation || "",
        workType: profile.employment?.workType || "",
        employeeLevel: profile.employment?.level || "",
        status: profile.employment?.status || "",
      });
      
      // Set salary data (get the most recent active salary)
      const activeSalary = profile.salaries?.[0]; // Backend returns salaries ordered by effectiveDate desc, take first
      if (activeSalary) {
        const formatCurrency = (value: number | string | undefined, currency: string = "MYR") => {
          if (value === undefined || value === null) return `${currency} 0.00`;
          const numValue = typeof value === 'string' ? parseFloat(value) : value;
          return `${currency} ${numValue.toFixed(2)}`;
        };
        
        setSalaryData({
          baseSalary: formatCurrency(activeSalary.baseSalary, activeSalary.currency || "MYR"),
          currency: activeSalary.currency || "MYR",
          transportAllowance: formatCurrency(activeSalary.transportAllowance, activeSalary.currency || "MYR"),
          mealAllowance: formatCurrency(activeSalary.mealAllowance, activeSalary.currency || "MYR"),
          housingAllowance: formatCurrency(activeSalary.housingAllowance, activeSalary.currency || "MYR"),
        });
      } else {
        // Default values if no salary found
        setSalaryData({
          baseSalary: "MYR 0.00",
          currency: "MYR",
          transportAllowance: "MYR 0.00",
          mealAllowance: "MYR 0.00",
          housingAllowance: "MYR 0.00",
        });
      }
    } catch (err: any) {
      setError(handleApiError(err));
      console.error('Failed to fetch profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError("");
      
      const payload: any = {
        fullName: formData.full_name || undefined,
        phone: formData.phone || undefined,
        dateOfBirth: formData.date_of_birth || undefined,
        nationality: formData.nationality || undefined,
        country: formData.country || undefined,
        city: formData.city || undefined,
        address: formData.address || undefined,
        emergencyContactName: formData.emergency_contact_name || undefined,
        emergencyContactRelation: formData.emergency_contact_relation || undefined,
        emergencyContactPhone: formData.emergency_contact_phone || undefined,
        paymentMethod: formData.payment_method || undefined,
        bankName: formData.bank_name || undefined,
        bankAccountNumber: formData.bank_account_number || undefined,
        bankAccountName: formData.bank_account_name || undefined,
        swiftCode: formData.swift_code || undefined,
      };

      await updateEmployeeProfile(payload);
    setIsEditing(false);
      fetchProfile(); // Refresh data
    } catch (err: any) {
      setError(handleApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    fetchProfile(); // Reset form data from API
    setIsEditing(false);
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
            className="flex items-center justify-between px-4 py-3 rounded-lg transition-all duration-200 bg-primary-600 text-white shadow-lg"
          >
            <div className="flex items-center space-x-3">
              <User className="h-5 w-5 text-white" />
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
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header Section */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
              <p className="text-gray-700">Manage your personal information</p>
            </div>
            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="bg-gradient-to-r from-primary-500 to-primary-600 text-white px-6 py-3 rounded-lg font-semibold text-base border-none cursor-pointer transition-all hover:from-primary-600 hover:to-primary-700 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 flex items-center space-x-2"
              >
                <SquarePen className="h-4 w-4" />
                <span>Edit Profile</span>
              </button>
            ) : (
              <div className="flex items-center space-x-3">
                <button
                  onClick={handleCancel}
                  className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold text-base transition-all hover:bg-gray-50 hover:border-gray-400 flex items-center space-x-2"
                >
                  <XCircle className="h-4 w-4" />
                  <span>Cancel</span>
                </button>
                <button
                  onClick={handleSave}
                  className="bg-gradient-to-r from-primary-500 to-primary-600 text-white px-6 py-3 rounded-lg font-semibold text-base border-none cursor-pointer transition-all hover:from-primary-600 hover:to-primary-700 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 flex items-center space-x-2"
                >
                  <Save className="h-4 w-4" />
                  <span>Save Changes</span>
                </button>
              </div>
            )}
          </div>

          <div className="space-y-6">
            {/* Personal Information Section */}
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <div className="flex items-center space-x-3 mb-6">
                <div className="bg-primary-100 p-3 rounded-lg">
                  <User className="h-6 w-6 text-primary-600" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">
                  Personal Information
                </h2>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Full Name
                  </label>
                  <input
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base text-gray-900 transition-all outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 placeholder:text-gray-400 disabled:bg-gray-50 disabled:text-gray-700 disabled:cursor-not-allowed"
                    disabled={!isEditing}
                    type="text"
                    value={formData.full_name}
                    onChange={handleInputChange}
                    name="full_name"
                  />
                  {isEditing && (
                    <p className="text-xs text-gray-700 mt-1">
                      Name changes may require HR approval
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Email
                  </label>
                  <input
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base text-gray-700 transition-all outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 placeholder:text-gray-400 bg-gray-50 cursor-not-allowed"
                    disabled
                    type="email"
                    value={userEmail}
                    readOnly
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Contact HR to update
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Phone <span className="text-red-500">*</span>
                  </label>
                  <input
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base text-gray-900 transition-all outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 placeholder:text-gray-400 disabled:bg-gray-50 disabled:text-gray-700 disabled:cursor-not-allowed"
                    disabled={!isEditing}
                    placeholder="Required for contact purposes"
                    type="tel"
                    value={formData.phone}
                    onChange={handleInputChange}
                    name="phone"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Date of Birth
                  </label>
                  <input
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base text-gray-900 transition-all outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 placeholder:text-gray-400 disabled:bg-gray-50 disabled:text-gray-700 disabled:cursor-not-allowed"
                    disabled={!isEditing}
                    type="date"
                    value={formData.date_of_birth}
                    onChange={handleInputChange}
                    name="date_of_birth"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Nationality
                  </label>
                  <input
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base text-gray-900 transition-all outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 placeholder:text-gray-400 disabled:bg-gray-50 disabled:text-gray-700 disabled:cursor-not-allowed"
                    disabled={!isEditing}
                    type="text"
                    value={formData.nationality}
                    onChange={handleInputChange}
                    name="nationality"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Country
                  </label>
                  <input
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base text-gray-900 transition-all outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 placeholder:text-gray-400 disabled:bg-gray-50 disabled:text-gray-700 disabled:cursor-not-allowed"
                    disabled={!isEditing}
                    type="text"
                    value={formData.country}
                    onChange={handleInputChange}
                    name="country"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    City
                  </label>
                  <input
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base text-gray-900 transition-all outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 placeholder:text-gray-400 disabled:bg-gray-50 disabled:text-gray-700 disabled:cursor-not-allowed"
                    disabled={!isEditing}
                    type="text"
                    value={formData.city}
                    onChange={handleInputChange}
                    name="city"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Address
                  </label>
                  <textarea
                    name="address"
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base text-gray-900 transition-all outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 placeholder:text-gray-400 disabled:bg-gray-50 disabled:text-gray-700 disabled:cursor-not-allowed"
                    disabled={!isEditing}
                    value={formData.address}
                    onChange={handleInputChange}
                  ></textarea>
                </div>
              </div>
            </div>

            {/* Employment Information Section */}
            <div className="bg-gray-50 rounded-xl p-6 shadow-sm">
              <div className="flex items-center space-x-3 mb-6">
                <div className="bg-blue-100 p-3 rounded-lg">
                  <Building2 className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Employment Information
                  </h2>
                  <p className="text-sm text-gray-600">
                    Read-only - Contact HR for changes
                  </p>
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Employee ID
                  </label>
                  <input
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base text-gray-700 transition-all outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 placeholder:text-gray-400 bg-gray-50"
                    disabled
                    type="text"
                    value={employmentData.employeeId || ""}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Department
                  </label>
                  <input
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base text-gray-700 transition-all outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 placeholder:text-gray-400 bg-gray-50"
                    disabled
                    type="text"
                    value={employmentData.department || ""}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Position
                  </label>
                  <input
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base text-gray-700 transition-all outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 placeholder:text-gray-400 bg-gray-50"
                    disabled
                    type="text"
                    value={employmentData.position || ""}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Join Date
                  </label>
                  <input
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base text-gray-700 transition-all outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 placeholder:text-gray-400 bg-gray-50"
                    disabled
                    type="text"
                    value={employmentData.joinDate || ""}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Employment Type
                  </label>
                  <input
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base text-gray-700 transition-all outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 placeholder:text-gray-400 bg-gray-50"
                    disabled
                    type="text"
                    value={employmentData.employmentType || ""}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Work Location
                  </label>
                  <input
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base text-gray-700 transition-all outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 placeholder:text-gray-400 bg-gray-50"
                    disabled
                    type="text"
                    value={employmentData.workLocation || ""}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Work Type
                  </label>
                  <input
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base text-gray-700 transition-all outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 placeholder:text-gray-400 bg-gray-50"
                    disabled
                    type="text"
                    value={employmentData.workType || ""}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Standard leave entitlement
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Employee Level
                  </label>
                  <input
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base text-gray-700 transition-all outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 placeholder:text-gray-400 bg-gray-50"
                    disabled
                    type="text"
                    value={employmentData.employeeLevel || ""}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Determines your leave policy entitlement
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Status
                  </label>
                  <input
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base text-gray-700 transition-all outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 placeholder:text-gray-400 bg-gray-50"
                    disabled
                    type="text"
                    value={employmentData.status || ""}
                  />
                </div>
              </div>
            </div>

            {/* Emergency Contact Section */}
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <div className="flex items-center space-x-3 mb-6">
                <div className="bg-red-100 p-3 rounded-lg">
                  <Phone className="h-6 w-6 text-red-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Emergency Contact
                  </h2>
                  <p className="text-sm text-red-600 font-semibold">
                    * Required for safety purposes
                  </p>
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Contact Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base text-gray-900 transition-all outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 placeholder:text-gray-400 disabled:bg-gray-50 disabled:text-gray-700 disabled:cursor-not-allowed"
                    disabled={!isEditing}
                    placeholder="Emergency contact name"
                    type="text"
                    value={formData.emergency_contact_name}
                    onChange={handleInputChange}
                    name="emergency_contact_name"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Relationship <span className="text-red-500">*</span>
                  </label>
                  <input
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base text-gray-900 transition-all outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 placeholder:text-gray-400 disabled:bg-gray-50 disabled:text-gray-700 disabled:cursor-not-allowed"
                    placeholder="e.g., Spouse, Parent, Sibling"
                    disabled={!isEditing}
                    type="text"
                    value={formData.emergency_contact_relation}
                    onChange={handleInputChange}
                    name="emergency_contact_relation"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Contact Phone <span className="text-red-500">*</span>
                  </label>
                  <input
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base text-gray-900 transition-all outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 placeholder:text-gray-400 disabled:bg-gray-50 disabled:text-gray-700 disabled:cursor-not-allowed"
                    disabled={!isEditing}
                    placeholder="Emergency contact number"
                    type="tel"
                    value={formData.emergency_contact_phone}
                    onChange={handleInputChange}
                    name="emergency_contact_phone"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Salary & Benefits Section */}
            <div className="bg-gray-50 rounded-xl p-6 shadow-sm">
              <div className="flex items-center space-x-3 mb-6">
                <div className="bg-green-100 p-3 rounded-lg">
                  <DollarSign className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Salary & Benefits
                  </h2>
                  <p className="text-sm text-gray-700">Read-only</p>
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Base Salary
                  </label>
                  <input
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base text-gray-700 transition-all outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 placeholder:text-gray-400 bg-gray-50"
                    disabled
                    type="text"
                    value={salaryData.baseSalary}
                    readOnly
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Transport Allowance
                  </label>
                  <input
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base text-gray-700 transition-all outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 placeholder:text-gray-400 bg-gray-50"
                    disabled
                    type="text"
                    value={salaryData.transportAllowance}
                    readOnly
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Meal Allowance
                  </label>
                  <input
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base text-gray-700 transition-all outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 placeholder:text-gray-400 bg-gray-50"
                    disabled
                    type="text"
                    value={salaryData.mealAllowance}
                    readOnly
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Housing Allowance
                  </label>
                  <input
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base text-gray-700 transition-all outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 placeholder:text-gray-400 bg-gray-50"
                    disabled
                    type="text"
                    value={salaryData.housingAllowance}
                    readOnly
                  />
                </div>
              </div>
            </div>

            {/* Payment Information Section */}
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <div className="flex items-center space-x-3 mb-6">
                <div className="bg-purple-100 p-3 rounded-lg">
                  <CreditCard className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Payment Information
                  </h2>
                  <p className="text-sm text-red-600 font-semibold">
                    * Required for salary payments
                  </p>
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Payment Method <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="payment_method"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base text-gray-900 transition-all outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 disabled:bg-gray-50 disabled:text-gray-700 disabled:cursor-not-allowed"
                    disabled={!isEditing}
                    value={formData.payment_method}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select payment method</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="USDT">USDT</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Bank Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base text-gray-900 transition-all outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 placeholder:text-gray-400 disabled:bg-gray-50 disabled:text-gray-700 disabled:cursor-not-allowed"
                    disabled={!isEditing}
                    placeholder="Your bank name"
                    type="text"
                    value={formData.bank_name}
                    onChange={handleInputChange}
                    name="bank_name"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Account Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base text-gray-900 transition-all outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 placeholder:text-gray-400 disabled:bg-gray-50 disabled:text-gray-700 disabled:cursor-not-allowed"
                    disabled={!isEditing}
                    placeholder="Your account number"
                    type="text"
                    value={formData.bank_account_number}
                    onChange={handleInputChange}
                    name="bank_account_number"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Account Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base text-gray-900 transition-all outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 placeholder:text-gray-400 disabled:bg-gray-50 disabled:text-gray-700 disabled:cursor-not-allowed"
                    disabled={!isEditing}
                    placeholder="Name on account"
                    type="text"
                    value={formData.bank_account_name}
                    onChange={handleInputChange}
                    name="bank_account_name"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    SWIFT Code <span className="text-gray-400">(Optional)</span>
                  </label>
                  <input
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base text-gray-900 transition-all outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 placeholder:text-gray-400 disabled:bg-gray-50 disabled:text-gray-700 disabled:cursor-not-allowed"
                    disabled={!isEditing}
                    placeholder="For international transfers"
                    type="text"
                    value={formData.swift_code}
                    onChange={handleInputChange}
                    name="swift_code"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
