"use client";

import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "../lib/api";
import {
  ALLOWED_TEMPLATE_IDS,
  DEFAULT_ACCENT,
  EMPTY_RESUME,
  extractZodErrors,
  hydrateResumeDoc,
  isValidPhone,
  normalizePhoneInput,
  normalizeUrl,
  PHONE_ERROR_MESSAGE,
  resolveTemplate,
  resumeEditorSchema,
} from "../lib/resumeEditor";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.VITE_API_URL ||
  ""
).replace(/\/+$/, "");

function buildUploadEndpoint(path) {
  if (!API_BASE) return `/api${path}`;
  return API_BASE.endsWith("/api") ? `${API_BASE}${path}` : `${API_BASE}/api${path}`;
}

/**
- Resume editor state, validation, hydration, Cloudinary photo upload, and save workflows ko manage karta hai.
- @param {{ activeId: string, isAuthenticated: boolean, queryTemplate?: string | null }} params
 */
export function useResumeEditor({ activeId, isAuthenticated, queryTemplate }) {
  const [template, setTemplate] = useState("classic");
  const [accentColor, setAccentColor] = useState(DEFAULT_ACCENT);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [removingPhoto, setRemovingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [saveCount, setSaveCount] = useState(0);
  const [fieldErrors, setFieldErrors] = useState({});
  const [skillInput, setSkillInput] = useState("");
  const [resume, setResume] = useState(EMPTY_RESUME);

  // Jab user authenticated ho aur resume ID mile, backend se resume load aur hydrate karta hai
  useEffect(() => {
    if (!isAuthenticated || !activeId) return;

    const loadResume = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await apiRequest(`/resumes/${activeId}`);
        const doc = data.resume ?? data;
        const resolved = resolveTemplate(doc.template, queryTemplate);
        const hydrated = hydrateResumeDoc(doc);

        setTemplate(resolved);
        setAccentColor(doc.accentColor || DEFAULT_ACCENT);
        setResume({
          ...hydrated,
          _id: doc?._id || activeId,
          personalInfo: {
            ...hydrated.personalInfo,
            photoUrl: doc?.personalInfo?.photoUrl || hydrated.personalInfo?.photoUrl || "",
            photoPublicId:
              doc?.personalInfo?.photoPublicId || hydrated.personalInfo?.photoPublicId || "",
          },
        });
      } catch (err) {
        setError(err.message || "Failed to load resume");
      } finally {
        setLoading(false);
      }
    };

    loadResume();
  }, [isAuthenticated, activeId, queryTemplate]);

  const clearErrorKey = (key) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleTitleChange = (value) => {
    setResume((prev) => ({ ...prev, title: value }));
    clearErrorKey("title");
  };

  const handlePersonalChange = (field, value) => {
    const nextValue = field === "phone" ? normalizePhoneInput(value) : value;
    setResume((prev) => ({
      ...prev,
      personalInfo: {
        ...prev.personalInfo,
        [field]: nextValue,
      },
    }));
    clearErrorKey(`personalInfo.${field}`);
  };

  const handlePhoneBlur = () => {
    const currentPhone = resume.personalInfo?.phone || "";
    if (!isValidPhone(currentPhone, { required: false })) {
      setFieldErrors((prev) => ({
        ...prev,
        "personalInfo.phone": PHONE_ERROR_MESSAGE,
      }));
    } else {
      clearErrorKey("personalInfo.phone");
    }
  };

  // Cloudinary avatar upload + immediate DB persist
  const handlePhotoUpload = async (e) => {
    const file = e?.target?.files?.[0];
    if (!file) return;

    setPhotoError("");
    setError("");

    if (!/^image\/(png|jpe?g|webp)$/i.test(file.type)) {
      setPhotoError("Only PNG, JPG, or WEBP images are allowed.");
      e.target.value = "";
      return;
    }

    if (file.size > 3 * 1024 * 1024) {
      setPhotoError("Image must be 3MB or smaller.");
      e.target.value = "";
      return;
    }

    const formData = new FormData();
    formData.append("avatar", file);
    formData.append("scope", "resume");
    if (resume?.personalInfo?.photoPublicId) {
      formData.append("previousPublicId", resume.personalInfo.photoPublicId);
    }

    setUploadingPhoto(true);
    try {
      const res = await fetch(buildUploadEndpoint("/upload/avatar"), {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.message || "Failed to upload avatar");
      }

      const nextPhotoUrl = data?.url || data?.photoUrl || data?.secure_url || "";
      const nextPublicId = data?.publicId || data?.public_id || "";

      const nextPersonalInfo = {
        ...(resume.personalInfo || {}),
        photoUrl: nextPhotoUrl,
        photoPublicId: nextPublicId,
      };

      setResume((prev) => ({
        ...prev,
        personalInfo: {
          ...(prev.personalInfo || {}),
          photoUrl: nextPhotoUrl,
          photoPublicId: nextPublicId,
        },
      }));
      clearErrorKey("personalInfo.photoUrl");

      if (activeId) {
        const saved = await apiRequest(`/resumes/${activeId}`, {
          method: "PUT",
          body: { personalInfo: nextPersonalInfo },
        });
        const updated = saved?.resume ?? saved;
        if (updated?.personalInfo) {
          setResume((prev) => ({
            ...prev,
            personalInfo: {
              ...(prev.personalInfo || {}),
              photoUrl: updated.personalInfo.photoUrl ?? nextPhotoUrl,
              photoPublicId: updated.personalInfo.photoPublicId ?? nextPublicId,
            },
          }));
        }
      }

      setSuccessMsg("Photo uploaded and saved!");
      setTimeout(() => setSuccessMsg(""), 2500);
    } catch (err) {
      setPhotoError(err?.message || "Could not upload photo");
    } finally {
      setUploadingPhoto(false);
      if (e?.target) e.target.value = "";
    }
  };

  // Cloudinary se photo delete + immediate DB clear
  const handleRemovePhoto = async () => {
    setPhotoError("");
    setError("");

    const publicId = String(resume?.personalInfo?.photoPublicId || "").trim();
    setRemovingPhoto(true);
    try {
      if (publicId) {
        const res = await fetch(buildUploadEndpoint("/upload/avatar"), {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ publicId, scope: "resume" }),
          credentials: "include",
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data?.message || "Failed to remove avatar");
        }
      }

      const nextPersonalInfo = {
        ...(resume.personalInfo || {}),
        photoUrl: "",
        photoPublicId: "",
      };

      setResume((prev) => ({
        ...prev,
        personalInfo: {
          ...(prev.personalInfo || {}),
          photoUrl: "",
          photoPublicId: "",
        },
      }));
      clearErrorKey("personalInfo.photoUrl");

      if (activeId) {
        await apiRequest(`/resumes/${activeId}`, {
          method: "PUT",
          body: { personalInfo: nextPersonalInfo },
        });
      }

      setSuccessMsg("Photo removed!");
      setTimeout(() => setSuccessMsg(""), 2500);
    } catch (err) {
      setPhotoError(err?.message || "Could not remove photo");
    } finally {
      setRemovingPhoto(false);
    }
  };

  const addItem = (section, itemTemplate) => {
    setResume((prev) => ({
      ...prev,
      [section]: [...prev[section], { ...itemTemplate }],
    }));
  };

  const updateItem = (section, index, field, value) => {
    setResume((prev) => ({
      ...prev,
      [section]: prev[section].map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      ),
    }));
    clearErrorKey(`${section}.${index}.${field}`);
  };

  const removeItem = (section, index) => {
    setResume((prev) => ({
      ...prev,
      [section]: prev[section].filter((_, idx) => idx !== index),
    }));
    setFieldErrors((prev) => {
      const prefix = `${section}.${index}.`;
      const next = {};
      for (const [k, v] of Object.entries(prev)) {
        if (!k.startsWith(prefix)) next[k] = v;
      }
      return next;
    });
  };

  const handleAddTag = (section, value) => {
    const trimmed = String(value || "").trim();
    if (!trimmed) return;
    setResume((prev) => {
      const current = Array.isArray(prev[section]) ? prev[section] : [];
      if (current.includes(trimmed)) return prev;
      return { ...prev, [section]: [...current, trimmed] };
    });
  };

  const handleRemoveTag = (section, valueToRemove) => {
    setResume((prev) => ({
      ...prev,
      [section]: (prev[section] || []).filter((item) => item !== valueToRemove),
    }));
  };

  const handleAddSkill = (e) => {
    e?.preventDefault?.();
    const trimmed = skillInput.trim();
    if (!trimmed) return;
    handleAddTag("skills", trimmed);
    setSkillInput("");
  };

  const handleRemoveSkill = (skillToRemove) => {
    handleRemoveTag("skills", skillToRemove);
  };

  const previewResume = useMemo(
    () => ({
      ...resume,
      template,
      accentColor,
      personalInfo: {
        ...resume.personalInfo,
        photoUrl: resume.personalInfo?.photoUrl || "",
        photoPublicId: resume.personalInfo?.photoPublicId || "",
        linkedin: normalizeUrl(resume.personalInfo.linkedin),
        github: normalizeUrl(resume.personalInfo.github),
        portfolio: normalizeUrl(resume.personalInfo.portfolio),
      },
    }),
    [resume, template, accentColor]
  );

  // Client-side Zod validation ke baad backend PUT /resumes/:id par resume save karta hai
  const handleSave = async () => {
    setError("");
    setSuccessMsg("");

    const candidate = {
      ...resume,
      template,
      accentColor: accentColor || DEFAULT_ACCENT,
      personalInfo: {
        ...resume.personalInfo,
        photoUrl: resume.personalInfo?.photoUrl || "",
        photoPublicId: resume.personalInfo?.photoPublicId || "",
        linkedin: normalizeUrl(resume.personalInfo.linkedin),
        github: normalizeUrl(resume.personalInfo.github),
        portfolio: normalizeUrl(resume.personalInfo.portfolio),
      },
      projects: resume.projects.map((p) => ({
        ...p,
        liveUrl: normalizeUrl(p.liveUrl),
        repoUrl: normalizeUrl(p.repoUrl),
      })),
    };

    const parsed = resumeEditorSchema.safeParse(candidate);
    if (!parsed.success) {
      setFieldErrors(extractZodErrors(parsed));
      setError("Please fix the highlighted fields before saving.");
      return;
    }

    const payload = {
      ...parsed.data,
      personalInfo: {
        ...parsed.data.personalInfo,
        photoUrl: candidate.personalInfo.photoUrl,
        photoPublicId: candidate.personalInfo.photoPublicId,
      },
    };

    setFieldErrors({});
    setSaving(true);
    try {
      const data = await apiRequest(`/resumes/${activeId}`, {
        method: "PUT",
        body: payload,
      });
      const updated = data?.resume ?? data;

      if (updated && typeof updated === "object") {
        const hydrated = hydrateResumeDoc(updated);
        setResume((prev) => ({
          ...hydrated,
          _id: updated._id || prev._id || activeId,
          personalInfo: {
            ...hydrated.personalInfo,
            photoUrl:
              updated?.personalInfo?.photoUrl ??
              hydrated.personalInfo?.photoUrl ??
              prev.personalInfo?.photoUrl ??
              "",
            photoPublicId:
              updated?.personalInfo?.photoPublicId ??
              hydrated.personalInfo?.photoPublicId ??
              prev.personalInfo?.photoPublicId ??
              "",
          },
        }));
      }
      if (updated?.template && ALLOWED_TEMPLATE_IDS.includes(updated.template)) {
        setTemplate(updated.template);
      }
      if (updated?.accentColor) {
        setAccentColor(updated.accentColor);
      }

      setSuccessMsg("Resume saved!");
      setSaveCount((c) => c + 1);
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err) {
      if (err?.errors && typeof err.errors === "object") {
        setFieldErrors(err.errors);
      }
      setError(err.message || "Failed to save resume");
    } finally {
      setSaving(false);
    }
  };

  return {
    resume,
    template,
    setTemplate,
    loading,
    saving,
    uploadingPhoto,
    removingPhoto,
    photoError,
    error,
    successMsg,
    saveCount,
    fieldErrors,
    skillInput,
    setSkillInput,
    previewResume,
    handleTitleChange,
    handlePersonalChange,
    handlePhoneBlur,
    handlePhotoUpload,
    handleRemovePhoto,
    addItem,
    updateItem,
    removeItem,
    handleAddTag,
    handleRemoveTag,
    handleAddSkill,
    handleRemoveSkill,
    handleSave,
    accentColor,
    setAccentColor,
  };
}