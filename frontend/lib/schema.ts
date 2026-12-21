import { z } from "zod";
import { isValidPhone, PHONE_ERROR_MESSAGE } from "../lib/phoneValidation";



export const phoneSchema = z
  .string()
  .trim()
  .max(25, "Phone number is too long")
  .refine((val) => isValidPhone(val, { required: false }), {
    message: PHONE_ERROR_MESSAGE,
  });

const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Email is required")
  .email("Please enter a valid email address")
  .refine((val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), {
    message: "Please enter a valid email address",
  });

const optionalSafeUrlField = z
  .string()
  .trim()
  .optional()
  .default("")
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "Must be a valid http:// or https:// URL" }
  );

export const loginSchema = z.object({
  email: emailField,
  password: z
    .string()
    .min(1, "Password is required")
    .min(6, "Password must be at least 6 characters"),
});

export const signupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Full name is required")
    .min(2, "Name must be at least 2 characters")
    .max(80, "Name must be 80 characters or fewer"),
  email: emailField,
  password: z
    .string()
    .min(1, "Password is required")
    .min(6, "Password must be at least 6 characters")
    .max(128, "Password must be 128 characters or fewer"),
});

export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Full name is required")
    .min(2, "Name must be at least 2 characters")
    .max(80, "Name must be 80 characters or fewer"),
});

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(1, "New password is required")
      .min(6, "New password must be at least 6 characters")
      .max(128, "New password must be 128 characters or fewer"),
    confirmPassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "New passwords do not match",
    path: ["confirmPassword"],
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "New password must be different from current password",
    path: ["newPassword"],
  });

export const resumeSchema = z.object({
  title: z.string().trim().min(1, "Resume title is required"),
  personalInfo: z.object({
    fullName: z.string().trim().min(1, "Full name is required"),
    email: emailField,
    phone: z.string().trim().optional().default(""),
    location: z.string().trim().optional().default(""),
    linkedin: optionalSafeUrlField,
    github: optionalSafeUrlField,
    portfolio: optionalSafeUrlField,
    summary: z.string().trim().optional().default(""),
  }),
  education: z.array(
    z.object({
      institution: z.string().trim().min(1, "Institution is required"),
      degree: z.string().trim().min(1, "Degree is required"),
      fieldOfStudy: z.string().trim().optional().default(""),
      startDate: z.string().trim().optional().default(""),
      endDate: z.string().trim().optional().default(""),
      grade: z.string().trim().optional().default(""),
    })
  ),
  experience: z.array(
    z.object({
      company: z.string().trim().min(1, "Company is required"),
      position: z.string().trim().min(1, "Position is required"),
      location: z.string().trim().optional().default(""),
      startDate: z.string().trim().optional().default(""),
      endDate: z.string().trim().optional().default(""),
      current: z.boolean().optional().default(false),
      description: z.string().trim().optional().default(""),
    })
  ),
  projects: z.array(
    z.object({
      name: z.string().trim().min(1, "Project name is required"),
      techStack: z.string().trim().optional().default(""),
      liveUrl: optionalSafeUrlField,
      repoUrl: optionalSafeUrlField,
      description: z.string().trim().optional().default(""),
    })
  ),
  skills: z.array(z.string().trim().min(1)),
});

export function getZodFieldErrors(result) {
  if (!result || result.success) return {};
  const issues = result.error?.issues || [];
  const errors = {};
  for (const issue of issues) {
    const key = Array.isArray(issue.path) ? issue.path.join(".") : "";
    if (key && !errors[key]) {
      errors[key] = issue.message;
    }
  }
  return errors;
}