import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import resumeRoutes from "./routes/resumeRoutes.js";
import gmailAuthRouter from "./routes/gmailAuth.js";
// import shareResumeRouter from "./routes/resumeShareRoutes.js";
import { protect as authMiddleware } from "./middlewear/authMiddle.js";
import shareResumeRouter from "./routes/nodemailerResumeRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";

dotenv.config();
connectDB();

const app = express();
app.set("trust proxy", 1);

const FRONTEND_URL = process.env.FRONTEND_URL;
console.log("Frontend URL:", FRONTEND_URL); // Replace with your frontend URL

app.use(
  cors({
    origin: FRONTEND_URL,
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

app.get("/a", (req, res) => {
  res.json({ status: "OK" });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/resumes", resumeRoutes);
app.use("/api/admin", adminRoutes);
// app.use("/api/resumes", authMiddleware, shareResumeRouter);
// app.use("/api/auth/google/gmail", authMiddleware, gmailAuthRouter);
app.use("/api/resumes", authMiddleware, shareResumeRouter);
app.use("/api/upload", uploadRoutes);

// Global error handler
app.use((err, req, res, next) => {
  console.error("UNHANDLED_ERROR:", err);
  if (res.headersSent) return next(err);
  return res.status(err?.status || 500).json({
    message: err?.message || "Internal server error",
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));