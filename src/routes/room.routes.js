import express from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import {
  createRoom,
  joinRoom,
  submitTranscript,
  endRoom,
  getRoom,
  getUserHistory
} from "../controllers/room.controller.js";

const router = express.Router();

router.post("/", authMiddleware, createRoom);
router.post("/join", authMiddleware, joinRoom);
router.post("/:code/transcript", authMiddleware, submitTranscript);
router.post("/:code/end", authMiddleware, endRoom);
router.get("/:code", authMiddleware, getRoom);
router.get("/history/me", authMiddleware, getUserHistory);

export default router;