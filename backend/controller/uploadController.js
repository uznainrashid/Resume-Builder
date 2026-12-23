import { v2 as cloudinaryV2 } from "cloudinary";
import * as cloudinaryConfigModule from "../config/cloudinary.js";

function getConfiguredCloudinary() {
  const cloud_name = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const api_key = process.env.CLOUDINARY_API_KEY?.trim();
  const api_secret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (cloud_name && api_key && api_secret) {
    cloudinaryV2.config({
      cloud_name,
      api_key,
      api_secret,
      secure: true,
    });
    return cloudinaryV2;
  }

  if (typeof cloudinaryConfigModule.getCloudinary === "function") {
    return cloudinaryConfigModule.getCloudinary();
  }

  return cloudinaryConfigModule.default || cloudinaryV2;
}

function resolveAvatarFolder(scopeRaw = "", userId = "") {
  const scope = String(scopeRaw || "resume").trim().toLowerCase();
  const base =
    scope === "profile"
      ? "resume-builder/avatars/users"
      : "resume-builder/avatars/resumes";

  const cleanUserId = String(userId || "").trim();
  return cleanUserId ? `${base}/${cleanUserId}` : base;
}

function isOwnedAvatarPublicId(publicId = "", userId = "") {
  const cleanUserId = String(userId || "").trim();
  if (!cleanUserId) return true;

  const normalizedId = String(publicId || "").trim();
  if (!normalizedId.startsWith("resume-builder/avatars/")) return true;

  return (
    normalizedId.startsWith(`resume-builder/avatars/users/${cleanUserId}/`) ||
    normalizedId.startsWith(`resume-builder/avatars/resumes/${cleanUserId}/`)
  );
}

function uploadBufferToCloudinary(buffer, options = {}) {
  const client = getConfiguredCloudinary();

  return new Promise((resolve, reject) => {
    const stream = client.uploader.upload_stream(
      {
        folder: "resume-builder/avatars",
        resource_type: "image",
        transformation: [
          { width: 400, height: 400, crop: "fill", gravity: "face" },
          { quality: "auto", fetch_format: "jpg" },
        ],
        ...options,
      },
      (error, result) => {
        if (error) return reject(error);
        return resolve(result);
      }
    );

    stream.end(buffer);
  });
}

export async function uploadAvatar(req, res) {
  try {
    if (!req.file?.buffer) {
      return res.status(400).json({ message: "Avatar image file is required" });
    }

    const userId = req.userId || req.user?._id || req.user?.id || "";
    const scope = String(req.body?.scope || req.body?.folder || "resume").trim();
    const folder = resolveAvatarFolder(scope, userId);
    const previousPublicId = String(req.body?.previousPublicId || "").trim();

    const uploaded = await uploadBufferToCloudinary(req.file.buffer, { folder });

    if (
      previousPublicId &&
      previousPublicId !== uploaded.public_id &&
      isOwnedAvatarPublicId(previousPublicId, userId)
    ) {
      const client = getConfiguredCloudinary();
      await client.uploader.destroy(previousPublicId).catch(() => {});
    }

    return res.status(201).json({
      url: uploaded.secure_url,
      publicId: uploaded.public_id,
    });
  } catch (error) {
    console.error("CLOUDINARY ERROR:", {
      http_code: error?.http_code,
      message: error?.message,
      details: error?.error,
    });
    console.error("UPLOAD AVATAR ERROR:", error);
    return res.status(500).json({
      message: error?.message || "Failed to upload avatar to Cloudinary",
    });
  }
}

export async function deleteAvatar(req, res) {
  try {
    const publicId = String(
      req.body?.publicId || req.params?.publicId || req.query?.publicId || ""
    ).trim();

    if (!publicId) {
      return res.status(400).json({ message: "publicId is required" });
    }

    const userId = req.userId || req.user?._id || req.user?.id || "";
    if (!isOwnedAvatarPublicId(publicId, userId)) {
      return res.status(403).json({ message: "Not allowed to delete this avatar" });
    }

    const client = getConfiguredCloudinary();
    await client.uploader.destroy(publicId);
    return res.json({ deleted: true, publicId });
  } catch (error) {
    console.error("DELETE AVATAR ERROR:", error);
    return res.status(500).json({
      message: error?.message || "Failed to delete avatar from Cloudinary",
    });
  }
}