// controllers/premiumController.js
import User from "../models/User.js";
import Payment from "../models/Payment.js";

export const upgradePremium = async (req, res) => {
  try {
    const userId = req.user._id;
    const plan = "monthly"; // tạm hardcode

    const expiresAt = new Date();
    expiresAt.setMonth(expiresAt.getMonth() + 1);

    /* ===== UPDATE USER ===== */
    await User.findByIdAndUpdate(userId, {
      role: "premium",
      premiumPlan: plan,
      premiumExpiresAt: expiresAt,
    });

    /* ===== SAVE PAYMENT ===== */
    await Payment.create({
      user: userId,
      amount: 49000,
      plan,
      provider: "manual",
      status: "success",
    });

    res.json({
      message: "Nâng cấp Premium thành công",
      expiresAt,
    });
  } catch (err) {
    console.error("Upgrade premium error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
