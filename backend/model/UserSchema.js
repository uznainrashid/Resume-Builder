import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true, select: false }, // hashed via bcrypt
    avatar: { type: String, default: "" }, // image URL (or Cloudinary URL later)
    avatarPublicId: { type: String, default: "" },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
    isEmailVerified: { type: Boolean, default: false },
    emailVerifyOtpHash: { type: String, select: false },
    emailVerifyOtpExpires: { type: Date, select: false },
    emailVerifyOtpSentAt: { type: Date, select: false },
    emailVerifyAttempts: { type: Number, default: 0, select: false },
    emailVerifyLockedUntil: { type: Date, select: false },
    resetPasswordTokenHash: { type: String, select: false },
    resetPasswordExpires: { type: Date, select: false },
    resetPasswordAttempts: { type: Number, default: 0, select: false },

    // Direct Gmail OAuth (gmail.send) fields
    gmailEmail: { type: String, default: "", lowercase: true, trim: true },
    gmailRefreshTokenEncrypted: { type: String, default: "", select: false },
    gmailConnectedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);