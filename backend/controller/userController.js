import bcrypt from "bcrypt";
import User from "../model/UserSchema.js";

// PATCH /api/users/profile
export const updateProfile = async (req, res) => {
  try {
    const { name, avatar, avatarUrl, avatarPublicId } = req.body;
    const updates = {};

    if (name !== undefined) {
      const trimmedName = String(name).trim();
      if (!trimmedName) {
        return res.status(400).json({ message: "Name cannot be empty" });
      }
      updates.name = trimmedName;
    }

    const nextAvatar = avatar !== undefined ? avatar : avatarUrl;
    if (nextAvatar !== undefined) {
      updates.avatar = String(nextAvatar).trim();
    }

    if (avatarPublicId !== undefined) {
      updates.avatarPublicId = String(avatarPublicId).trim();
    }

    const user = await User.findByIdAndUpdate(
      req.userId,
      { $set: updates },
      { new: true, runValidators: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({ message: "Profile updated", user });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Profile update failed", error: error.message });
  }
};

// PATCH /api/users/password
export const updatePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res
        .status(400)
        .json({ message: "Both current and new passwords are required" });
    }
    if (String(newPassword).length < 6) {
      return res
        .status(400)
        .json({ message: "New password must be at least 6 characters" });
    }

    const userId = req.userId || req.user?.id || req.user?._id;
    const user = await User.findById(userId).select("+password");
    if (!user || !user.password) {
      return res.status(404).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Current password is incorrect" });
    }

    // Agar User model mein pre("save") hook password hash karta hai,
    // to sirf `user.password = newPassword;` rakhein; warna manually hash karein.
    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    return res.status(200).json({ message: "Password updated successfully" });
  } catch (error) {
    console.error("updatePassword error:", error);
    return res
      .status(500)
      .json({ message: "Password update failed", error: error.message });
  }
};