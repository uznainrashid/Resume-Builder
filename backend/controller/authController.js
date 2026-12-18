import crypto from "crypto";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../model/UserSchema.js";
import { sendEmail } from "../utils/sendMail.js";

const COOKIE_NAME = "token";
const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const RESET_TTL_MS = 15 * 60 * 1000; // 15 minutes
const RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds
const MAX_OTP_ATTEMPTS = 5;
const OTP_LOCK_MS = 15 * 60 * 1000; // 15 minutes
const MAX_RESET_ATTEMPTS = 5;

const isValidEmail = (email = "") => {
  const normalized = String(email).trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized);
};

const hashValue = (val) =>
  crypto.createHash("sha256").update(String(val)).digest("hex");

const safeEqualHex = (a = "", b = "") => {
  const bufA = Buffer.from(String(a), "utf8");
  const bufB = Buffer.from(String(b), "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
};

const getCookieOptions = (includeMaxAge = false) => {
  const isProd =
    process.env.NODE_ENV === "production" || process.env.VERCEL === "1";
  const opts = {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    path: "/",
  };
  if (includeMaxAge) {
    opts.maxAge = 7 * 24 * 60 * 60 * 1000; // 7 days
  }
  return opts;
};

const sendTokenCookie = (res, userId) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }
  const token = jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
  res.cookie(COOKIE_NAME, token, getCookieOptions(true));
};

const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  avatar: user.avatar,
  role: user.role,
  isEmailVerified: user.isEmailVerified,
});

const generateOtpPayload = () => {
  const now = Date.now();
  const otp = crypto.randomInt(100000, 1000000).toString();
  return {
    otp,
    otpHash: hashValue(otp),
    otpExpires: new Date(now + OTP_TTL_MS),
    otpSentAt: new Date(now),
  };
};

// POST /api/auth/signup — Send OTP to verify email
export const signup = async (req, res) => {
  try {
    const name = String(req.body?.name || "").trim();
    const normalizedEmail = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");

    if (!name || !normalizedEmail || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }
    if (!isValidEmail(normalizedEmail)) {
      return res
        .status(400)
        .json({ message: "Please enter a valid email address" });
    }
    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters" });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser?.isEmailVerified) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const { otp, otpHash, otpExpires, otpSentAt } = generateOtpPayload();

    const user = existingUser
      ? await User.findByIdAndUpdate(
          existingUser._id,
          {
            name,
            password: hashedPassword,
            role: existingUser.role === "admin" ? "admin" : "user",
            isEmailVerified: false,
            emailVerifyOtpHash: otpHash,
            emailVerifyOtpExpires: otpExpires,
            emailVerifyOtpSentAt: otpSentAt,
            emailVerifyAttempts: 0,
            $unset: { emailVerifyLockedUntil: "" },
          },
          { new: true }
        )
      : await User.create({
          name,
          email: normalizedEmail,
          password: hashedPassword,
          role: "user",
          isEmailVerified: false,
          emailVerifyOtpHash: otpHash,
          emailVerifyOtpExpires: otpExpires,
          emailVerifyOtpSentAt: otpSentAt,
          emailVerifyAttempts: 0,
        });

    try {
      await sendEmail({
        to: user.email,
        subject: "Verify your email - Resume Builder",
        html: `<p>Your verification code is <b>${otp}</b>. It expires in 10 minutes.</p>`,
      });
    } catch (mailError) {
      console.error("SIGNUP_MAIL_ERROR:", mailError);
      return res.status(502).json({
        message:
          "Account created, but failed to send OTP email. Please try resending OTP.",
      });
    }

    return res.status(201).json({
      message: "Verification OTP sent to your email",
      requiresVerification: true,
      email: user.email,
    });
  } catch (error) {
    console.error("SIGNUP_ERROR:", error);
    return res.status(500).json({ message: "Signup failed" });
  }
};

// POST /api/auth/resend-otp
export const resendOtp = async (req, res) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    if (!email || !isValidEmail(email)) {
      return res
        .status(400)
        .json({ message: "Please enter a valid email address" });
    }

    const user = await User.findOne({ email }).select(
      "+emailVerifyOtpSentAt +emailVerifyOtpExpires +emailVerifyLockedUntil"
    );
    if (!user) {
      return res.status(200).json({
        message:
          "If that account exists and is unverified, a new OTP has been sent.",
      });
    }
    if (user.isEmailVerified) {
      return res.status(400).json({ message: "Email is already verified" });
    }

    if (
      user.emailVerifyLockedUntil &&
      new Date(user.emailVerifyLockedUntil).getTime() > Date.now()
    ) {
      return res.status(429).json({
        message: "Too many failed attempts. Please try again later.",
      });
    }

    const lastSentMs = user.emailVerifyOtpSentAt
      ? new Date(user.emailVerifyOtpSentAt).getTime()
      : user.emailVerifyOtpExpires
      ? new Date(user.emailVerifyOtpExpires).getTime() - OTP_TTL_MS
      : 0;

    if (lastSentMs && Date.now() - lastSentMs < RESEND_COOLDOWN_MS) {
      const waitSeconds = Math.ceil(
        (RESEND_COOLDOWN_MS - (Date.now() - lastSentMs)) / 1000
      );
      return res.status(429).json({
        message: `Please wait ${waitSeconds}s before requesting another OTP.`,
      });
    }

    const { otp, otpHash, otpExpires, otpSentAt } = generateOtpPayload();
    user.emailVerifyOtpHash = otpHash;
    user.emailVerifyOtpExpires = otpExpires;
    user.emailVerifyOtpSentAt = otpSentAt;
    user.emailVerifyAttempts = 0;
    await user.save();

    await sendEmail({
      to: user.email,
      subject: "New Verification Code - Resume Builder",
      html: `<p>Your new verification code is <b>${otp}</b>. It expires in 10 minutes.</p>`,
    });

    return res.status(200).json({
      message: "A new verification OTP has been sent to your email",
      requiresVerification: true,
      email: user.email,
    });
  } catch (error) {
    console.error("RESEND_OTP_ERROR:", error);
    return res.status(500).json({ message: "Failed to resend OTP" });
  }
};

// POST /api/auth/verify-email
export const verifyEmail = async (req, res) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const otp = String(req.body?.otp || "").trim();

    if (!email || !otp) {
      return res.status(400).json({ message: "Email and OTP are required" });
    }

    const user = await User.findOne({ email }).select(
      "+emailVerifyOtpHash +emailVerifyOtpExpires +emailVerifyOtpSentAt +emailVerifyAttempts +emailVerifyLockedUntil"
    );

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    if (
      user.emailVerifyLockedUntil &&
      new Date(user.emailVerifyLockedUntil).getTime() > Date.now()
    ) {
      return res.status(429).json({
        message: "Too many failed attempts. Please try again later.",
      });
    }

    if (!user.emailVerifyOtpHash || !user.emailVerifyOtpExpires) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    if (new Date(user.emailVerifyOtpExpires).getTime() < Date.now()) {
      return res.status(400).json({ message: "OTP has expired" });
    }

    if (!safeEqualHex(hashValue(otp), user.emailVerifyOtpHash)) {
      const nextAttempts = (user.emailVerifyAttempts || 0) + 1;
      user.emailVerifyAttempts = nextAttempts;

      if (nextAttempts >= MAX_OTP_ATTEMPTS) {
        user.emailVerifyLockedUntil = new Date(Date.now() + OTP_LOCK_MS);
        user.emailVerifyOtpHash = undefined;
        user.emailVerifyOtpExpires = undefined;
      }

      await user.save();
      return res.status(400).json({
        message:
          nextAttempts >= MAX_OTP_ATTEMPTS
            ? "Too many failed attempts. Please try again later."
            : "Invalid OTP",
      });
    }

    user.isEmailVerified = true;
    user.emailVerifyOtpHash = undefined;
    user.emailVerifyOtpExpires = undefined;
    user.emailVerifyOtpSentAt = undefined;
    user.emailVerifyAttempts = 0;
    user.emailVerifyLockedUntil = undefined;
    await user.save();

    sendTokenCookie(res, user._id);

    return res.status(200).json({
      message: "Email verified successfully",
      user: formatUser(user),
    });
  } catch (error) {
    console.error("VERIFY_EMAIL_ERROR:", error);
    return res.status(500).json({ message: "Verification failed" });
  }
};

// POST /api/auth/login
export const login = async (req, res) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email }).select("+password");
    if (!user || !user.password) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    if (!user.isEmailVerified) {
      return res.status(403).json({
        message: "Please verify your email before logging in",
        requiresVerification: true,
        email: user.email,
      });
    }

    sendTokenCookie(res, user._id);

    return res.status(200).json({
      user: formatUser(user),
    });
  } catch (error) {
    console.error("LOGIN_ERROR:", error);
    return res.status(500).json({ message: "Login failed" });
  }
};

// POST /api/auth/forgot-password
export const forgotPassword = async (req, res) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const user = await User.findOne({ email });
    if (user) {
      const rawToken = crypto.randomBytes(32).toString("hex");
      user.resetPasswordTokenHash = hashValue(rawToken);
      user.resetPasswordExpires = new Date(Date.now() + RESET_TTL_MS);
      user.resetPasswordAttempts = 0;
      await user.save();

      const frontendUrl = (
        process.env.FRONTEND_URL || "http://localhost:3000"
      ).replace(/\/+$/, "");
      const resetUrl = `${frontendUrl}/reset-password?token=${rawToken}&email=${encodeURIComponent(
        user.email
      )}`;

      try {
        await sendEmail({
          to: user.email,
          subject: "Reset your password - Resume Builder",
          html: `<p>Click below to reset your password (valid for 15 minutes):</p><a href="${resetUrl}">${resetUrl}</a>`,
        });
      } catch (mailError) {
        console.error("RESET_MAIL_ERROR:", mailError);
      }
    }

    return res.status(200).json({
      message:
        "If that email is registered, a password reset link has been sent.",
    });
  } catch (error) {
    console.error("FORGOT_PASSWORD_ERROR:", error);
    return res.status(500).json({ message: "Failed to process request" });
  }
};

// POST /api/auth/reset-password
export const resetPassword = async (req, res) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const token = String(req.body?.token || "").trim();
    const newPassword = String(req.body?.password || "");

    if (!email || !token || newPassword.length < 6) {
      return res.status(400).json({
        message: "Email, token, and password (min 6 chars) are required",
      });
    }

    const user = await User.findOne({ email }).select(
      "+resetPasswordTokenHash +resetPasswordExpires +resetPasswordAttempts"
    );

    if (
      !user ||
      !user.resetPasswordTokenHash ||
      !user.resetPasswordExpires ||
      new Date(user.resetPasswordExpires).getTime() < Date.now()
    ) {
      return res.status(400).json({ message: "Invalid or expired reset link" });
    }

    if (!safeEqualHex(hashValue(token), user.resetPasswordTokenHash)) {
      const nextAttempts = (user.resetPasswordAttempts || 0) + 1;
      user.resetPasswordAttempts = nextAttempts;
      if (nextAttempts >= MAX_RESET_ATTEMPTS) {
        user.resetPasswordTokenHash = undefined;
        user.resetPasswordExpires = undefined;
      }
      await user.save();
      return res.status(400).json({ message: "Invalid reset token" });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    user.resetPasswordTokenHash = undefined;
    user.resetPasswordExpires = undefined;
    user.resetPasswordAttempts = 0;
    await user.save();

    return res.status(200).json({ message: "Password updated successfully" });
  } catch (error) {
    console.error("RESET_PASSWORD_ERROR:", error);
    return res.status(500).json({ message: "Failed to reset password" });
  }
};

// POST /api/auth/logout
export const logout = (req, res) => {
  res.clearCookie(COOKIE_NAME, getCookieOptions(false));
  return res.status(200).json({ message: "Logged out successfully" });
};

// GET /api/auth/me
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    return res.status(200).json({ user });
  } catch (error) {
    console.error("GET_ME_ERROR:", error);
    return res.status(500).json({ message: "Failed to fetch user" });
  }
};