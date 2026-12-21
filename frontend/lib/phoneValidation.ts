export const PHONE_ERROR_MESSAGE =
  "Enter a valid phone number (7–15 digits, e.g. +92 300 1234567).";

export function normalizePhoneInput(value = "") {
  return String(value || "")
    .replace(/[^\d+\s\-().]/g, "")
    .replace(/\s{2,}/g, " ")
    .trimStart();
}

export function isValidPhone(value = "", { required = false } = {}) {
  const trimmed = String(value || "").trim();
  if (!trimmed) return !required;
  if (!/^[+\d\s\-().]+$/.test(trimmed)) return false;

  // Agar '+' hai to sirf start mein ho
  if (trimmed.includes("+") && !trimmed.startsWith("+")) return false;

  const digits = trimmed.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}

export function formatPhoneForTel(value = "") {
  return String(value || "")
    .trim()
    .replace(/[^\d+]/g, "");
}