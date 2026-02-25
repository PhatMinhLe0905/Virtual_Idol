import express from "express";
import OpenAI from "openai";

const router = express.Router();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const ALLOWED_GENRES = [
  // ===== REQUIRED =====
  "vietnam",
  "us-uk",
  "ost",
  "top-trending",
  "new-release",
  "christmas",
  "tet",

  // ===== MOOD =====
  "sad",
  "happy",
  "chill",
  "romantic",
  "energetic",
  "motivational",
  "moody",

  // ===== STYLE / CONTEXT =====
  "instrumental",
  "study",
  "sleep",
  "workout",
]; 

router.post("/analyze", async (req, res) => {
  const { query } = req.body;
  if (!query) return res.status(400).json({ genres: [] });

  try {
    const prompt = `
Bạn là hệ thống phân loại nhạc.
Danh sách genres hợp lệ:
${ALLOWED_GENRES.join(", ")}

Câu người dùng: "${query}"

Trả về JSON duy nhất, KHÔNG giải thích:
{ "genres": [] }
`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini", // nhẹ, rẻ, đủ dùng
      messages: [{ role: "user", content: prompt }],
      temperature: 0,
    });

    const text = completion.choices[0].message.content;
    const parsed = JSON.parse(text);

    // 🔐 safety: lọc genre lạ
    const genres = (parsed.genres || []).filter((g) =>
      ALLOWED_GENRES.includes(g)
    );

    res.json({ genres });
  } catch (err) {
    console.error("AI SEARCH ERROR:", err);
    res.json({ genres: [] });
  }
});

export default router;
