
import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";

import authMiddleware from "../middleware/authMiddleware.js";
import {
  getProfile,
  updateProfile,
} from "../controllers/userController.js";

const router = express.Router();

const uploadDir = "uploads";

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname);
    cb(null, `${req.user._id}-${Date.now()}${extension}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new Error("Only image files are allowed"));
    }
    cb(null, true);
  },
});

router.get("/profile", authMiddleware, getProfile);

router.put(
  "/profileUpdate",
  authMiddleware,
  upload.single("profilepic"),
  updateProfile
);

export default router;
