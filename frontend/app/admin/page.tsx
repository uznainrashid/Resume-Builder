"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "../../context/authContext";
import { apiRequest } from "../../lib/api";

export default function AdminPage() {
  const router = useRouter();
  const { user, loading: authLoading, isAuthenticated, logout } = useAuth();

  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({ totalUsers: 0, totalResumes: 0 });
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState("");

  useEffect(() => {
    if (authLoading) return;

    if (!isAuthenticated) {
      router.replace("/login");
      return;
    }

    if (user?.role !== "admin") {
      router.replace("/dashboard");
    }
  }, [authLoading, isAuthenticated, user?.role, router]);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== "admin") return;

    const loadAdminData = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await apiRequest("/admin/users-resumes");
        const regularUsers = (data.users || []).filter(
          (u) => u.role !== "admin"
        );
        setUsers(regularUsers);
        setStats(data.stats || { totalUsers: 0, totalResumes: 0 });
      } catch (err) {
        setError(err.message || "Failed to fetch admin data");
      } finally {
        setLoading(false);
      }
    };

    loadAdminData();
  }, [isAuthenticated, user?.role]);

  const lockedCount = useMemo(() => {
    return users
      .filter((u) => u.role !== "admin")
      .reduce(
        (sum, u) =>
          sum + (u.resumes || []).filter((r) => r.deleteLocked).length,
        0
      );
  }, [users]);

  const filteredUsers = useMemo(() => {
    const regularUsers = users.filter((u) => u.role !== "admin");
    const q = searchQuery.trim().toLowerCase();
    if (!q) return regularUsers;

    return regularUsers.filter((u) => {
      const userMatch =
        (u.name || "").toLowerCase().includes(q) ||
        (u.email || "").toLowerCase().includes(q) ||
        (u.role || "").toLowerCase().includes(q);
      const resumeMatch = (u.resumes || []).some((r) =>
        (r.title || "").toLowerCase().includes(q)
      );
      return userMatch || resumeMatch;
    });
  }, [users, searchQuery]);

  const handleToggleLock = async (resume) => {
    const nextLocked = !resume.deleteLocked;
    setBusyId(resume._id);
    setError("");
    setNotice("");

    try {
      await apiRequest(`/admin/resumes/${resume._id}/lock`, {
        method: "PATCH",
        body: { deleteLocked: nextLocked },
      });

      setUsers((prev) =>
        prev.map((u) => ({
          ...u,
          resumes: (u.resumes || []).map((r) =>
            r._id === resume._id ? { ...r, deleteLocked: nextLocked } : r
          ),
        }))
      );
      setNotice(
        nextLocked
          ? `Delete locked for "${resume.title || "Untitled Resume"}".`
          : `Delete unlocked for "${resume.title || "Untitled Resume"}".`
      );
    } catch (err) {
      setError(err.message || "Failed to toggle delete lock");
    } finally {
      setBusyId("");
    }
  };

  const handleDeleteResume = async (resume) => {
    const confirmed = window.confirm(
      `Delete "${resume.title || "Untitled Resume"}" permanently?`
    );
    if (!confirmed) return;

    setBusyId(resume._id);
    setError("");
    setNotice("");

    try {
      await apiRequest(`/admin/resumes/${resume._id}`, {
        method: "DELETE",
      });

      setUsers((prev) =>
        prev.map((u) => ({
          ...u,
          resumes: (u.resumes || []).filter((r) => r._id !== resume._id),
        }))
      );
      setStats((prev) => ({
        ...prev,
        totalResumes: Math.max(0, prev.totalResumes - 1),
      }));
      setNotice("Resume deleted successfully.");
    } catch (err) {
      setError(err.message || "Failed to delete resume");
    } finally {
      setBusyId("");
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  if (
    authLoading ||
    (isAuthenticated && user?.role !== "admin") ||
    (!isAuthenticated && !error)
  ) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-500">
        Loading admin panel...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold text-sm">
              AD
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight">
                Admin Panel
              </h1>
              <p className="text-xs text-slate-500 hidden sm:block">
                Manage users, edit/delete resumes, and lock user deletions
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/profile"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-100 transition"
            >
              Profile
            </Link>
            <button
              onClick={handleLogout}
              className="rounded-lg bg-slate-900 text-white px-3 py-2 text-xs sm:text-sm font-medium hover:bg-slate-800 transition"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs">
            <p className="text-xs font-medium text-slate-500">Total Users</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {stats.totalUsers}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs">
            <p className="text-xs font-medium text-slate-500">Total Resumes</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {stats.totalResumes}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs">
            <p className="text-xs font-medium text-slate-500">
              Delete-Locked Resumes
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {lockedCount}
            </p>
          </div>
        </div>

        {/* Directory Header + Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Users &amp; Resumes Directory
            </h2>
            <p className="text-xs text-slate-500">
              Signed in as {user?.email}
            </p>
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by user, email, or resume title..."
            className="w-full sm:w-72 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
        </div>

        {notice && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-700">
            {notice}
          </div>
        )}
        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Table */}
        <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto shadow-2xs">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-4">User</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4">Resumes &amp; Controls</th>
                <th className="py-3.5 px-4">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-slate-500">
                    Loading directory...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-slate-500">
                    No matching users found.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => (
                  <tr key={u._id} className="align-top">
                    <td className="py-4 px-4">
                      <p className="font-semibold text-slate-900">
                        {u.name || "Unnamed User"}
                      </p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </td>

                    <td className="py-4 px-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                          u.role === "admin"
                            ? "bg-slate-900 text-white"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {u.role || "user"}
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      {!u.resumes || u.resumes.length === 0 ? (
                        <span className="text-xs text-slate-400">
                          No resumes
                        </span>
                      ) : (
                        <div className="space-y-2">
                          {u.resumes.map((r) => {
                            const isBusy = busyId === r._id;
                            return (
                              <div
                                key={r._id}
                                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2"
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <span className="font-medium text-slate-900 truncate">
                                      {r.title || "Untitled Resume"}
                                    </span>
                                    {r.deleteLocked && (
                                      <span className="inline-flex items-center rounded-md bg-amber-100 text-amber-800 px-1.5 py-0.5 text-[10px] font-semibold">
                                        Delete Locked
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-[11px] text-slate-500">
                                    {r.experienceCount || 0} exp •{" "}
                                    {r.skillsCount || 0} skills
                                  </p>
                                </div>

                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => handleToggleLock(r)}
                                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition disabled:opacity-50 ${
                                      r.deleteLocked
                                        ? "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100"
                                        : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                                    }`}
                                  >
                                    {r.deleteLocked
                                      ? "Unlock Delete"
                                      : "Lock Delete"}
                                  </button>

                                  <Link
                                    href={`/editor/${r._id}`}
                                    className="rounded-lg bg-slate-900 text-white px-2.5 py-1.5 text-xs font-medium hover:bg-slate-800 transition"
                                  >
                                    Edit
                                  </Link>

                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => handleDeleteResume(r)}
                                    className="rounded-lg border border-red-200 bg-white text-red-600 px-2.5 py-1.5 text-xs font-medium hover:bg-red-50 transition disabled:opacity-50"
                                  >
                                    Delete
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </td>

                    <td className="py-4 px-4 text-xs text-slate-500 whitespace-nowrap">
                      {u.createdAt
                        ? new Date(u.createdAt).toLocaleDateString("en-PK", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })
                        : "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}