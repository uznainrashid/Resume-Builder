// "use client";

// import { useCallback, useEffect, useMemo, useState } from "react";
// import { useRouter } from "next/navigation";
// import Link from "next/link";
// import { useAuth } from "../../context/authContext";
// import { apiRequest } from "../../lib/api";
// import Navbar from "../../components/Navbar";
// import NewResumeModal from "../../components/NewResumeModal";
// import ResumeThumbnail from "../../components/ResumeThumbnail";

// const formatDate = (value, options) => {
//   if (!value) return null;
//   const date = new Date(value);
//   if (Number.isNaN(date.getTime())) return null;
//   return date.toLocaleDateString("en-PK", options);
// };

// export default function DashboardPage() {
//   const router = useRouter();
//   const { user, loading: authLoading, isAuthenticated, logout } = useAuth();

//   const [resumes, setResumes] = useState([]);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [loading, setLoading] = useState(true);
//   const [showNewModal, setShowNewModal] = useState(false);
//   const [mobileNavOpen, setMobileNavOpen] = useState(false);
//   const [error, setError] = useState("");

//   const isAdmin = user?.role === "admin";
//   const canLoadResumes = isAuthenticated && !isAdmin;

//   useEffect(() => {
//     if (authLoading) return;
//     if (!isAuthenticated) {
//       router.replace("/login");
//     } else if (isAdmin) {
//       router.replace("/admin");
//     }
//   }, [authLoading, isAuthenticated, isAdmin, router]);

//   const fetchResumes = useCallback(
//     async ({ silent = false } = {}) => {
//       if (!canLoadResumes) return;
//       if (!silent) {
//         setLoading(true);
//         setError("");
//       }

//       try {
//         const data = await apiRequest("/resumes");
//         setResumes(Array.isArray(data?.resumes) ? data.resumes : []);
//       } catch (err) {
//         if (!silent) {
//           setError(err?.message || "Failed to load resumes");
//         }
//       } finally {
//         if (!silent) {
//           setLoading(false);
//         }
//       }
//     },
//     [canLoadResumes]
//   );

//   useEffect(() => {
//     fetchResumes();
//   }, [fetchResumes]);

//   useEffect(() => {
//     if (!canLoadResumes) return;
//     const handlePageShow = () => {
//       fetchResumes({ silent: true });
//     };
//     window.addEventListener("pageshow", handlePageShow);
//     return () => window.removeEventListener("pageshow", handlePageShow);
//   }, [canLoadResumes, fetchResumes]);

//   const filteredResumes = useMemo(() => {
//     const q = searchQuery.trim().toLowerCase();
//     if (!q) return resumes;
//     return resumes.filter((item) =>
//       (item.title || "Untitled Resume").toLowerCase().includes(q)
//     );
//   }, [resumes, searchQuery]);

//   const latestUpdateLabel = useMemo(() => {
//     if (!resumes.length) return "—";
//     const latest = resumes.reduce((best, current) => {
//       const bestTime = new Date(best?.updatedAt || 0).getTime() || 0;
//       const currTime = new Date(current?.updatedAt || 0).getTime() || 0;
//       return currTime > bestTime ? current : best;
//     }, resumes[0]);

//     return (
//       formatDate(latest?.updatedAt, { day: "numeric", month: "short" }) ||
//       "Today"
//     );
//   }, [resumes]);

//   const totalSkillsCount = useMemo(
//     () =>
//       resumes.reduce(
//         (sum, r) => sum + (Array.isArray(r.skills) ? r.skills.length : 0),
//         0
//       ),
//     [resumes]
//   );

//   const handleDeleteResume = useCallback(async (id) => {
//     const confirmed = window.confirm(
//       "Are you sure you want to delete this resume?"
//     );
//     if (!confirmed) return;

//     setError("");
//     try {
//       await apiRequest(`/resumes/${id}`, { method: "DELETE" });
//       setResumes((prev) => prev.filter((item) => item._id !== id));
//     } catch (err) {
//       setError(err?.message || "Failed to delete resume");
//     }
//   }, []);

//   const handleLogout = useCallback(async () => {
//     await logout();
//     router.push("/login");
//   }, [logout, router]);

//   const handleCreateResume = useCallback(
//     async (draft) => {
//       const payload = {
//         title: draft.title || "Untitled Resume",
//         template: draft.template || "classic",
//         accentColor: draft.accentColor || "#0f172a",
//         personalInfo: {
//           fullName: draft.fullName || user?.name || "",
//           email: draft.email || user?.email || "",
//           phone: draft.phone || "",
//           location: "",
//           linkedin: "",
//           github: "",
//           portfolio: "",
//           summary: draft.summary || "",
//         },
//         education: [],
//         experience: [],
//         projects: [],
//         skills: draft.skills
//           ? draft.skills
//               .split(",")
//               .map((s) => s.trim())
//               .filter(Boolean)
//           : [],
//       };

//       const res = await apiRequest("/resumes", {
//         method: "POST",
//         body: payload,
//       });
//       await fetchResumes({ silent: true });
//       return res?.resume ?? res;
//     },
//     [fetchResumes, user?.email, user?.name]
//   );

//   if (authLoading || isAdmin || (!isAuthenticated && !error)) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-[#f4f5f7] text-sm text-slate-500">
//         Loading your workspace...
//       </div>
//     );
//   }

//   const sidebarContent = (
//     <Navbar
//       user={user}
//       onLogout={handleLogout}
//       resumesCount={resumes.length}
//       onOpenTemplates={() => setShowNewModal(true)}
//       onNavigate={() => setMobileNavOpen(false)}
//     />
//   );

//   return (
//     <div className="min-h-screen bg-[#f4f5f7] text-slate-900 flex">
//       {/* Desktop Left Sidebar */}
//       <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen bg-white border-r border-slate-200/80">
//         {sidebarContent}
//       </aside>

//       {/* Mobile Sidebar Drawer */}
//       {mobileNavOpen && (
//         <div className="fixed inset-0 z-40 lg:hidden flex">
//           <div className="w-64 h-full bg-white border-r border-slate-200 shadow-xl">
//             {sidebarContent}
//           </div>
//           <button
//             type="button"
//             aria-label="Close navigation"
//             onClick={() => setMobileNavOpen(false)}
//             className="flex-1 bg-slate-950/30"
//           />
//         </div>
//       )}

//       {/* Main Content */}
//       <div className="flex-1 min-w-0 flex flex-col">
//         <header className="sticky top-0 z-20 bg-white/90 backdrop-blur border-b border-slate-200/80">
//           <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
//             <div className="flex items-center gap-3 min-w-0">
//               <button
//                 type="button"
//                 onClick={() => setMobileNavOpen(true)}
//                 className="lg:hidden rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700"
//               >
//                 Menu
//               </button>
//               <h1 className="text-base sm:text-lg font-semibold tracking-tight truncate">
//                 Resumes
//               </h1>
//               <span className="hidden sm:inline-block text-xs text-slate-400">
//                 {resumes.length} total · Updated {latestUpdateLabel} ·{" "}
//                 {totalSkillsCount} skills
//               </span>
//             </div>

//             <div className="flex items-center gap-2.5">
//               {resumes.length > 0 && (
//                 <input
//                   type="text"
//                   value={searchQuery}
//                   onChange={(e) => setSearchQuery(e.target.value)}
//                   placeholder="Search resumes..."
//                   className="w-36 sm:w-56 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-slate-900 transition"
//                 />
//               )}
//               <button
//                 type="button"
//                 onClick={() => setShowNewModal(true)}
//                 className="shrink-0 rounded-xl bg-slate-900 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-slate-800 transition"
//               >
//                 + Create New
//               </button>
//             </div>
//           </div>
//         </header>

//         <main className="max-w-6xl w-full mx-auto px-4 sm:px-8 py-7">
//           {error && (
//             <div className="mb-5 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
//               {error}
//             </div>
//           )}

//           {loading ? (
//             <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
//               {[1, 2, 3].map((n) => (
//                 <div
//                   key={n}
//                   className="h-96 rounded-2xl bg-white border border-slate-200/80 animate-pulse"
//                 />
//               ))}
//             </div>
//           ) : resumes.length === 0 ? (
//             <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center">
//               <h2 className="text-base font-semibold text-slate-900">
//                 No resumes yet
//               </h2>
//               <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
//                 Create your first resume with ATS templates, accent colors, and
//                 instant PDF export.
//               </p>
//               <button
//                 type="button"
//                 onClick={() => setShowNewModal(true)}
//                 className="mt-5 rounded-xl bg-slate-900 text-white px-5 py-2.5 text-sm font-medium hover:bg-slate-800 transition"
//               >
//                 Create Resume
//               </button>
//             </div>
//           ) : filteredResumes.length === 0 ? (
//             <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-500">
//               No resumes match &ldquo;{searchQuery}&rdquo;.
//             </div>
//           ) : (
//             <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
//               {/* Quick Create Card (FlowCV-style) */}
//               <button
//                 type="button"
//                 onClick={() => setShowNewModal(true)}
//                 className="group flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/70 min-h-[360px] p-6 text-center hover:border-slate-900 hover:bg-white transition"
//               >
//                 <div className="h-12 w-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center text-xl font-medium group-hover:scale-105 transition">
//                   +
//                 </div>
//                 <span className="mt-3 text-sm font-semibold text-slate-900">
//                   Create New Resume
//                 </span>
//                 <span className="mt-1 text-xs text-slate-500">
//                   Choose a template &amp; accent color
//                 </span>
//               </button>

//               {filteredResumes.map((resume) => {
//                 const isLocked = Boolean(resume.deleteLocked);
//                 const updatedLabel =
//                   formatDate(resume.updatedAt, {
//                     day: "numeric",
//                     month: "short",
//                   }) || "Recent";

//                 return (
//                   <article
//                     key={resume._id}
//                     className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-slate-300"
//                   >
//                     <Link
//                       href={`/editor/${resume._id}`}
//                       className="relative block bg-slate-100/80 p-3.5 border-b border-slate-100"
//                     >
//                       <div className="overflow-hidden rounded-xl ring-1 ring-slate-900/5">
//                         <ResumeThumbnail resume={resume} />
//                       </div>

//                       <div className="pointer-events-none absolute top-5 right-5 flex items-center gap-1.5">
//                         <span
//                           className="h-2.5 w-2.5 rounded-full ring-2 ring-white shadow-xs"
//                           style={{
//                             backgroundColor: resume.accentColor || "#0f172a",
//                           }}
//                         />
//                         {isLocked && (
//                           <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-semibold text-white">
//                             Locked
//                           </span>
//                         )}
//                       </div>
//                     </Link>

//                     <div className="px-4 py-3 flex items-center justify-between gap-3 bg-white">
//                       <Link
//                         href={`/editor/${resume._id}`}
//                         className="min-w-0 flex-1"
//                       >
//                         <h2 className="truncate text-sm font-semibold text-slate-900">
//                           {resume.title || "Untitled Resume"}
//                         </h2>
//                         <p className="text-[11px] text-slate-400">
//                           {updatedLabel}
//                         </p>
//                       </Link>

//                       <div className="flex items-center gap-1.5 shrink-0">
//                         <Link
//                           href={`/editor/${resume._id}`}
//                           className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-900 hover:text-white hover:border-slate-900 transition"
//                         >
//                           Edit
//                         </Link>
//                         <button
//                           type="button"
//                           disabled={isLocked}
//                           onClick={() => handleDeleteResume(resume._id)}
//                           title={
//                             isLocked
//                               ? "Deletion is locked by admin"
//                               : "Delete resume"
//                           }
//                           aria-label="Delete resume"
//                           className="rounded-lg px-2 py-1.5 text-xs text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-40 disabled:cursor-not-allowed transition"
//                         >
//                           ✕
//                         </button>
//                       </div>
//                     </div>
//                   </article>
//                 );
//               })}
//             </div>
//           )}
//         </main>
//       </div>

//       <NewResumeModal
//         open={showNewModal}
//         onClose={() => setShowNewModal(false)}
//         userName={user?.name || "uznain"}
//         onCreateResume={handleCreateResume}
//       />
//     </div>
//   );
// }
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "../../context/authContext";
import { apiRequest } from "../../lib/api";
import Navbar from "../../components/Navbar";
import NewResumeModal from "../../components/NewResumeModal";
import ResumeThumbnail from "../../components/ResumeThumbnail";
import ConfirmDeleteModal from "../../components/deleteConformationModel";

const formatDate = (value, options) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("en-PK", options);
};

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading, isAuthenticated, logout } = useAuth();

  const [resumes, setResumes] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [showNewModal, setShowNewModal] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [error, setError] = useState("");

  // Delete confirmation modal states
  const [resumeToDelete, setResumeToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const isAdmin = user?.role === "admin";
  const canLoadResumes = isAuthenticated && !isAdmin;

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      router.replace("/login");
    } else if (isAdmin) {
      router.replace("/admin");
    }
  }, [authLoading, isAuthenticated, isAdmin, router]);

  const fetchResumes = useCallback(
    async ({ silent = false } = {}) => {
      if (!canLoadResumes) return;
      if (!silent) {
        setLoading(true);
        setError("");
      }

      try {
        const data = await apiRequest("/resumes");
        setResumes(Array.isArray(data?.resumes) ? data.resumes : []);
      } catch (err) {
        if (!silent) {
          setError(err?.message || "Failed to load resumes");
        }
      } finally {
        if (!silent) {
          setLoading(false);
        }
      }
    },
    [canLoadResumes]
  );

  useEffect(() => {
    fetchResumes();
  }, [fetchResumes]);

  useEffect(() => {
    if (!canLoadResumes) return;
    const handlePageShow = () => {
      fetchResumes({ silent: true });
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, [canLoadResumes, fetchResumes]);

  const filteredResumes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return resumes;
    return resumes.filter((item) =>
      (item.title || "Untitled Resume").toLowerCase().includes(q)
    );
  }, [resumes, searchQuery]);

  const latestUpdateLabel = useMemo(() => {
    if (!resumes.length) return "—";
    const latest = resumes.reduce((best, current) => {
      const bestTime = new Date(best?.updatedAt || 0).getTime() || 0;
      const currTime = new Date(current?.updatedAt || 0).getTime() || 0;
      return currTime > bestTime ? current : best;
    }, resumes[0]);

    return (
      formatDate(latest?.updatedAt, { day: "numeric", month: "short" }) ||
      "Today"
    );
  }, [resumes]);

  const totalSkillsCount = useMemo(
    () =>
      resumes.reduce(
        (sum, r) => sum + (Array.isArray(r.skills) ? r.skills.length : 0),
        0
      ),
    [resumes]
  );

  // 1) Open in-app modal instead of window.confirm
  const handleDeleteResume = useCallback((resume) => {
    setDeleteError("");
    setResumeToDelete(resume);
  }, []);

  const handleCloseDeleteModal = useCallback(() => {
    if (deleting) return;
    setDeleteError("");
    setResumeToDelete(null);
  }, [deleting]);

  // 2) Actual DELETE request on modal confirm
  const handleConfirmDelete = useCallback(async () => {
    const id = resumeToDelete?._id || resumeToDelete?.id;
    if (!id) {
      setDeleteError("Resume ID missing.");
      return;
    }

    setDeleting(true);
    setDeleteError("");
    setError("");

    try {
      await apiRequest(`/resumes/${id}`, { method: "DELETE" });
      setResumes((prev) =>
        prev.filter((item) => (item._id || item.id) !== id)
      );
      setResumeToDelete(null);
    } catch (err) {
      setDeleteError(err?.message || "Failed to delete resume");
    } finally {
      setDeleting(false);
    }
  }, [resumeToDelete]);

  const handleLogout = useCallback(async () => {
    await logout();
    router.push("/login");
  }, [logout, router]);

  const handleCreateResume = useCallback(
    async (draft) => {
      const payload = {
        title: draft.title || "Untitled Resume",
        template: draft.template || "classic",
        accentColor: draft.accentColor || "#0f172a",
        personalInfo: {
          fullName: draft.fullName || user?.name || "",
          email: draft.email || user?.email || "",
          phone: draft.phone || "",
          location: "",
          linkedin: "",
          github: "",
          portfolio: "",
          summary: draft.summary || "",
        },
        education: [],
        experience: [],
        projects: [],
        skills: draft.skills
          ? draft.skills
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean)
          : [],
      };

      const res = await apiRequest("/resumes", {
        method: "POST",
        body: payload,
      });
      await fetchResumes({ silent: true });
      return res?.resume ?? res;
    },
    [fetchResumes, user?.email, user?.name]
  );

  if (authLoading || isAdmin || (!isAuthenticated && !error)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f4f5f7] text-sm text-slate-500">
        Loading your workspace...
      </div>
    );
  }

  const sidebarContent = (
    <Navbar
      user={user}
      onLogout={handleLogout}
      resumesCount={resumes.length}
      onOpenTemplates={() => setShowNewModal(true)}
      onNavigate={() => setMobileNavOpen(false)}
    />
  );

  return (
    <div className="min-h-screen bg-[#f4f5f7] text-slate-900 flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen bg-white border-r border-slate-200/80">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div className="w-64 h-full bg-white border-r border-slate-200 shadow-xl">
            {sidebarContent}
          </div>
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileNavOpen(false)}
            className="flex-1 bg-slate-950/30"
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 bg-white/90 backdrop-blur border-b border-slate-200/80">
          <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                className="lg:hidden rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700"
              >
                Menu
              </button>
              <h1 className="text-base sm:text-lg font-semibold tracking-tight truncate">
                Resumes
              </h1>
              <span className="hidden sm:inline-block text-xs text-slate-400">
                {resumes.length} total · Updated {latestUpdateLabel} ·{" "}
                {totalSkillsCount} skills
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              {resumes.length > 0 && (
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search resumes..."
                  className="w-36 sm:w-56 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-slate-900 transition"
                />
              )}
              <button
                type="button"
                onClick={() => setShowNewModal(true)}
                className="shrink-0 rounded-xl bg-slate-900 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-slate-800 transition"
              >
                + Create New
              </button>
            </div>
          </div>
        </header>

        <main className="max-w-6xl w-full mx-auto px-4 sm:px-8 py-7">
          {error && (
            <div className="mb-5 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-96 rounded-2xl bg-white border border-slate-200/80 animate-pulse"
                />
              ))}
            </div>
          ) : resumes.length === 0 ? (
            <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center">
              <h2 className="text-base font-semibold text-slate-900">
                No resumes yet
              </h2>
              <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
                Create your first resume with ATS templates, accent colors, and
                instant PDF export.
              </p>
              <button
                type="button"
                onClick={() => setShowNewModal(true)}
                className="mt-5 rounded-xl bg-slate-900 text-white px-5 py-2.5 text-sm font-medium hover:bg-slate-800 transition"
              >
                Create Resume
              </button>
            </div>
          ) : filteredResumes.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-500">
              No resumes match &ldquo;{searchQuery}&rdquo;.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {/* Quick Create Card (FlowCV-style) */}
              <button
                type="button"
                onClick={() => setShowNewModal(true)}
                className="group flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/70 min-h-[360px] p-6 text-center hover:border-slate-900 hover:bg-white transition"
              >
                <div className="h-12 w-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center text-xl font-medium group-hover:scale-105 transition">
                  +
                </div>
                <span className="mt-3 text-sm font-semibold text-slate-900">
                  Create New Resume
                </span>
                <span className="mt-1 text-xs text-slate-500">
                  Choose a template &amp; accent color
                </span>
              </button>

              {filteredResumes.map((resume) => {
                const isLocked = Boolean(resume.deleteLocked);
                const updatedLabel =
                  formatDate(resume.updatedAt, {
                    day: "numeric",
                    month: "short",
                  }) || "Recent";

                return (
                  <article
                    key={resume._id}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-slate-300"
                  >
                    <Link
                      href={`/editor/${resume._id}`}
                      className="relative block bg-slate-100/80 p-3.5 border-b border-slate-100"
                    >
                      <div className="overflow-hidden rounded-xl ring-1 ring-slate-900/5">
                        <ResumeThumbnail resume={resume} />
                      </div>

                      <div className="pointer-events-none absolute top-5 right-5 flex items-center gap-1.5">
                        <span
                          className="h-2.5 w-2.5 rounded-full ring-2 ring-white shadow-xs"
                          style={{
                            backgroundColor: resume.accentColor || "#0f172a",
                          }}
                        />
                        {isLocked && (
                          <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-semibold text-white">
                            Locked
                          </span>
                        )}
                      </div>
                    </Link>

                    <div className="px-4 py-3 flex items-center justify-between gap-3 bg-white">
                      <Link
                        href={`/editor/${resume._id}`}
                        className="min-w-0 flex-1"
                      >
                        <h2 className="truncate text-sm font-semibold text-slate-900">
                          {resume.title || "Untitled Resume"}
                        </h2>
                        <p className="text-[11px] text-slate-400">
                          {updatedLabel}
                        </p>
                      </Link>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <Link
                          href={`/editor/${resume._id}`}
                          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-900 hover:text-white hover:border-slate-900 transition"
                        >
                          Edit
                        </Link>
                        <button
                          type="button"
                          disabled={isLocked}
                          onClick={() => handleDeleteResume(resume)}
                          title={
                            isLocked
                              ? "Deletion is locked by admin"
                              : "Delete resume"
                          }
                          aria-label="Delete resume"
                          className="rounded-lg px-2 py-1.5 text-xs text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-40 disabled:cursor-not-allowed transition"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </main>
      </div>

      <NewResumeModal
        open={showNewModal}
        onClose={() => setShowNewModal(false)}
        userName={user?.name || "uznain"}
        onCreateResume={handleCreateResume}
      />

      <ConfirmDeleteModal
        open={Boolean(resumeToDelete)}
        title="Delete Resume"
        itemName={
          resumeToDelete?.title || resumeToDelete?.personalInfo?.fullName
        }
        loading={deleting}
        error={deleteError}
        onCancel={handleCloseDeleteModal}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}