"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "../../context/authContext";
import { apiRequest } from "../../lib/api";
import {
  profileSchema,
  passwordChangeSchema,
  getZodFieldErrors,
} from "../../lib/schema";

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading: authLoading, isAuthenticated, refreshUser } = useAuth();

  // Profile form
  const [name, setName] = useState("");
  const [profileErrors, setProfileErrors] = useState({});
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState("");
  const [profileErr, setProfileErr] = useState("");

  // Password form
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState("");
  const [passwordErr, setPasswordErr] = useState("");

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (user?.name) {
      setName(user.name);
    }
  }, [user]);

  const clearPasswordFieldError = (field) => {
    setPasswordErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setProfileMsg("");
    setProfileErr("");

    const parsed = profileSchema.safeParse({ name });
    if (!parsed.success) {
      setProfileErrors(getZodFieldErrors(parsed));
      return;
    }

    setProfileErrors({});
    setProfileSaving(true);

    try {
      await apiRequest("/users/profile", {
        method: "PATCH",
        body: { name: parsed.data.name },
      });
      await refreshUser();
      setProfileMsg("Profile updated successfully!");
      setTimeout(() => setProfileMsg(""), 3000);
    } catch (err) {
      setProfileErr(err.message || "Failed to update profile");
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    setPasswordMsg("");
    setPasswordErr("");

    const parsed = passwordChangeSchema.safeParse({
      currentPassword,
      newPassword,
      confirmPassword,
    });
    if (!parsed.success) {
      setPasswordErrors(getZodFieldErrors(parsed));
      return;
    }

    setPasswordErrors({});
    setPasswordSaving(true);
    try {
      await apiRequest("/users/password", {
        method: "PATCH",
        body: {
          currentPassword: parsed.data.currentPassword,
          newPassword: parsed.data.newPassword,
        },
      });
      setPasswordMsg(
        "Password updated successfully! A security alert has been sent to your email."
      );
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setPasswordErr(err.message || "Failed to update password");
    } finally {
      setPasswordSaving(false);
    }
  };

  const userInitial = (user?.name || user?.email || "U")
    .charAt(0)
    .toUpperCase();

  if (authLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-500">
        Loading account settings...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Header */}
      <header className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold text-sm shadow-sm">
              RB
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight">
                Account Settings
              </h1>
              <p className="text-xs text-slate-500 hidden sm:block">
                Manage your profile details and password security
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {user?.role === "admin" && (
              <Link
                href="/admin"
                className="rounded-lg bg-slate-900 text-white px-3 py-2 text-xs sm:text-sm font-medium hover:bg-slate-800 transition"
              >
                Admin Panel
              </Link>
            )}
            <Link
              href="/dashboard"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-100 transition"
            >
              ← Dashboard
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Account Overview Card */}
        <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white p-6 flex items-center gap-4 shadow-sm">
          <div className="h-14 w-14 rounded-full bg-white text-slate-900 flex items-center justify-center text-xl font-bold shrink-0">
            {userInitial}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg font-bold truncate">
                {user?.name || "User"}
              </h2>
              <span className="inline-flex rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium capitalize text-white">
                {user?.role || "user"}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 truncate mt-0.5">
              {user?.email}
            </p>
          </div>
        </div>

        {/* Update Profile */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs">
          <h2 className="text-base font-bold text-slate-900">Profile Info</h2>
          <p className="text-xs text-slate-500 mt-1">
            Update your account display name shown on your dashboard.
          </p>

          {profileMsg && (
            <div className="mt-4 rounded-xl bg-green-50 border border-green-200 px-3.5 py-2.5 text-sm text-green-700">
              {profileMsg}
            </div>
          )}
          {profileErr && (
            <div className="mt-4 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-700">
              {profileErr}
            </div>
          )}

          <form
            onSubmit={handleProfileUpdate}
            noValidate
            className="mt-5 space-y-4 max-w-md"
          >
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={user?.email || ""}
                disabled
                className="w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2 text-sm text-slate-500 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (profileErrors.name) setProfileErrors({});
                }}
                placeholder="Enter your full name"
                className={`w-full rounded-xl border px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 ${
                  profileErrors.name ? "border-red-500" : "border-slate-300"
                }`}
              />
              {profileErrors.name && (
                <p className="mt-1 text-xs text-red-600">{profileErrors.name}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={profileSaving}
              className="rounded-xl bg-slate-900 text-white px-5 py-2.5 text-sm font-medium hover:bg-slate-800 disabled:opacity-50 transition"
            >
              {profileSaving ? "Saving..." : "Update Profile"}
            </button>
          </form>
        </section>

        {/* Change Password */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs">
          <h2 className="text-base font-bold text-slate-900">Change Password</h2>
          <p className="text-xs text-slate-500 mt-1">
            Enter your current password and choose a new one. You&apos;ll
            receive a security alert on Gmail after updating.
          </p>

          {passwordMsg && (
            <div className="mt-4 rounded-xl bg-green-50 border border-green-200 px-3.5 py-2.5 text-sm text-green-700">
              {passwordMsg}
            </div>
          )}
          {passwordErr && (
            <div className="mt-4 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-700">
              {passwordErr}
            </div>
          )}

          <form
            onSubmit={handlePasswordUpdate}
            noValidate
            className="mt-5 space-y-4 max-w-md"
          >
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Current Password <span className="text-red-500">*</span>
              </label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => {
                  setCurrentPassword(e.target.value);
                  clearPasswordFieldError("currentPassword");
                }}
                placeholder="••••••••"
                className={`w-full rounded-xl border px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 ${
                  passwordErrors.currentPassword
                    ? "border-red-500"
                    : "border-slate-300"
                }`}
              />
              {passwordErrors.currentPassword && (
                <p className="mt-1 text-xs text-red-600">
                  {passwordErrors.currentPassword}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                New Password <span className="text-red-500">*</span>
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  clearPasswordFieldError("newPassword");
                }}
                placeholder="At least 6 characters"
                className={`w-full rounded-xl border px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 ${
                  passwordErrors.newPassword
                    ? "border-red-500"
                    : "border-slate-300"
                }`}
              />
              {passwordErrors.newPassword && (
                <p className="mt-1 text-xs text-red-600">
                  {passwordErrors.newPassword}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Confirm New Password <span className="text-red-500">*</span>
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  clearPasswordFieldError("confirmPassword");
                }}
                placeholder="Re-enter new password"
                className={`w-full rounded-xl border px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 ${
                  passwordErrors.confirmPassword
                    ? "border-red-500"
                    : "border-slate-300"
                }`}
              />
              {passwordErrors.confirmPassword && (
                <p className="mt-1 text-xs text-red-600">
                  {passwordErrors.confirmPassword}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={passwordSaving}
              className="rounded-xl bg-slate-900 text-white px-5 py-2.5 text-sm font-medium hover:bg-slate-800 disabled:opacity-50 transition"
            >
              {passwordSaving ? "Updating..." : "Update Password"}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}