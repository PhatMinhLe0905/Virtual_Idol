// routes/chat.routes.js
import express from "express";
import {
  chatWithAI,
  getUserChats,
  renameChat,
  deleteChat,
} from "../controllers/chatController.js";
import { authenticateJWT } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(authenticateJWT);

router.get("/", getUserChats);
router.post("/", chatWithAI);
router.put("/title/:id", renameChat);
router.delete("/:id", deleteChat);

export default router;
