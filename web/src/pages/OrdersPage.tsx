import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client";

interface OrderItem {
  id: number;
  price: number;
  quantity: number;
  product: { id: number; name: string; images: string[] };
}

interface Order {
  id: number;
  orderNo: string;
  status: string;
  totalAmount: number;
  discountAmount: number;
  finalAmount: number;
  vipLevel?: string;
  createdAt: string;
  items: OrderItem[];
}

const statusMap: Record<string, string> = {
  pending: "待付款",
  paid: "已付款",
  shipped: "已发货",
  completed: "已完成",
  cancelled: "已取消",
};

const vipNameMap: Record<string, string> = {
  gold: "心悦金卡",
  platinum: "心悦铂金",
  diamond: "心悦钻石",
};

export default function OrdersPage() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) { navigate("/login"); return; }
    api.get("/orders/my")
      .then((res) => setOrders(res.data.items))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [token, navigate]);

  if (!token) return null;

  if (loading) {
    return <div className="text-center py-20 text-gray-400">加载中...</div>;
  }

  if (orders.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <p className="text-6xl mb-4">📋</p>
        <p className="text-gray-400">暂无订单</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold mb-6">我的订单</h1>
      {orders.map((order) => (
        <div key={order.id} className="bg-white rounded-lg shadow-sm mb-4">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-500">订单号：{order.orderNo}</span>
              {order.vipLevel && order.vipLevel !== "normal" && (
                <span className="text-xs px-1.5 py-0.5 bg-yellow-100 text-yellow-700 rounded">
                  {vipNameMap[order.vipLevel] || order.vipLevel}
                </span>
              )}
            </div>
            <span className={`text-sm font-medium ${
              order.status === "pending" ? "text-orange-500" :
              order.status === "cancelled" ? "text-gray-400" : "text-green-500"
            }`}>
              {statusMap[order.status] || order.status}
            </span>
          </div>

          {/* Items */}
          {order.items.map((item) => (
            <div key={item.id} className="flex items-center gap-3 px-4 py-3 border-b border-gray-50 last:border-none">
              <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center text-xl">📦</div>
              <span className="flex-1 text-sm">{item.product.name}</span>
              <span className="text-sm text-gray-500">×{item.quantity}</span>
              <span className="text-sm font-medium">¥{item.price}</span>
            </div>
          ))}

          {/* Amount Summary */}
          <div className="px-4 py-3 border-t border-gray-100">
            <div className="text-xs text-gray-500 space-y-1 mb-2">
              <div className="flex justify-between">
                <span>商品总额</span><span>¥{order.totalAmount?.toFixed(2)}</span>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>优惠减免</span><span>-¥{order.discountAmount.toFixed(2)}</span>
                </div>
              )}
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">
                共 {order.items.length} 件
              </span>
              <span className="text-sm">
                实付：<span className="text-orange-500 font-bold text-lg ml-1">
                  ¥{(order.finalAmount ?? order.totalAmount).toFixed(2)}
                </span>
              </span>
            </div>
          </div>

          {/* Action */}
          {order.status === "pending" && (
            <div className="px-4 py-3 border-t border-gray-100 text-right flex gap-2 justify-end">
              <button
                onClick={async () => {
                  if (!confirm("确认取消该订单？取消后库存将恢复。")) return;
                  try {
                    await api.put(`/orders/${order.id}/cancel`);
                    setOrders((prev) => prev.map((o) => o.id === order.id ? { ...o, status: "cancelled" } : o));
                  } catch (err: any) {
                    alert(err.response?.data?.message || "取消失败");
                  }
                }}
                className="px-4 py-2 text-gray-500 border border-gray-300 rounded-full cursor-pointer text-sm hover:bg-gray-50 transition-colors"
              >
                取消订单
              </button>
              <button
                onClick={() => navigate(`/payment/${order.id}`)}
                className="px-6 py-2 bg-orange-500 text-white rounded-full border-none cursor-pointer text-sm font-medium hover:bg-orange-600 transition-colors"
              >
                去支付
              </button>
            </div>
          )}
          {(order.status === "cancelled" || order.status === "completed") && (
            <div className="px-4 py-3 border-t border-gray-100 text-right">
              <button
                onClick={async () => {
                  if (!confirm("确认删除该订单？")) return;
                  try {
                    await api.delete(`/orders/${order.id}`);
                    setOrders((prev) => prev.filter((o) => o.id !== order.id));
                  } catch (err: any) {
                    alert(err.response?.data?.message || "删除失败");
                  }
                }}
                className="px-4 py-2 text-red-500 border border-red-200 rounded-full cursor-pointer text-sm hover:bg-red-50 transition-colors"
              >
                删除订单
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
