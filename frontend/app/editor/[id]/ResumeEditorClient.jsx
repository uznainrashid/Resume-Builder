// "use client";

// import { useEffect, useMemo, useState } from "react";
// import { useRouter, useSearchParams } from "next/navigation";
// import Link from "next/link";
// import { z } from "zod";
// import { useAuth } from "../../../context/authContext";
// import { apiRequest } from "../../../lib/api";
// import { RESUME_TEMPLATES } from "../../../lib/resumeTemplate";
// import ResumePreview from "../../../components/ResumePreview";

// const ALLOWED_TEMPLATE_IDS = RESUME_TEMPLATES.map((t) => t.id);
// const DEFAULT_ACCENT = "#0f172a";

// const PHONE_REGEX = /^\+?[\d\s\-()]{7,20}$/;

// const normalizeUrl = (val = "") => {
//   const trimmed = String(val || "").trim();
//   if (!trimmed) return "";
//   if (/^https?:\/\//i.test(trimmed)) return trimmed;
//   return `https://${trimmed}`;
// };

// const isValidPhone = (val = "") => {
//   const trimmed = String(val || "").trim();
//   if (!trimmed) return true;
//   if (!PHONE_REGEX.test(trimmed)) return false;
//   const digits = trimmed.replace(/\D/g, "");
//   return digits.length >= 7 && digits.length <= 15;
// };

// const isValidUrl = (val = "") => {
//   const trimmed = String(val || "").trim();
//   if (!trimmed) return true;
//   try {
//     const parsed = new URL(normalizeUrl(trimmed));
//     return (
//       ["http:", "https:"].includes(parsed.protocol) &&
//       parsed.hostname.includes(".")
//     );
//   } catch {
//     return false;
//   }
// };

// const optionalUrlSchema = z
//   .string()
//   .trim()
//   .optional()
//   .default("")
//   .refine(isValidUrl, "Please enter a valid URL (e.g. github.com/username)");

// const resumeEditorSchema = z.object({
//   title: z.string().trim().min(1, "Resume title is required"),
//   template: z.enum(ALLOWED_TEMPLATE_IDS).default("classic"),
//   accentColor: z.string().trim().default(DEFAULT_ACCENT),
//   personalInfo: z.object({
//     fullName: z.string().trim().min(1, "Full name is required"),
//     roleTitle: z.string().trim().optional().default(""),
//     photoUrl: z.string().trim().optional().default(""),
//     email: z
//       .string()
//       .trim()
//       .min(1, "Email is required")
//       .email("Please enter a valid email address"),
//     phone: z
//       .string()
//       .trim()
//       .optional()
//       .default("")
//       .refine(
//         isValidPhone,
//         "Enter a valid phone number (e.g. +92 300 1234567)"
//       ),
//     location: z.string().trim().optional().default(""),
//     linkedin: optionalUrlSchema,
//     github: optionalUrlSchema,
//     portfolio: optionalUrlSchema,
//     summary: z.string().trim().optional().default(""),
//   }),
//   education: z.array(
//     z.object({
//       institution: z.string().trim().min(1, "Institution is required"),
//       degree: z.string().trim().min(1, "Degree is required"),
//       fieldOfStudy: z.string().trim().optional().default(""),
//       startDate: z.string().trim().optional().default(""),
//       endDate: z.string().trim().optional().default(""),
//       grade: z.string().trim().optional().default(""),
//     })
//   ),
//   experience: z.array(
//     z.object({
//       company: z.string().trim().min(1, "Company is required"),
//       position: z.string().trim().min(1, "Position is required"),
//       location: z.string().trim().optional().default(""),
//       startDate: z.string().trim().optional().default(""),
//       endDate: z.string().trim().optional().default(""),
//       current: z.boolean().optional().default(false),
//       description: z.string().trim().optional().default(""),
//     })
//   ),
//   projects: z.array(
//     z.object({
//       name: z.string().trim().min(1, "Project name is required"),
//       techStack: z.string().trim().optional().default(""),
//       liveUrl: optionalUrlSchema,
//       repoUrl: optionalUrlSchema,
//       description: z.string().trim().optional().default(""),
//     })
//   ),
//   skills: z.array(z.string().trim().min(1)),
//   languages: z.array(z.string().trim().min(1)).optional().default([]),
//   certifications: z.array(z.string().trim().min(1)).optional().default([]),
//   hobbies: z.array(z.string().trim().min(1)).optional().default([]),
// });

// function extractZodErrors(result) {
//   if (result.success) return {};
//   const map = {};
//   for (const issue of result.error.issues) {
//     const pathKey = issue.path.join(".");
//     if (!map[pathKey]) {
//       map[pathKey] = issue.message;
//     }
//   }
//   return map;
// }

// const emptyEducation = {
//   institution: "",
//   degree: "",
//   fieldOfStudy: "",
//   startDate: "",
//   endDate: "",
//   grade: "",
// };

// const emptyExperience = {
//   company: "",
//   position: "",
//   location: "",
//   startDate: "",
//   endDate: "",
//   current: false,
//   description: "",
// };

// const emptyProject = {
//   name: "",
//   techStack: "",
//   liveUrl: "",
//   repoUrl: "",
//   description: "",
// };

// function resolveTemplate(docTemplate, queryTemplate) {
//   if (docTemplate && ALLOWED_TEMPLATE_IDS.includes(docTemplate)) {
//     return docTemplate;
//   }
//   if (queryTemplate && ALLOWED_TEMPLATE_IDS.includes(queryTemplate)) {
//     return queryTemplate;
//   }
//   if (typeof window !== "undefined") {
//     try {
//       const raw = sessionStorage.getItem("pendingResumeDraft");
//       if (raw) {
//         const parsed = JSON.parse(raw);
//         if (parsed?.template && ALLOWED_TEMPLATE_IDS.includes(parsed.template)) {
//           return parsed.template;
//         }
//       }
//     } catch {
//       // ignore storage errors
//     }
//   }
//   return "classic";
// }

// export default function ResumeEditorPage({ resumeId, id }) {
//   const activeId = resumeId || id;
//   const router = useRouter();
//   const searchParams = useSearchParams();
//   const queryTemplate = searchParams.get("template");
//   const { isAuthenticated, loading: authLoading } = useAuth();

//   const [template, setTemplate] = useState("classic");
//   const [accentColor, setAccentColor] = useState(DEFAULT_ACCENT);
//   const [loading, setLoading] = useState(true);
//   const [saving, setSaving] = useState(false);
//   const [error, setError] = useState("");
//   const [successMsg, setSuccessMsg] = useState("");
//   const [fieldErrors, setFieldErrors] = useState({});
//   const [skillInput, setSkillInput] = useState("");

//   const [resume, setResume] = useState({
//     title: "",
//     personalInfo: {
//       fullName: "",
//       roleTitle: "",
//       photoUrl: "",
//       email: "",
//       phone: "",
//       location: "",
//       linkedin: "",
//       github: "",
//       portfolio: "",
//       summary: "",
//     },
//     education: [],
//     experience: [],
//     projects: [],
//     skills: [],
//     languages: [],
//     certifications: [],
//     hobbies: [],
//   });

//   useEffect(() => {
//     if (!authLoading && !isAuthenticated) {
//       router.replace("/login");
//     }
//   }, [authLoading, isAuthenticated, router]);

//   useEffect(() => {
//     if (!isAuthenticated || !activeId) return;

//     const loadResume = async () => {
//       setLoading(true);
//       setError("");
//       try {
//         const data = await apiRequest(`/resumes/${activeId}`);
//         const doc = data.resume ?? data;
//         const resolved = resolveTemplate(doc.template, queryTemplate);

//         setTemplate(resolved);
//         setAccentColor(doc.accentColor || DEFAULT_ACCENT);
//         setResume({
//           title: doc.title || "",
//           personalInfo: {
//             fullName: doc.personalInfo?.fullName || "",
//             roleTitle: doc.personalInfo?.roleTitle || "",
//             photoUrl: doc.personalInfo?.photoUrl || "",
//             email: doc.personalInfo?.email || "",
//             phone: doc.personalInfo?.phone || "",
//             location: doc.personalInfo?.location || "",
//             linkedin: doc.personalInfo?.linkedin || "",
//             github: doc.personalInfo?.github || "",
//             portfolio: doc.personalInfo?.portfolio || "",
//             summary: doc.personalInfo?.summary || "",
//           },
//           education: Array.isArray(doc.education) ? doc.education : [],
//           experience: Array.isArray(doc.experience) ? doc.experience : [],
//           projects: Array.isArray(doc.projects) ? doc.projects : [],
//           skills: Array.isArray(doc.skills) ? doc.skills : [],
//           languages: Array.isArray(doc.languages) ? doc.languages : [],
//           certifications: Array.isArray(doc.certifications)
//             ? doc.certifications
//             : [],
//           hobbies: Array.isArray(doc.hobbies) ? doc.hobbies : [],
//         });
//       } catch (err) {
//         setError(err.message || "Failed to load resume");
//       } finally {
//         setLoading(false);
//       }
//     };

//     loadResume();
//   }, [isAuthenticated, activeId, queryTemplate]);

//   const clearErrorKey = (key) => {
//     setFieldErrors((prev) => {
//       if (!prev[key]) return prev;
//       const next = { ...prev };
//       delete next[key];
//       return next;
//     });
//   };

//   const handleTitleChange = (value) => {
//     setResume((prev) => ({ ...prev, title: value }));
//     clearErrorKey("title");
//   };

//   const handlePersonalChange = (field, value) => {
//     setResume((prev) => ({
//       ...prev,
//       personalInfo: {
//         ...prev.personalInfo,
//         [field]: value,
//       },
//     }));
//     clearErrorKey(`personalInfo.${field}`);
//   };

//   const addItem = (section, itemTemplate) => {
//     setResume((prev) => ({
//       ...prev,
//       [section]: [...prev[section], { ...itemTemplate }],
//     }));
//   };

//   const updateItem = (section, index, field, value) => {
//     setResume((prev) => ({
//       ...prev,
//       [section]: prev[section].map((item, idx) =>
//         idx === index ? { ...item, [field]: value } : item
//       ),
//     }));
//     clearErrorKey(`${section}.${index}.${field}`);
//   };

//   const removeItem = (section, index) => {
//     setResume((prev) => ({
//       ...prev,
//       [section]: prev[section].filter((_, idx) => idx !== index),
//     }));
//     setFieldErrors((prev) => {
//       const prefix = `${section}.${index}.`;
//       const next = {};
//       for (const [k, v] of Object.entries(prev)) {
//         if (!k.startsWith(prefix)) next[k] = v;
//       }
//       return next;
//     });
//   };

//   const handleAddSkill = (e) => {
//     e.preventDefault();
//     const trimmed = skillInput.trim();
//     if (!trimmed) return;
//     if (!resume.skills.includes(trimmed)) {
//       setResume((prev) => ({
//         ...prev,
//         skills: [...prev.skills, trimmed],
//       }));
//     }
//     setSkillInput("");
//   };

//   const handleRemoveSkill = (skillToRemove) => {
//     setResume((prev) => ({
//       ...prev,
//       skills: prev.skills.filter((s) => s !== skillToRemove),
//     }));
//   };

//   const previewResume = useMemo(
//     () => ({
//       ...resume,
//       template,
//       accentColor,
//       personalInfo: {
//         ...resume.personalInfo,
//         linkedin: normalizeUrl(resume.personalInfo.linkedin),
//         github: normalizeUrl(resume.personalInfo.github),
//         portfolio: normalizeUrl(resume.personalInfo.portfolio),
//       },
//     }),
//     [resume, template, accentColor]
//   );

//   const handleSave = async () => {
//     setError("");
//     setSuccessMsg("");

//     const candidate = {
//       ...resume,
//       template,
//       accentColor: accentColor || DEFAULT_ACCENT,
//       personalInfo: {
//         ...resume.personalInfo,
//         linkedin: normalizeUrl(resume.personalInfo.linkedin),
//         github: normalizeUrl(resume.personalInfo.github),
//         portfolio: normalizeUrl(resume.personalInfo.portfolio),
//       },
//       projects: resume.projects.map((p) => ({
//         ...p,
//         liveUrl: normalizeUrl(p.liveUrl),
//         repoUrl: normalizeUrl(p.repoUrl),
//       })),
//     };

//     const parsed = resumeEditorSchema.safeParse(candidate);
//     if (!parsed.success) {
//       setFieldErrors(extractZodErrors(parsed));
//       setError("Please fix the highlighted fields before saving.");
//       return;
//     }

//     setFieldErrors({});
//     setSaving(true);
//     try {
//       const data = await apiRequest(`/resumes/${activeId}`, {
//         method: "PUT",
//         body: parsed.data,
//       });
//       const updated = data?.resume ?? data;
//       if (updated?.template && ALLOWED_TEMPLATE_IDS.includes(updated.template)) {
//         setTemplate(updated.template);
//       }
//       if (updated?.accentColor) {
//         setAccentColor(updated.accentColor);
//       }
//       setSuccessMsg("Resume saved!");
//       setTimeout(() => setSuccessMsg(""), 3000);
//     } catch (err) {
//       if (err?.errors && typeof err.errors === "object") {
//         setFieldErrors(err.errors);
//       }
//       setError(err.message || "Failed to save resume");
//     } finally {
//       setSaving(false);
//     }
//   };

//   if (authLoading || loading) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gray-50 text-sm text-gray-500">
//         Loading editor...
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gray-100">
//       {/* Top Toolbar (hidden during print) */}
//       <header className="bg-white border-b border-gray-200 sticky top-0 z-10 print:hidden">
//         <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
//           <div className="flex items-center gap-3">
//             <Link
//               href="/dashboard"
//               className="text-sm text-gray-600 hover:text-black"
//             >
//               ← Dashboard
//             </Link>
//             <span className="text-gray-300">|</span>
//             <span className="text-sm font-semibold text-gray-900 truncate max-w-xs">
//               {resume.title || "Untitled Resume"}
//             </span>
//           </div>

//           <div className="flex flex-wrap items-center gap-2">
//             {successMsg && (
//               <span className="text-xs font-medium text-green-700 bg-green-50 border border-green-200 px-2.5 py-1 rounded-md">
//                 {successMsg}
//               </span>
//             )}
//             {error && (
//               <span className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 px-2.5 py-1 rounded-md">
//                 {error}
//               </span>
//             )}

//             {/* 5-Template Switcher (monochrome black for now) */}
//             <select
//               aria-label="Resume template"
//               value={template}
//               onChange={(e) => setTemplate(e.target.value)}
//               className="rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-xs sm:text-sm font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-black"
//             >
//               {RESUME_TEMPLATES.map((tpl) => (
//                 <option key={tpl.id} value={tpl.id}>
//                   {tpl.name}
//                 </option>
//               ))}
//             </select>

//             <button
//               type="button"
//               onClick={() => window.print()}
//               className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
//             >
//               Print / PDF
//             </button>
//             <button
//               type="button"
//               onClick={handleSave}
//               disabled={saving}
//               className="rounded-lg bg-black text-white px-4 py-1.5 text-sm font-medium hover:bg-gray-800 disabled:opacity-50"
//             >
//               {saving ? "Saving..." : "Save"}
//             </button>
//           </div>
//         </div>
//       </header>

//       {/* Split Workspace */}
//       <div className="max-w-7xl mx-auto p-4 grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
//         {/* Left: Editor Form (hidden during print) */}
//         <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-6 print:hidden">
//           {/* Resume Title */}
//           <div>
//             <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">
//               Resume Title <span className="text-red-500">*</span>
//             </label>
//             <input
//               type="text"
//               value={resume.title}
//               onChange={(e) => handleTitleChange(e.target.value)}
//               placeholder="e.g. Full Stack Developer Resume"
//               className={`w-full rounded-lg border px-3 py-2 text-sm text-gray-900 ${
//                 fieldErrors.title ? "border-red-500" : "border-gray-300"
//               }`}
//             />
//             {fieldErrors.title && (
//               <p className="mt-1 text-xs text-red-600">{fieldErrors.title}</p>
//             )}
//           </div>

//           {/* Personal Info */}
//           <section className="space-y-3 border-t pt-4">
//             <h2 className="text-sm font-bold text-gray-900">Personal Info</h2>
//             <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
//               <div>
//                 <input
//                   type="text"
//                   placeholder="Full Name *"
//                   value={resume.personalInfo.fullName}
//                   onChange={(e) =>
//                     handlePersonalChange("fullName", e.target.value)
//                   }
//                   className={`w-full rounded-lg border px-3 py-2 text-sm ${
//                     fieldErrors["personalInfo.fullName"]
//                       ? "border-red-500"
//                       : "border-gray-300"
//                   }`}
//                 />
//                 {fieldErrors["personalInfo.fullName"] && (
//                   <p className="mt-1 text-xs text-red-600">
//                     {fieldErrors["personalInfo.fullName"]}
//                   </p>
//                 )}
//               </div>

//               <div>
//                 <input
//                   type="text"
//                   placeholder="Role / Headline (e.g. Full-Stack Developer)"
//                   value={resume.personalInfo.roleTitle}
//                   onChange={(e) =>
//                     handlePersonalChange("roleTitle", e.target.value)
//                   }
//                   className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
//                 />
//               </div>

//               <div>
//                 <input
//                   type="email"
//                   placeholder="Email *"
//                   value={resume.personalInfo.email}
//                   onChange={(e) => handlePersonalChange("email", e.target.value)}
//                   className={`w-full rounded-lg border px-3 py-2 text-sm ${
//                     fieldErrors["personalInfo.email"]
//                       ? "border-red-500"
//                       : "border-gray-300"
//                   }`}
//                 />
//                 {fieldErrors["personalInfo.email"] && (
//                   <p className="mt-1 text-xs text-red-600">
//                     {fieldErrors["personalInfo.email"]}
//                   </p>
//                 )}
//               </div>

//               <div>
//                 <input
//                   type="text"
//                   placeholder="Phone (e.g. +92 300 1234567)"
//                   value={resume.personalInfo.phone}
//                   onChange={(e) => handlePersonalChange("phone", e.target.value)}
//                   className={`w-full rounded-lg border px-3 py-2 text-sm ${
//                     fieldErrors["personalInfo.phone"]
//                       ? "border-red-500"
//                       : "border-gray-300"
//                   }`}
//                 />
//                 {fieldErrors["personalInfo.phone"] && (
//                   <p className="mt-1 text-xs text-red-600">
//                     {fieldErrors["personalInfo.phone"]}
//                   </p>
//                 )}
//               </div>

//               <input
//                 type="text"
//                 placeholder="Location (e.g. Lahore, Pakistan)"
//                 value={resume.personalInfo.location}
//                 onChange={(e) =>
//                   handlePersonalChange("location", e.target.value)
//                 }
//                 className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
//               />

//               <div>
//                 <input
//                   type="text"
//                   placeholder="LinkedIn URL"
//                   value={resume.personalInfo.linkedin}
//                   onChange={(e) =>
//                     handlePersonalChange("linkedin", e.target.value)
//                   }
//                   className={`w-full rounded-lg border px-3 py-2 text-sm ${
//                     fieldErrors["personalInfo.linkedin"]
//                       ? "border-red-500"
//                       : "border-gray-300"
//                   }`}
//                 />
//                 {fieldErrors["personalInfo.linkedin"] && (
//                   <p className="mt-1 text-xs text-red-600">
//                     {fieldErrors["personalInfo.linkedin"]}
//                   </p>
//                 )}
//               </div>

//               <div>
//                 <input
//                   type="text"
//                   placeholder="GitHub URL"
//                   value={resume.personalInfo.github}
//                   onChange={(e) =>
//                     handlePersonalChange("github", e.target.value)
//                   }
//                   className={`w-full rounded-lg border px-3 py-2 text-sm ${
//                     fieldErrors["personalInfo.github"]
//                       ? "border-red-500"
//                       : "border-gray-300"
//                   }`}
//                 />
//                 {fieldErrors["personalInfo.github"] && (
//                   <p className="mt-1 text-xs text-red-600">
//                     {fieldErrors["personalInfo.github"]}
//                   </p>
//                 )}
//               </div>

//               <div>
//                 <input
//                   type="text"
//                   placeholder="Portfolio URL"
//                   value={resume.personalInfo.portfolio}
//                   onChange={(e) =>
//                     handlePersonalChange("portfolio", e.target.value)
//                   }
//                   className={`w-full rounded-lg border px-3 py-2 text-sm ${
//                     fieldErrors["personalInfo.portfolio"]
//                       ? "border-red-500"
//                       : "border-gray-300"
//                   }`}
//                 />
//                 {fieldErrors["personalInfo.portfolio"] && (
//                   <p className="mt-1 text-xs text-red-600">
//                     {fieldErrors["personalInfo.portfolio"]}
//                   </p>
//                 )}
//               </div>
//             </div>
//             <textarea
//               rows={3}
//               placeholder="Professional Summary..."
//               value={resume.personalInfo.summary}
//               onChange={(e) => handlePersonalChange("summary", e.target.value)}
//               className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
//             />
//           </section>

//           {/* Experience */}
//           <section className="space-y-3 border-t pt-4">
//             <div className="flex items-center justify-between">
//               <h2 className="text-sm font-bold text-gray-900">Experience</h2>
//               <button
//                 type="button"
//                 onClick={() => addItem("experience", emptyExperience)}
//                 className="text-xs font-medium text-black underline"
//               >
//                 + Add Experience
//               </button>
//             </div>
//             {resume.experience.map((exp, idx) => (
//               <div
//                 key={idx}
//                 className="p-3 border border-gray-200 rounded-lg space-y-2 bg-gray-50"
//               >
//                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
//                   <div>
//                     <input
//                       type="text"
//                       placeholder="Position / Role *"
//                       value={exp.position || ""}
//                       onChange={(e) =>
//                         updateItem("experience", idx, "position", e.target.value)
//                       }
//                       className={`w-full rounded border bg-white px-2.5 py-1.5 text-sm ${
//                         fieldErrors[`experience.${idx}.position`]
//                           ? "border-red-500"
//                           : "border-gray-300"
//                       }`}
//                     />
//                     {fieldErrors[`experience.${idx}.position`] && (
//                       <p className="mt-1 text-xs text-red-600">
//                         {fieldErrors[`experience.${idx}.position`]}
//                       </p>
//                     )}
//                   </div>

//                   <div>
//                     <input
//                       type="text"
//                       placeholder="Company *"
//                       value={exp.company || ""}
//                       onChange={(e) =>
//                         updateItem("experience", idx, "company", e.target.value)
//                       }
//                       className={`w-full rounded border bg-white px-2.5 py-1.5 text-sm ${
//                         fieldErrors[`experience.${idx}.company`]
//                           ? "border-red-500"
//                           : "border-gray-300"
//                       }`}
//                     />
//                     {fieldErrors[`experience.${idx}.company`] && (
//                       <p className="mt-1 text-xs text-red-600">
//                         {fieldErrors[`experience.${idx}.company`]}
//                       </p>
//                     )}
//                   </div>

//                   <input
//                     type="text"
//                     placeholder="Start Date (e.g. 2025-06)"
//                     value={exp.startDate || ""}
//                     onChange={(e) =>
//                       updateItem("experience", idx, "startDate", e.target.value)
//                     }
//                     className="rounded border border-gray-300 bg-white px-2.5 py-1.5 text-sm"
//                   />
//                   <input
//                     type="text"
//                     placeholder="End Date (e.g. Present)"
//                     value={exp.endDate || ""}
//                     onChange={(e) =>
//                       updateItem("experience", idx, "endDate", e.target.value)
//                     }
//                     className="rounded border border-gray-300 bg-white px-2.5 py-1.5 text-sm"
//                   />
//                 </div>
//                 <textarea
//                   rows={2}
//                   placeholder="Key responsibilities & achievements..."
//                   value={exp.description || ""}
//                   onChange={(e) =>
//                     updateItem("experience", idx, "description", e.target.value)
//                   }
//                   className="w-full rounded border border-gray-300 bg-white px-2.5 py-1.5 text-sm"
//                 />
//                 <div className="text-right">
//                   <button
//                     type="button"
//                     onClick={() => removeItem("experience", idx)}
//                     className="text-xs text-red-600 hover:underline"
//                   >
//                     Remove
//                   </button>
//                 </div>
//               </div>
//             ))}
//           </section>

//           {/* Education */}
//           <section className="space-y-3 border-t pt-4">
//             <div className="flex items-center justify-between">
//               <h2 className="text-sm font-bold text-gray-900">Education</h2>
//               <button
//                 type="button"
//                 onClick={() => addItem("education", emptyEducation)}
//                 className="text-xs font-medium text-black underline"
//               >
//                 + Add Education
//               </button>
//             </div>
//             {resume.education.map((edu, idx) => (
//               <div
//                 key={idx}
//                 className="p-3 border border-gray-200 rounded-lg space-y-2 bg-gray-50"
//               >
//                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
//                   <div>
//                     <input
//                       type="text"
//                       placeholder="Degree (e.g. BS Computer Science) *"
//                       value={edu.degree || ""}
//                       onChange={(e) =>
//                         updateItem("education", idx, "degree", e.target.value)
//                       }
//                       className={`w-full rounded border bg-white px-2.5 py-1.5 text-sm ${
//                         fieldErrors[`education.${idx}.degree`]
//                           ? "border-red-500"
//                           : "border-gray-300"
//                       }`}
//                     />
//                     {fieldErrors[`education.${idx}.degree`] && (
//                       <p className="mt-1 text-xs text-red-600">
//                         {fieldErrors[`education.${idx}.degree`]}
//                       </p>
//                     )}
//                   </div>

//                   <div>
//                     <input
//                       type="text"
//                       placeholder="Institution *"
//                       value={edu.institution || ""}
//                       onChange={(e) =>
//                         updateItem(
//                           "education",
//                           idx,
//                           "institution",
//                           e.target.value
//                         )
//                       }
//                       className={`w-full rounded border bg-white px-2.5 py-1.5 text-sm ${
//                         fieldErrors[`education.${idx}.institution`]
//                           ? "border-red-500"
//                           : "border-gray-300"
//                       }`}
//                     />
//                     {fieldErrors[`education.${idx}.institution`] && (
//                       <p className="mt-1 text-xs text-red-600">
//                         {fieldErrors[`education.${idx}.institution`]}
//                       </p>
//                     )}
//                   </div>

//                   <input
//                     type="text"
//                     placeholder="Start - End (e.g. 2022 - 2026)"
//                     value={edu.startDate || ""}
//                     onChange={(e) =>
//                       updateItem("education", idx, "startDate", e.target.value)
//                     }
//                     className="rounded border border-gray-300 bg-white px-2.5 py-1.5 text-sm"
//                   />
//                   <input
//                     type="text"
//                     placeholder="Grade / CGPA"
//                     value={edu.grade || ""}
//                     onChange={(e) =>
//                       updateItem("education", idx, "grade", e.target.value)
//                     }
//                     className="rounded border border-gray-300 bg-white px-2.5 py-1.5 text-sm"
//                   />
//                 </div>
//                 <div className="text-right">
//                   <button
//                     type="button"
//                     onClick={() => removeItem("education", idx)}
//                     className="text-xs text-red-600 hover:underline"
//                   >
//                     Remove
//                   </button>
//                 </div>
//               </div>
//             ))}
//           </section>

//           {/* Projects */}
//           <section className="space-y-3 border-t pt-4">
//             <div className="flex items-center justify-between">
//               <h2 className="text-sm font-bold text-gray-900">Projects</h2>
//               <button
//                 type="button"
//                 onClick={() => addItem("projects", emptyProject)}
//                 className="text-xs font-medium text-black underline"
//               >
//                 + Add Project
//               </button>
//             </div>
//             {resume.projects.map((proj, idx) => (
//               <div
//                 key={idx}
//                 className="p-3 border border-gray-200 rounded-lg space-y-2 bg-gray-50"
//               >
//                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
//                   <div>
//                     <input
//                       type="text"
//                       placeholder="Project Name *"
//                       value={proj.name || ""}
//                       onChange={(e) =>
//                         updateItem("projects", idx, "name", e.target.value)
//                       }
//                       className={`w-full rounded border bg-white px-2.5 py-1.5 text-sm ${
//                         fieldErrors[`projects.${idx}.name`]
//                           ? "border-red-500"
//                           : "border-gray-300"
//                       }`}
//                     />
//                     {fieldErrors[`projects.${idx}.name`] && (
//                       <p className="mt-1 text-xs text-red-600">
//                         {fieldErrors[`projects.${idx}.name`]}
//                       </p>
//                     )}
//                   </div>

//                   <input
//                     type="text"
//                     placeholder="Tech Stack"
//                     value={proj.techStack || ""}
//                     onChange={(e) =>
//                       updateItem("projects", idx, "techStack", e.target.value)
//                     }
//                     className="rounded border border-gray-300 bg-white px-2.5 py-1.5 text-sm"
//                   />
//                 </div>
//                 <textarea
//                   rows={2}
//                   placeholder="Project description..."
//                   value={proj.description || ""}
//                   onChange={(e) =>
//                     updateItem("projects", idx, "description", e.target.value)
//                   }
//                   className="w-full rounded border border-gray-300 bg-white px-2.5 py-1.5 text-sm"
//                 />
//                 <div className="text-right">
//                   <button
//                     type="button"
//                     onClick={() => removeItem("projects", idx)}
//                     className="text-xs text-red-600 hover:underline"
//                   >
//                     Remove
//                   </button>
//                 </div>
//               </div>
//             ))}
//           </section>

//           {/* Skills */}
//           <section className="space-y-3 border-t pt-4">
//             <h2 className="text-sm font-bold text-gray-900">Skills</h2>
//             <form onSubmit={handleAddSkill} className="flex gap-2">
//               <input
//                 type="text"
//                 placeholder="Add a skill (e.g. Next.js)"
//                 value={skillInput}
//                 onChange={(e) => setSkillInput(e.target.value)}
//                 className="flex-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm"
//               />
//               <button
//                 type="submit"
//                 className="rounded-lg bg-gray-900 text-white px-3 py-1.5 text-sm font-medium"
//               >
//                 Add
//               </button>
//             </form>
//             <div className="flex flex-wrap gap-2">
//               {resume.skills.map((skill) => (
//                 <span
//                   key={skill}
//                   className="inline-flex items-center gap-1.5 bg-gray-100 text-gray-800 text-xs px-2.5 py-1 rounded-full"
//                 >
//                   {skill}
//                   <button
//                     type="button"
//                     onClick={() => handleRemoveSkill(skill)}
//                     className="text-gray-500 hover:text-red-600"
//                   >
//                     ×
//                   </button>
//                 </span>
//               ))}
//             </div>
//           </section>
//         </div>

//         {/* Right: Live Resume Preview */}
//         <ResumePreview resume={previewResume} template={template} />
//       </div>
//     </div>
//   );
// }












"use client";



import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "../../../context/authContext";
import { useResumeEditor } from "../../../hooks/useResumeEditor";
import ResumeEditorToolbar from "../../../components/editor/ResumeEditorToolBar";
import ResumeEditorForm from "../../../components/editor/ResumeEditorForm";
import ResumePreview from "../../../components/ResumePreview";
import ShareResumeModal from "../../../components/shareResumeModal";

export default function ResumeEditorPage({ resumeId, id }) {
  const activeId = resumeId || id;
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryTemplate = searchParams.get("template");
  const { isAuthenticated, loading: authLoading } = useAuth();

  const editor = useResumeEditor({
    activeId,
    isAuthenticated,
    queryTemplate,
  });

const [shareModalOpen, setShareModalOpen] = useState(false)

const handleShareGmail = async () => {
  if (editor.saving) return;

  if (editor.isDirty) {
    const saved = await editor.handleSave();
    if (!saved) return;
  }

  setShareModalOpen(true);
};

  // Unauthenticated users ko login par redirect karta hai
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [authLoading, isAuthenticated, router]);

 // // Save ke saath wale Gmail button se modal kholta hai
  // const handleShareGmail = () => {
  //   setShareModalOpen(true);
  // };

  if (authLoading || editor.loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 text-sm text-gray-500">
        Loading editor...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 print:bg-white">
      <ResumeEditorToolbar
        title={editor.resume.title}
        template={editor.template}
        onTemplateChange={editor.setTemplate}
        accentColor={editor.accentColor}
        onAccentColorChange={editor.setAccentColor}
        onPrint={() => window.print()}
        onShareGmail={handleShareGmail}
        onSave={editor.handleSave}
        saving={editor.saving}
        error={editor.error}
        successMsg={editor.successMsg}
      />

      <div className="max-w-7xl mx-auto p-4 grid grid-cols-1 lg:grid-cols-2 gap-6 items-start print:block print:p-0">
        <div className="print:hidden">
          <ResumeEditorForm editor={editor} />
        </div>

        <div className="lg:sticky lg:top-20 min-w-0 resume-print-sheet">
          <ResumePreview
            resume={editor.previewResume}
            template={editor.template}
          />
        </div>
      </div>
<ShareResumeModal
  open={shareModalOpen}
  onClose={() => setShareModalOpen(false)}
  resume={{
    ...editor.previewResume,
    template: editor.template || editor.previewResume?.template,
    accentColor: editor.accentColor || editor.previewResume?.accentColor,
  }}
  onExportPdf={() => window.print()}
/>
    </div>
  );
}