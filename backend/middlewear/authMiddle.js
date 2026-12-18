import jwt from "jsonwebtoken";
import User from "../model/UserSchema.js";

const COOKIE_NAME = "token";

export const protect = async (req, res, next) => {
  try {
    const token = req.cookies?.[COOKIE_NAME];

    if (!token || typeof token !== "string") {
      return res.status(401).json({ message: "Not authorized, please log in" });
    }

    if (!process.env.JWT_SECRET) {
      console.error("AUTH_MIDDLEWARE_ERROR: JWT_SECRET is missing");
      return res.status(500).json({ message: "Authentication misconfigured" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });

    if (!decoded || typeof decoded !== "object" || !decoded.userId) {
      return res.status(401).json({ message: "Invalid or expired session" });
    }

    const user = await User.findById(decoded.userId).select("-password");

    if (!user) {
      return res.status(401).json({ message: "Invalid or expired session" });
    }

    if (user.isEmailVerified === false) {
      return res.status(403).json({
        message: "Please verify your email before accessing this resource",
        requiresVerification: true,
        email: user.email,
      });
    }

    req.userId = user._id;
    req.user = user;
    return next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired session" });
  }
};