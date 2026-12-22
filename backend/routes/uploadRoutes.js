import { Router } from "express";
import multer from "multer";
import { uploadAvatar, deleteAvatar } from "../controller/uploadController.js";

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 3 * 1024 * 1024 }, // 3MB
  fileFilter: (_req, file, cb) => {
    if (/^image\/(png|jpe?g|webp)$/i.test(file.mimetype)) {
      return cb(null, true);
    }
    return cb(new Error("Only PNG, JPG, and WEBP images are allowed"));
  },
});

router.post("/avatar", upload.single("avatar"), uploadAvatar);
router.delete("/avatar", deleteAvatar);

export default router;