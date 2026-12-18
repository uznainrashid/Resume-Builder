import { Router } from "express";
import { updateProfile, updatePassword } from "../controller/userController.js";
import { protect } from "../middlewear/authMiddle.js";

const router = Router();

router.use(protect);
router.patch("/profile", updateProfile);
router.patch("/password", updatePassword);

export default router;