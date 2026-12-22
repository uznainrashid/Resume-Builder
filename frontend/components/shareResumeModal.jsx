"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const DEFAULT_API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

function normalizeHexColor(value, fallback = "#111827") {
  const raw = String(value || "").trim();
  return /^#[0-9a-fA-F]{6}$/.test(raw) ? raw : fallback;
}

function detectTemplate(resume) {
  const raw =
    resume?.template ||
    resume?.templateKey ||
    resume?.templateId ||
    resume?.layout ||
    resume?.theme?.template ||
    "executive";
  return String(raw || "executive").toLowerCase();
}

function detectAccentColor(resume) {
  const raw =
    resume?.accentColor ||
    resume?.themeColor ||
    resume?.color ||
    resume?.theme?.accentColor ||
    resume?.theme?.primaryColor ||
    "#111827";
  return normalizeHexColor(raw, "#111827");
}

export default function ShareResumeModal({
  open,
  onClose,
  resume,
  onExportPdf,
  apiBaseUrl = DEFAULT_API_BASE,
}) {
  const [recipientEmail, setRecipientEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const closeTimerRef = useRef(null);

  const resumeId = resume?._id || resume?.id || "";
  const candidateName =
    resume?.personalInfo?.fullName || resume?.title || "Resume";

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const handleClose = useCallback(() => {
    if (loading) return;
    clearCloseTimer();
    setError("");
    setSuccess("");
    onClose?.();
  }, [loading, clearCloseTimer, onClose]);

  useEffect(() => {
    if (!open || !resume) return;
    clearCloseTimer();
    setSubject(`Resume — ${candidateName}`);
    setMessage(`Please find attached the resume PDF for ${candidateName}.`);
    setError("");
    setSuccess("");
    setLoading(false);
  }, [open, resume, candidateName, clearCloseTimer]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleClose();
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, handleClose]);

  useEffect(() => {
    return () => {
      clearCloseTimer();
    };
  }, [clearCloseTimer]);

  if (!open || !resume) return null;

  const selectedTemplate = detectTemplate(resume);
  const selectedColor = detectAccentColor(resume);

  async function handleSendMail(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    const trimmedEmail = recipientEmail.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid recipient email.");
      return;
    }

    if (!resumeId) {
      setError("Resume ID is missing. Please save the resume first.");
      return;
    }

    try {
      setLoading(true);
      const cleanBase = String(apiBaseUrl || DEFAULT_API_BASE)
        .replace(/\/+$/, "")
        .replace(/\/api$/, "");

      const res = await fetch(`${cleanBase}/api/resumes/${resumeId}/send-pdf`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          to: trimmedEmail,
          subject: subject.trim(),
          message: message.trim(),
          template: selectedTemplate,
          accentColor: selectedColor,
          resumeSnapshot: {
            ...resume,
            template: selectedTemplate,
            accentColor: selectedColor,
          },
        }),
      });

      const data = await res.json().catch(() => ({}));
     
      if (!res.ok) {
        setError(data?.message || "Failed to send resume PDF.");
        return;
      }

      setSuccess(`Resume PDF sent to ${trimmedEmail}.`);
      setRecipientEmail("");
      clearCloseTimer();
      closeTimerRef.current = setTimeout(() => {
        onClose?.();
      }, 900);
    } catch {
      setError("Network error while sending resume PDF.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-resume-modal-title"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2
              id="share-resume-modal-title"
              className="text-lg font-semibold tracking-tight text-slate-900"
            >
              Send Resume via Email
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-500">
              Send a PDF copy of{" "}
              <span className="font-medium text-slate-900">
                &ldquo;{candidateName}&rdquo;
              </span>{" "}
              using your selected template and accent color.
            </p>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={handleClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSendMail} className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Recipient Email
            </label>
            <input
              type="email"
              required
              value={recipientEmail}
              onChange={(e) => setRecipientEmail(e.target.value)}
              placeholder="recruiter@company.com"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Subject
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Message (optional)
            </label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>

          {error ? (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
              {error}
            </div>
          ) : null}

          {success ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-700">
              {success}
            </div>
          ) : null}

          <div className="mt-5 flex items-center justify-between gap-2 pt-1">
            {typeof onExportPdf === "function" ? (
              <button
                type="button"
                disabled={loading}
                onClick={onExportPdf}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Print / PDF
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={loading}
                onClick={handleClose}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="rounded-full bg-slate-900 px-5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
              >
                {loading ? "Sending..." : "Send Email"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}