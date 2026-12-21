const RAW_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://resume-builder-liard-nine.vercel.app/api";
const BASE_URL = RAW_BASE_URL.replace(/\/+$/, "");
console.log("base Url: ", BASE_URL)

function buildApiError(res, data) {
  const message =
    data?.message ||
    (res.status === 429
      ? "Too many requests. Please try again later."
      : "Something went wrong");

  const error = new Error(message);
  error.status = res.status;
  error.data = data;
  error.requiresVerification = Boolean(data?.requiresVerification);
  error.email = data?.email;
  return error;
}

export async function apiRequest(
  endpoint,
  { method = "GET", body, headers = {}, signal } = {}
) {
  const normalizedEndpoint = endpoint.startsWith("/")
    ? endpoint
    : `/${endpoint}`;

  const isFormData =
    typeof FormData !== "undefined" && body instanceof FormData;

  const finalHeaders = {
    ...(body && !isFormData ? { "Content-Type": "application/json" } : {}),
    ...headers,
  };

  const res = await fetch(`${BASE_URL}${normalizedEndpoint}`, {
    method,
    credentials: "include",
    signal,
    headers: finalHeaders,
    body:
      body === undefined
        ? undefined
        : isFormData
        ? body
        : JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw buildApiError(res, data);
  }

  return data;
}