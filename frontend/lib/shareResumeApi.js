const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api").replace(/\/+$/, "");

export async function getGmailConnectUrl() {
  const res = await fetch(`${API_BASE}/auth/google/gmail/connect`, {
    method: "GET",
    credentials: "include",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Failed to get Gmail connect URL");
  return data.url;
}

export async function sendResumePdfDirect(resumeId, { to, subject }) {
  const res = await fetch(`${API_BASE}/resumes/${resumeId}/send-pdf`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ to, subject }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || "Failed to send resume PDF");
    err.code = data.code;
    throw err;
  }
  return data;
}