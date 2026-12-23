import "dotenv/config";
import { v2 as c } from "cloudinary";

c.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME?.trim(),
  api_key: process.env.CLOUDINARY_API_KEY?.trim(),
  api_secret: process.env.CLOUDINARY_API_SECRET?.trim(),
  secure: true,
});

const tinyPng = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64"
);

const res = await new Promise((resolve, reject) => {
  const s = c.uploader.upload_stream(
    { folder: "resume-builder/avatars", resource_type: "image" },
    (e, r) => (e ? reject(e) : resolve(r))
  );
  s.end(tinyPng);
});

console.log("UPLOAD OK:", res.secure_url, res.public_id);