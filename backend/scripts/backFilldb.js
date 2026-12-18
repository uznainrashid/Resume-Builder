// scripts/backfillDb.js
import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "../model/UserSchema.js";
import Resume from "../model/Resume.js";

dotenv.config();

const targetEmail = process.argv[2]?.trim().toLowerCase();
const clearStaleTokens = process.argv.includes("--clear-tokens");

const run = async () => {
  const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!mongoUri) {
    throw new Error("MONGO_URI or MONGODB_URI is not set in environment.");
  }

  await mongoose.connect(mongoUri);
  console.log("Connected to MongoDB");

  // 1. Existing users without isEmailVerified -> mark verified so old accounts don't get blocked
  const userVerifiedResult = await User.updateMany(
    { isEmailVerified: { $exists: false } },
    { $set: { isEmailVerified: true } }
  );

  // 2. Ensure OTP/reset fields exist as null/unset-safe keys only if explicitly requested
  let staleTokensResult = { modifiedCount: 0 };
  if (clearStaleTokens || targetEmail) {
    const filter = targetEmail
      ? { email: targetEmail }
      : { isEmailVerified: false };

    staleTokensResult = await User.updateMany(filter, {
      $unset: {
        emailVerifyOtpHash: "",
        emailVerifyOtpExpires: "",
        resetPasswordTokenHash: "",
        resetPasswordExpires: "",
      },
    });
  }

  // 3. Existing resumes without deleteLocked -> default false
  const resumeResult = await Resume.updateMany(
    { deleteLocked: { $exists: false } },
    { $set: { deleteLocked: false } }
  );

  console.log("Users backfilled (isEmailVerified):", userVerifiedResult.modifiedCount);
  console.log("Users cleared (stale OTP/reset tokens):", staleTokensResult.modifiedCount);
  console.log("Resumes backfilled (deleteLocked):", resumeResult.modifiedCount);

  await mongoose.disconnect();
  console.log("Backfill complete.");
};

run().catch(async (err) => {
  console.error("Backfill failed:", err);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});