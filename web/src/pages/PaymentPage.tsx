import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/client";

interface Order {
  id: number;
  orderNo: string;
  status: string;
  totalAmount: number;
  discountAmount: number;
  finalAmount: number;
  vipLevel?: string;
  items: { id: number; price: number; quantity: number; product: { name: string } }[];
}

type PayMethod = "wechat" | "alipay" | "card";

export default function PaymentPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [payMethod, setPayMethod] = useState<PayMethod>("wechat");
  const [paying, setPaying] = useState(false);
  const [paid, setPaid] = useState(false);

  // Bank card form
  const [cardNo, setCardNo] = useState("");
  const [cardName, setCardName] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) { navigate("/login"); return; }
    api.get("/orders/my").then((res) => {
      const found = res.data.items.find((o: Order) => o.id === Number(id));
      if (!found || found.status !== "pending") {
        navigate("/orders");
        return;
      }
      setOrder(found);
    }).catch(() => navigate("/orders"))
      .finally(() => setLoading(false));
  }, [id, token, navigate]);

  const handlePay = async () => {
    if (payMethod === "card" && (!cardNo || !cardName || !cardExpiry || !cardCvv)) {
      alert("请填写完整的银行卡信息");
      return;
    }
    setPaying(true);
    // Simulate payment processing
    await new Promise((r) => setTimeout(r, 1500));
    try {
      await api.put(`/orders/${id}/pay`, { method: payMethod });
      setPaid(true);
    } catch (err: any) {
      alert(err.response?.data?.message || "支付失败");
    } finally {
      setPaying(false);
    }
  };

  if (loading) return <div className="text-center py-20 text-gray-400">加载中...</div>;
  if (!order) return null;

  if (paid) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <p className="text-6xl mb-4">✅</p>
        <h2 className="text-xl font-bold mb-2">支付成功！</h2>
        <p className="text-gray-500 mb-1">订单 {order.orderNo}</p>
        <p className="text-orange-500 font-bold text-2xl mb-6">¥{(order.finalAmount ?? order.totalAmount).toFixed(2)}</p>
        <button onClick={() => navigate("/orders")} className="px-8 py-3 bg-orange-500 text-white rounded-full border-none cursor-pointer hover:bg-orange-600">
          查看订单
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-6">
      <h1 className="text-xl font-bold mb-6 text-center">收银台</h1>

      {/* Order Summary */}
      <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
        <p className="text-sm text-gray-500">订单号：{order.orderNo}</p>
        <div className="flex items-center justify-between mt-2">
          <span className="text-sm text-gray-500">应付金额</span>
          <span className="text-orange-500 font-bold text-2xl">
            ¥{(order.finalAmount ?? order.totalAmount).toFixed(2)}
          </span>
        </div>
        {order.discountAmount > 0 && (
          <p className="text-xs text-green-600 mt-1">
            已优惠 ¥{order.discountAmount.toFixed(2)}
          </p>
        )}
      </div>

      {/* Payment Methods */}
      <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
        <h3 className="text-sm font-medium mb-3">选择支付方式</h3>

        {/* WeChat */}
        <label className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer border mb-2 ${payMethod === "wechat" ? "border-green-500 bg-green-50" : "border-gray-200"}`}>
          <input type="radio" name="pay" checked={payMethod === "wechat"} onChange={() => setPayMethod("wechat")} className="accent-green-500" />
          <span className="text-2xl">💬</span>
          <div>
            <p className="font-medium text-sm">微信支付</p>
            <p className="text-xs text-gray-400">微信安全支付</p>
          </div>
        </label>

        {/* Alipay */}
        <label className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer border mb-2 ${payMethod === "alipay" ? "border-blue-500 bg-blue-50" : "border-gray-200"}`}>
          <input type="radio" name="pay" checked={payMethod === "alipay"} onChange={() => setPayMethod("alipay")} className="accent-blue-500" />
          <span className="text-2xl">🔵</span>
          <div>
            <p className="font-medium text-sm">支付宝</p>
            <p className="text-xs text-gray-400">支付宝安全支付</p>
          </div>
        </label>

        {/* Bank Card */}
        <label className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer border ${payMethod === "card" ? "border-orange-500 bg-orange-50" : "border-gray-200"}`}>
          <input type="radio" name="pay" checked={payMethod === "card"} onChange={() => setPayMethod("card")} className="accent-orange-500" />
          <span className="text-2xl">💳</span>
          <div>
            <p className="font-medium text-sm">银行卡支付</p>
            <p className="text-xs text-gray-400">支持储蓄卡/信用卡</p>
          </div>
        </label>

        {/* Bank Card Form */}
        {payMethod === "card" && (
          <div className="mt-3 p-3 bg-gray-50 rounded-lg flex flex-col gap-2">
            <input placeholder="卡号" value={cardNo} onChange={(e) => setCardNo(e.target.value)} maxLength={19}
              className="px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:border-orange-400" />
            <input placeholder="持卡人姓名" value={cardName} onChange={(e) => setCardName(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:border-orange-400" />
            <div className="flex gap-2">
              <input placeholder="有效期 MM/YY" value={cardExpiry} onChange={(e) => setCardExpiry(e.target.value)} maxLength={5}
                className="flex-1 px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:border-orange-400" />
              <input placeholder="CVV" value={cardCvv} onChange={(e) => setCardCvv(e.target.value)} maxLength={4} type="password"
                className="w-20 px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:border-orange-400" />
            </div>
          </div>
        )}
      </div>

      {/* Pay Button */}
      <button
        onClick={handlePay}
        disabled={paying}
        className="w-full py-3 bg-orange-500 text-white rounded-lg border-none cursor-pointer text-base font-medium hover:bg-orange-600 disabled:bg-gray-300 transition-colors"
      >
        {paying ? (
          <span className="flex items-center justify-center gap-2">
            <span className="animate-spin">⏳</span> 支付处理中...
          </span>
        ) : (
          `确认支付 ¥${(order.finalAmount ?? order.totalAmount).toFixed(2)}`
        )}
      </button>

      <p className="text-xs text-gray-400 text-center mt-3">
        🔒 模拟支付环境，不会产生真实扣款
      </p>
    </div>
  );
}
