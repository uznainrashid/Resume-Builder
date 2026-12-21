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

/**
 * Resume editor state, validation, hydration, and save workflows ko manage karta hai.
 * @param {{ activeId: string, isAuthenticated: boolean, queryTemplate?: string | null }} params
 */
export function useResumeEditor({ activeId, isAuthenticated, queryTemplate }) {
  const [template, setTemplate] = useState("classic");
  const [accentColor, setAccentColor] = useState(DEFAULT_ACCENT);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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

        setTemplate(resolved);
        setAccentColor(doc.accentColor || DEFAULT_ACCENT);
        setResume({
          ...hydrateResumeDoc(doc),
          _id: doc?._id || activeId,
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

    setFieldErrors({});
    setSaving(true);
    try {
      const data = await apiRequest(`/resumes/${activeId}`, {
        method: "PUT",
        body: parsed.data,
      });
      const updated = data?.resume ?? data;

      if (updated && typeof updated === "object") {
        setResume((prev) => ({
          ...hydrateResumeDoc(updated),
          _id: updated._id || prev._id || activeId,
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