"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "../context/authContext";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

function getExpectedOrigin() {
  if (typeof window === "undefined") return "";
  try {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL;
    return appUrl ? new URL(appUrl).origin : window.location.origin;
  } catch {
    return window.location.origin;
  }
}

export default function ShareResumeModal({ open, onClose, resume }) {
  const pathname = usePathname();
  const { refreshUser, gmailConnected, gmailEmail } = useAuth();

  const [recipientEmail, setRecipientEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [error, setError] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [sending, setSending] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [needsGmailConnect, setNeedsGmailConnect] = useState(false);

  const formRef = useRef(null);
  const popupTimerRef = useRef(null);
  const popupRef = useRef(null);

  const resumeId = resume?._id || resume?.id;
  const draftKey = resumeId ? `gmail_share_draft_${resumeId}` : null;

  const clearPopupWatcher = () => {
    if (popupTimerRef.current) {
      clearInterval(popupTimerRef.current);
      popupTimerRef.current = null;
    }
    popupRef.current = null;
  };

  useEffect(() => {
    return () => {
      clearPopupWatcher();
    };
  }, []);

  useEffect(() => {
    if (!open || !resume) return;

    setError("");
    setStatusMsg("");
    setSending(false);
    setConnecting(false);
    setNeedsGmailConnect(false);

    const defaultSubject = resume?.title
      ? `Resume — ${resume.title}`
      : "Resume";

    if (draftKey && typeof window !== "undefined") {
      try {
        const saved = JSON.parse(sessionStorage.getItem(draftKey) || "null");
        if (saved) {
          setRecipientEmail(saved.to || "");
          setSubject(saved.subject || defaultSubject);
          return;
        }
      } catch {}
    }

    setSubject(defaultSubject);
  }, [open, resume, draftKey]);

  const sendPdfRequest = async (toValue, subjectValue) => {
    const to = String(toValue || "").trim();
    if (!to) {
      setError("Please enter a recipient email address.");
      return;
    }

    setError("");
    setStatusMsg("");
    setNeedsGmailConnect(false);
    setSending(true);

    try {
      const res = await fetch(`${API_BASE}/resumes/${resumeId}/send-pdf`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          to,
          subject:
            String(subjectValue || "").trim() ||
            `Resume — ${resume.title || "Resume"}`,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (
          data.code === "GMAIL_NOT_CONNECTED" ||
          data.code === "GMAIL_RECONNECT_REQUIRED"
        ) {
          setNeedsGmailConnect(true);
        }
        throw new Error(data.message || "Failed to send resume PDF.");
      }

      if (draftKey && typeof window !== "undefined") {
        sessionStorage.removeItem(draftKey);
      }
      setStatusMsg("Resume PDF sent to inbox!");
      setTimeout(() => {
        onClose?.();
      }, 900);
    } catch (err) {
      setError(err?.message || "Could not send email.");
    } finally {
      setSending(false);
    }
  };

  useEffect(() => {
    if (!open) return;

    const onMessage = async (event) => {
      const expectedOrigin = getExpectedOrigin();
      if (
        event.origin !== window.location.origin &&
        event.origin !== expectedOrigin
      ) {
        return;
      }
      if (event.data?.type !== "GMAIL_OAUTH_RESULT") return;

      clearPopupWatcher();
      setConnecting(false);

      if (event.data.status === "connected") {
        setNeedsGmailConnect(false);
        setStatusMsg("Gmail connected! Ab Send Mail click karein.");
        await refreshUser?.();
      } else {
        setError("Gmail connection cancelled ya failed ho gaya.");
      }
    };

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [open, refreshUser]);

  if (!open || !resume) return null;

  const handleConnectGmail = async () => {
    setError("");
    setStatusMsg("");
    setConnecting(true);
    clearPopupWatcher();

    if (draftKey && typeof window !== "undefined") {
      sessionStorage.setItem(
        draftKey,
        JSON.stringify({ to: recipientEmail, subject })
      );
    }

    try {
      const returnTo = encodeURIComponent(pathname || "/dashboard");
      const res = await fetch(
        `${API_BASE}/auth/google/gmail/connect?mode=popup&returnTo=${returnTo}`,
        {
          method: "GET",
          credentials: "include",
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) {
        throw new Error(data.message || "Could not start Gmail connection.");
      }

      const popup = window.open(
        data.url,
        "gmail_oauth_popup",
        "width=520,height=640"
      );

      if (!popup) {
        setConnecting(false);
        window.location.href = data.url;
        return;
      }

      popupRef.current = popup;
      popupTimerRef.current = setInterval(async () => {
        if (!popupRef.current || popupRef.current.closed) {
          clearPopupWatcher();
          setConnecting(false);
          await refreshUser?.();
        }
      }, 500);
    } catch (err) {
      clearPopupWatcher();
      setError(err?.message || "Failed to connect Gmail.");
      setConnecting(false);
    }
  };

  const handleDirectSend = async (e) => {
    e.preventDefault();
    await sendPdfRequest(recipientEmail, subject);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[2px]">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Send Resume via Email
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {gmailConnected && gmailEmail
                ? `Connected: ${gmailEmail}`
                : "Resume PDF directly recipient ke inbox mein attach ho kar jayega."}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              clearPopupWatcher();
              onClose?.();
            }}
            aria-label="Close"
            className="rounded-lg px-2 py-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            ✕
          </button>
        </div>

        <form ref={formRef} onSubmit={handleDirectSend} className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Recipient Email
            </label>
            <input
              type="email"
              required
              value={recipientEmail}
              onChange={(e) => setRecipientEmail(e.target.value)}
              placeholder="hr@company.com"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Subject
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Resume — Full-Stack Engineer"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>

          {error && (
            <div className="space-y-2.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700">
              <p>{error}</p>
              {needsGmailConnect && (
                <button
                  type="button"
                  onClick={handleConnectGmail}
                  disabled={connecting || sending}
                  className="rounded-lg bg-red-700 px-3 py-1.5 font-semibold text-white hover:bg-red-800 disabled:opacity-50"
                >
                  {connecting ? "Connecting..." : "Connect Gmail"}
                </button>
              )}
            </div>
          )}

          {statusMsg && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
              {statusMsg}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={handleConnectGmail}
              disabled={connecting || sending}
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              {connecting
                ? "Connecting..."
                : gmailConnected
                  ? "Reconnect Gmail"
                  : "Connect Gmail"}
            </button>

            <button
              type="submit"
              disabled={sending || connecting}
              className="rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {sending ? "Sending Mail..." : "Send Mail"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}