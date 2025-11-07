"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Building2, Mail, Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { employeeLogin } from "@/lib/api/auth";
import { handleApiError } from "@/lib/api";

export default function EmployeeLogin() {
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
      const response = await employeeLogin({ email, password });
      // Login successful - redirect to dashboard
      router.push("/employee/dashboard");
    } catch (err: any) {
      setError(handleApiError(err));
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-orange-50 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="inline-flex items-center text-gray-600 hover:text-primary-600 mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Home
        </Link>

        <div className="bg-white rounded-xl shadow-2xl p-6 border border-gray-100/50 backdrop-blur-sm">
          <div className="text-center mb-8">
            <div className="bg-primary-600 p-4 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center">
              <Building2 className="h-10 w-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Employee Login
            </h1>
            <p className="text-gray-600">
              Sign in to clock in/out and view your attendance
            </p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  id="email"
                  className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-lg text-base transition-all outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 placeholder:text-gray-400"
                  placeholder="employee@ihub.agency"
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
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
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

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center">
                <input
                  className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span className="ml-2 text-gray-600">Remember me</span>
              </label>
              <Link
                href="/forget-password"
                onClick={() => {
                  if (typeof window !== "undefined") {
                    sessionStorage.setItem("forgetPasswordType", "employee");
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
              className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-primary-500 to-primary-600 text-white px-6 py-3 rounded-lg font-semibold text-base border-none cursor-pointer transition-all hover:from-primary-600 hover:to-primary-700 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>{isLoading ? "Signing in..." : "Sign In"}</span>
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-gray-600">
            Need help? Contact{" "}
            <a
              href="mailto:hr@ihub.agency"
              className="text-primary-600 font-semibold hover:text-primary-700"
            >
              HR Department
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
