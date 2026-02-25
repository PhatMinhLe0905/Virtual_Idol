// models/Payment.js
import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    amount: Number,

    plan: {
      type: String,
      enum: ["monthly", "yearly"],
      required: true,
    },

    provider: {
      type: String,
      enum: ["manual", "momo", "vnpay", "stripe"],
      default: "manual",
    },

    status: {
      type: String,
      enum: ["pending", "success", "failed"],
      default: "success",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Payment", paymentSchema);
