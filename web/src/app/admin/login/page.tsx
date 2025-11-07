"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Shield, Mail, Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { adminLogin } from "@/lib/api/auth";
import { handleApiError } from "@/lib/api";

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await adminLogin({ email, password });
      // Login successful - redirect to dashboard
      router.push("/admin/dashboard");
    } catch (err: any) {
      setError(handleApiError(err));
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-orange-50 flex items-center justify-center px-3 sm:px-4 py-8">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="inline-flex items-center text-gray-600 hover:text-primary-600 mb-4 sm:mb-6 transition-colors text-sm"
        >
          <ArrowLeft className="h-4 w-4 mr-1.5" />
          Back to Home
        </Link>

        <div className="bg-white rounded-xl shadow-2xl p-4 sm:p-6 border border-gray-100/50 backdrop-blur-sm">
          <div className="text-center mb-6 sm:mb-8">
            <div className="bg-primary-600 p-3 sm:p-4 rounded-full w-14 h-14 sm:w-20 sm:h-20 mx-auto mb-3 sm:mb-4 flex items-center justify-center">
              <Shield className="h-7 w-7 sm:h-10 sm:w-10 text-white" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1.5 sm:mb-2">
              Admin Login
            </h1>
            <p className="text-sm sm:text-base text-gray-600">
              Access the HR management system
            </p>
          </div>

          <form className="space-y-4 sm:space-y-6" onSubmit={handleSubmit}>
            <div>
              <label
                htmlFor="email"
                className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5 sm:mb-2"
              >
                Admin Email
              </label>
              <div className="relative">
                <Mail className="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
                <input
                  id="email"
                  className="w-full px-4 py-3 pl-9 sm:pl-12 border border-gray-300 rounded-lg text-sm sm:text-base text-gray-900 transition-all outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 placeholder:text-gray-400 h-10 sm:h-12"
                  placeholder="admin@ihub.agency"
                  required
                  autoComplete="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5 sm:mb-2"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
                <input
                  id="password"
                  className="w-full px-4 py-3 pl-9 sm:pl-12 border border-gray-300 rounded-lg text-sm sm:text-base text-gray-900 transition-all outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 placeholder:text-gray-400 h-10 sm:h-12"
                  placeholder="••••••••"
                  required
                  autoComplete="current-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-xs sm:text-sm">
              <label className="flex items-center">
                <input
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span className="ml-1.5 sm:ml-2 text-gray-600">Remember me</span>
              </label>
              <Link
                href="/forget-password"
                onClick={() => {
                  if (typeof window !== "undefined") {
                    sessionStorage.setItem("forgetPasswordType", "admin");
                  }
                }}
                className="text-primary-600 hover:text-primary-700 font-semibold"
              >
                Forgot password?
              </Link>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-primary-500 to-primary-600 text-white px-6 py-3 rounded-lg font-semibold text-sm sm:text-base border-none cursor-pointer transition-all hover:from-primary-600 hover:to-primary-700 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 h-10 sm:h-12 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? "Signing in..." : "Sign In as Admin"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
