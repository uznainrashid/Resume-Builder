import cloudinary from "../config/cloudinary.js";

function uploadBufferToCloudinary(buffer, options = {}) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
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

    const previousPublicId = String(req.body?.previousPublicId || "").trim();
    if (previousPublicId) {
      await cloudinary.uploader.destroy(previousPublicId).catch(() => {});
    }

    const uploaded = await uploadBufferToCloudinary(req.file.buffer);

    return res.status(201).json({
      url: uploaded.secure_url,
      publicId: uploaded.public_id,
    });
  } catch (error) {
    return res.status(500).json({
      message: error?.message || "Failed to upload avatar to Cloudinary",
    });
  }
}

export async function deleteAvatar(req, res) {
  try {
    const publicId = String(req.body?.publicId || req.params?.publicId || "").trim();
    if (!publicId) {
      return res.status(400).json({ message: "publicId is required" });
    }

    await cloudinary.uploader.destroy(publicId);
    return res.json({ deleted: true, publicId });
  } catch (error) {
    return res.status(500).json({
      message: error?.message || "Failed to delete avatar from Cloudinary",
    });
  }
}