import express from "express";
import { sendResumePdf } from "../controller/resumeShareController.js";

const router = express.Router();

router.post("/:id/send-pdf", sendResumePdf);

export default router;