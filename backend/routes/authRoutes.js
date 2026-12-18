import express from "express";
import rateLimit from "express-rate-limit";
import {
  signup,
  verifyEmail,
  login,
  logout,
  getMe,
  forgotPassword,
  resetPassword,
  resendOtp,
} from "../controller/authController.js";
import { protect } from "../middlewear/authMiddle.js";

const router = express.Router();

const createLimiter = (windowMs, max, message) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message },
  });

const authLimiter = createLimiter(
  15 * 60 * 1000,
  20,
  "Too many auth requests. Please try again later."
);

const otpVerifyLimiter = createLimiter(
  15 * 60 * 1000,
  15,
  "Too many verification attempts. Please try again later."
);

const otpSendLimiter = createLimiter(
  60 * 60 * 1000,
  10,
  "Too many OTP requests. Please try again later."
);

const resetLimiter = createLimiter(
  15 * 60 * 1000,
  10,
  "Too many password reset attempts. Please try again later."
);

router.post("/signup", otpSendLimiter, signup);
router.post("/resend-otp", otpSendLimiter, resendOtp);
router.post("/verify-email", otpVerifyLimiter, verifyEmail);
router.post("/login", authLimiter, login);
router.post("/logout", authLimiter, logout);
router.get("/me", protect, getMe);

router.post("/forgot-password", resetLimiter, forgotPassword);
router.post("/reset-password", resetLimiter, resetPassword);

export default router;