"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Key, Mail } from "lucide-react";
import { forgotPassword } from "@/lib/api/auth";
import { handleApiError } from "@/lib/api";

export default function ForgetPassword() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  
  // Read sessionStorage synchronously during initialization
  const getInitialUserType = (): "admin" | "employee" => {
    if (typeof window !== "undefined") {
      const storedType = sessionStorage.getItem("forgetPasswordType");
      if (storedType === "admin" || storedType === "employee") {
        // Clear after reading
        sessionStorage.removeItem("forgetPasswordType");
        return storedType;
      }
    }
    return "employee";
  };

  const [userType, setUserType] = useState<"admin" | "employee">(getInitialUserType);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError("");
      setSuccess(false);
      
      await forgotPassword(email);
      setSuccess(true);
    } catch (err: any) {
      setError(handleApiError(err));
    } finally {
      setLoading(false);
    }
  };

  const loginPath = userType === "admin" ? "/admin/login" : "/employee/login";

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-orange-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <Link
          href={loginPath}
          className="inline-flex items-center text-gray-600 hover:text-primary-600 mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Login
        </Link>

        <div className="bg-white rounded-xl shadow-2xl p-6 border border-gray-100/50 backdrop-blur-sm">
          <div className="text-center mb-8">
            <div className="bg-primary-600 p-4 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center">
              <Key className="h-10 w-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Forgot Password
            </h1>
            <p className="text-gray-600">
              Enter your email to receive a reset code
            </p>
          </div>

          {/* Error Display */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          {/* Success Display */}
          {success && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4">
              <p className="mb-2">Reset code has been sent to your email! Please check your inbox. Expired in 15 minutes.</p>
              <Link
                href={`/reset-password?email=${encodeURIComponent(email)}`}
                className="text-primary-600 font-semibold hover:text-primary-700 underline"
              >
                Go to Reset Password Page →
              </Link>
            </div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  id="email"
                  className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-lg text-base text-gray-900 transition-all outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 placeholder:text-gray-400"
                  placeholder="your.email@ihubagency.com"
                  required
                  autoComplete="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading || success}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || success}
              className="w-full bg-gradient-to-r from-primary-500 to-primary-600 text-white px-6 py-3 rounded-lg font-semibold text-base border-none cursor-pointer transition-all hover:from-primary-600 hover:to-primary-700 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Sending...' : success ? 'Code Sent' : 'Send Reset Code'}
            </button>
          </form>

          <div className="mt-6 space-y-2 text-center text-sm">
            <div>
              <span className="text-gray-600">Already have a reset code? </span>
              <Link
                href={`/reset-password${email ? `?email=${encodeURIComponent(email)}` : ''}`}
                className="text-primary-600 font-semibold hover:text-primary-700"
              >
                Reset Password
              </Link>
            </div>
            <div>
              <span className="text-gray-600">Remember your password? </span>
              <Link
                href={loginPath}
                className="text-primary-600 font-semibold hover:text-primary-700"
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

