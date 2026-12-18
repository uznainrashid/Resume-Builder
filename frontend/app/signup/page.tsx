"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "../../context/authContext";
import { apiRequest } from "../../lib/api";
import { signupSchema, getZodFieldErrors } from "../../lib/schema";

const RESEND_COOLDOWN_SECONDS = 60;

const isValidEmail = (email = "") =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());

export default function SignupPage() {
  const router = useRouter();
  const { signup, user, isAuthenticated, loading: authLoading } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Step 2: Email OTP Verification
  const [step, setStep] = useState("form"); // "form" | "otp"
  const [otp, setOtp] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const getRedirectPath = (u) => (u?.role === "admin" ? "/admin" : "/dashboard");

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      router.replace(getRedirectPath(user));
    }
  }, [authLoading, isAuthenticated, user, router]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => {
      setResendCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const clearFieldError = (field) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const normalizedEmail = email.trim().toLowerCase();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");

    const parsed = signupSchema.safeParse({ name, email, password });
    if (!parsed.success) {
      setFieldErrors(getZodFieldErrors(parsed));
      return;
    }

    const cleanEmail = parsed.data.email.trim().toLowerCase();
    if (!isValidEmail(cleanEmail)) {
      setFieldErrors({ email: "Please enter a valid email address" });
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const data = await signup({
        ...parsed.data,
        email: cleanEmail,
      });

      if (data?.requiresVerification || data?.user?.isEmailVerified === false) {
        if (typeof window !== "undefined") {
          sessionStorage.setItem("pendingVerifyEmail", cleanEmail);
        }
        setStep("otp");
        setResendCooldown(RESEND_COOLDOWN_SECONDS);
        setNotice(
          data?.message || "Verification OTP sent to your email. Enter it below."
        );
        return;
      }

      const signedUpUser = data?.user;
      router.push(getRedirectPath(signedUpUser));
    } catch (err) {
      setError(err.message || "Signup failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    setError("");
    setNotice("");

    if (!isValidEmail(normalizedEmail)) {
      setError("Please enter a valid email address first.");
      return;
    }

    setResending(true);
    try {
      const data = await apiRequest("/auth/resend-otp", {
        method: "POST",
        body: { email: normalizedEmail },
      });
      setResendCooldown(RESEND_COOLDOWN_SECONDS);
      setNotice(data?.message || "A new verification OTP has been sent.");
    } catch (err) {
      setError(err.message || "Failed to resend OTP");
    } finally {
      setResending(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");

    const cleanedOtp = otp.replace(/\D/g, "").trim();
    if (cleanedOtp.length !== 6) {
      setError("Please enter the 6-digit OTP sent to your email.");
      return;
    }

    setVerifying(true);
    try {
      const data = await apiRequest("/auth/verify-email", {
        method: "POST",
        body: {
          email: normalizedEmail,
          otp: cleanedOtp,
        },
      });

      if (typeof window !== "undefined") {
        sessionStorage.removeItem("pendingVerifyEmail");
      }

      setNotice(data?.message || "Email verified! Redirecting...");
      const target = getRedirectPath(data?.user);

      // Cookie set hone ke baad authContext sync karne ke liye full reload/replace
      window.location.replace(target);
    } catch (err) {
      setError(err.message || "OTP verification failed");
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 grid grid-cols-1 lg:grid-cols-2">
      {/* Left Brand Panel (Desktop) */}
      <div className="hidden lg:flex flex-col justify-between bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 text-white p-12">
        <Link href="/" className="inline-flex items-center gap-3 w-fit">
          <div className="h-10 w-10 rounded-xl bg-white text-slate-900 flex items-center justify-center font-bold text-sm shadow-sm">
            RB
          </div>
          <span className="text-lg font-bold tracking-tight">
            Resume Builder
          </span>
        </Link>

        <div className="max-w-md space-y-6">
          <span className="inline-block rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-medium text-slate-200">
            Free Account • Instant Setup
          </span>

          <h2 className="text-3xl font-bold leading-tight">
            Create your account and build your next resume in minutes.
          </h2>

          <p className="text-sm text-slate-300 leading-relaxed">
            Manage multiple resumes from one dashboard, preview changes live,
            and export print-ready PDFs with zero watermarks.
          </p>

          <ul className="space-y-3 text-sm text-slate-200 pt-2">
            <li className="flex items-center gap-2.5">
              <span className="h-5 w-5 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center text-xs">
                ✓
              </span>
              Modern, Classic &amp; Minimal resume templates
            </li>
            <li className="flex items-center gap-2.5">
              <span className="h-5 w-5 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center text-xs">
                ✓
              </span>
              Zod-validated forms with clean error feedback
            </li>
            <li className="flex items-center gap-2.5">
              <span className="h-5 w-5 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center text-xs">
                ✓
              </span>
              Protected dashboard &amp; verified email access
            </li>
          </ul>
        </div>

        <p className="text-xs text-slate-400">
          © {new Date().getFullYear()} Resume Builder. All rights reserved.
        </p>
      </div>

      {/* Right Form Panel */}
      <div className="flex flex-col justify-center px-4 sm:px-8 py-10">
        <div className="w-full max-w-md mx-auto">
          {/* Mobile Brand Header */}
          <div className="flex items-center justify-between mb-6 lg:justify-end">
            <Link href="/" className="inline-flex items-center gap-2.5 lg:hidden">
              <div className="h-8 w-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold text-xs">
                RB
              </div>
              <span className="text-sm font-bold text-slate-900">
                Resume Builder
              </span>
            </Link>

            <Link
              href="/"
              className="text-xs font-medium text-slate-500 hover:text-slate-900 transition"
            >
              ← Back to Home
            </Link>
          </div>

          {/* Card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {step === "otp" ? "Verify your email" : "Create your account"}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              {step === "otp"
                ? `We sent a 6-digit OTP to ${normalizedEmail}.`
                : "Sign up to start building and managing your resumes."}
            </p>

            {notice && (
              <div className="mt-5 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-sm text-emerald-700">
                {notice}
              </div>
            )}

            {error && (
              <div className="mt-5 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-700">
                {error}
              </div>
            )}

            {step === "otp" ? (
              <form onSubmit={handleVerifyOtp} className="mt-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    6-Digit OTP <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                    placeholder="123456"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm tracking-widest text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>

                <button
                  type="submit"
                  disabled={verifying}
                  className="w-full rounded-xl bg-slate-900 text-white py-2.5 text-sm font-semibold hover:bg-slate-800 disabled:opacity-60 transition shadow-sm"
                >
                  {verifying ? "Verifying..." : "Verify Email & Continue"}
                </button>

                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={resending || resendCooldown > 0}
                  className="w-full rounded-xl border border-slate-300 bg-white text-slate-700 py-2.5 text-xs font-semibold hover:bg-slate-50 disabled:opacity-60 transition"
                >
                  {resending
                    ? "Sending OTP..."
                    : resendCooldown > 0
                    ? `Resend OTP in ${resendCooldown}s`
                    : "Resend OTP"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setStep("form");
                    setOtp("");
                    setNotice("");
                    setError("");
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 text-slate-600 py-2 text-xs font-medium hover:bg-slate-100 transition"
                >
                  Change signup details
                </button>
              </form>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
                {/* Full Name */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      clearFieldError("name");
                    }}
                    placeholder="Ali Raza"
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition ${
                      fieldErrors.name
                        ? "border-red-500 focus:ring-red-200"
                        : "border-slate-300 focus:ring-slate-900"
                    }`}
                  />
                  {fieldErrors.name && (
                    <p className="mt-1.5 text-xs text-red-600">
                      {fieldErrors.name}
                    </p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Email address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      clearFieldError("email");
                    }}
                    placeholder="you@example.com"
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition ${
                      fieldErrors.email
                        ? "border-red-500 focus:ring-red-200"
                        : "border-slate-300 focus:ring-slate-900"
                    }`}
                  />
                  {fieldErrors.email && (
                    <p className="mt-1.5 text-xs text-red-600">
                      {fieldErrors.email}
                    </p>
                  )}
                </div>

                {/* Password */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Password <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        clearFieldError("password");
                      }}
                      placeholder="At least 6 characters"
                      className={`w-full rounded-xl border px-3.5 py-2.5 pr-14 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition ${
                        fieldErrors.password
                          ? "border-red-500 focus:ring-red-200"
                          : "border-slate-300 focus:ring-slate-900"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-500 hover:text-slate-900"
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                  {fieldErrors.password && (
                    <p className="mt-1.5 text-xs text-red-600">
                      {fieldErrors.password}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-slate-900 text-white py-2.5 text-sm font-semibold hover:bg-slate-800 disabled:opacity-60 transition shadow-sm mt-2"
                >
                  {submitting ? "Creating account..." : "Create Account"}
                </button>
              </form>
            )}

            <p className="mt-6 text-center text-sm text-slate-600">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-semibold text-slate-900 hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}