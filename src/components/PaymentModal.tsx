import React, { useState } from "react";
import { X, CreditCard, Smartphone } from "lucide-react";

/* ================= TYPES ================= */
interface PaymentModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

/* ================= COMPONENT ================= */
const PaymentModal: React.FC<PaymentModalProps> = ({
  onClose,
  onSuccess,
}) => {
  const [method, setMethod] = useState<"vnpay" | "momo" | null>(null);
  const [loading, setLoading] = useState(false);

  const handlePayment = () => {
    if (!method) {
      alert("Vui lòng chọn phương thức thanh toán");
      return;
    }

    setLoading(true);

    // 👉 Giả lập xử lý thanh toán (sau này gắn VNPay/Momo thật)
    setTimeout(() => {
      setLoading(false);
      onSuccess();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 relative">
        {/* CLOSE */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-black"
        >
          <X />
        </button>

        {/* TITLE */}
        <h3 className="text-xl font-bold text-center">
          Thanh toán Premium
        </h3>

        {/* INFO */}
        <div className="text-center mt-4">
          <p className="text-gray-500">Gói Premium 1 tháng</p>
          <p className="text-3xl font-bold text-orange-600 mt-1">
            49.000đ
          </p>
        </div>

        {/* METHODS */}
        <div className="space-y-3 mt-6">
          <button
            onClick={() => setMethod("vnpay")}
            className={`w-full flex items-center gap-3 border rounded-xl py-3 px-4 transition ${
              method === "vnpay"
                ? "border-blue-500 bg-blue-50"
                : "hover:bg-gray-50"
            }`}
          >
            <CreditCard />
            <span className="font-medium">VNPay</span>
          </button>

          <button
            onClick={() => setMethod("momo")}
            className={`w-full flex items-center gap-3 border rounded-xl py-3 px-4 transition ${
              method === "momo"
                ? "border-pink-500 bg-pink-50"
                : "hover:bg-gray-50"
            }`}
          >
            <Smartphone />
            <span className="font-medium">Momo</span>
          </button>
        </div>

        {/* PAY */}
        <button
          disabled={loading}
          onClick={handlePayment}
          className="w-full mt-6 bg-green-500 text-white py-3 rounded-full font-semibold hover:bg-green-600 disabled:opacity-60"
        >
          {loading ? "Đang xử lý..." : "Thanh toán"}
        </button>
      </div>
    </div>
  );
};

export default PaymentModal;
