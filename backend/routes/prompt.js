// backend/routes/prompt.js
import express from "express";
import promptMapping from "../prompts/promptMapping.js";

const router = express.Router();

/**
 * GET /api/prompts/:name
 * Trả về prompt theo tên
 * Ví dụ: /api/prompts/calm → trả idolPromptCalm
 */
router.get("/:name", (req, res) => {
  const { name } = req.params;
  const prompt = promptMapping[name];

  if (!prompt) {
    return res.status(404).json({ error: "Prompt not found" });
  }

  res.json({ prompt });
});

export default router;
