// controllers/userAIController.js
import User from "../models/User.js";

/* ================= GET AI INFO ================= */
export const getAIInfo = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select(
      "aiName personality"
    );

    res.json({
      aiName: user?.aiName || "AI",
      personality: user?.personality || "default",
    });
  } catch (err) {
    console.error("❌ getAIInfo error:", err);
    res.status(500).json({ message: "Không lấy được AI info" });
  }
};

/* ================= UPDATE AI INFO ================= */
export const updateAIInfo = async (req, res) => {
  try {
    const { aiName, personality } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        aiName,
        personality, // ✅ ĐÚNG FIELD
      },
      { new: true }
    ).select("aiName personality");

    res.json(user);
  } catch (err) {
    console.error("❌ updateAIInfo error:", err);
    res.status(500).json({ message: "Không lưu được AI info" });
  }
};
