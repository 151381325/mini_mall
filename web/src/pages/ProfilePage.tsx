import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getProfile, type User } from "../api/auth";

const VIP_COLORS: Record<string, string> = {
  diamond: "from-purple-500 to-pink-500",
  platinum: "from-gray-600 to-gray-400",
  gold: "from-yellow-500 to-orange-400",
  normal: "from-gray-400 to-gray-300",
};

export default function ProfilePage() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) { navigate("/login"); return; }
    getProfile()
      .then((u) => {
        setUser(u);
        localStorage.setItem("user", JSON.stringify(u));
      })
      .catch(() => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
      })
      .finally(() => setLoading(false));
  }, [token, navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  if (loading) {
    return <div className="text-center py-20 text-gray-400">加载中...</div>;
  }

  if (!user) return null;

  const vipColor = VIP_COLORS[user.vipLevel || "normal"];

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold mb-6">个人中心</h1>

      {/* VIP Card */}
      <div className={`bg-gradient-to-r ${vipColor} rounded-lg shadow-md p-6 mb-4 text-white`}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm opacity-80">会员等级</p>
            <p className="text-2xl font-bold mt-1">{user.vipName || "普通会员"}</p>
          </div>
          <div className="text-right">
            <p className="text-sm opacity-80">累计消费</p>
            <p className="text-xl font-bold">¥{(user.totalSpent || 0).toLocaleString()}</p>
          </div>
        </div>
        {user.vipDiscount && user.vipDiscount < 1 ? (
          <div className="mt-3 pt-3 border-t border-white/20 text-sm">
            享受 <strong>{(user.vipDiscount * 10).toFixed(0)}折</strong> 会员优惠 · 下单自动生效
          </div>
        ) : (
          <div className="mt-3 pt-3 border-t border-white/20 text-sm opacity-70">
            再消费 ¥{(8000 - (user.totalSpent || 0)).toLocaleString()} 即可升级心悦金卡
          </div>
        )}
      </div>

      {/* User Info Card */}
      <div className="bg-white rounded-lg shadow-sm p-6 mb-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center text-2xl">
            {user.avatar || "👤"}
          </div>
          <div>
            <h2 className="text-lg font-bold">{user.username}</h2>
            <p className="text-sm text-gray-500">{user.email}</p>
            <p className="text-xs text-gray-400 mt-1">
              {user.role === "admin" ? "管理员" : "普通用户"} · 注册于{" "}
              {user.createdAt
                ? new Date(user.createdAt).toLocaleDateString("zh-CN")
                : "-"}
            </p>
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <Link to="/orders" className="bg-white rounded-lg shadow-sm p-4 text-center no-underline text-inherit hover:shadow-md transition-shadow">
          <p className="text-2xl mb-1">📋</p>
          <p className="text-sm font-medium">我的订单</p>
        </Link>
        <Link to="/addresses" className="bg-white rounded-lg shadow-sm p-4 text-center no-underline text-inherit hover:shadow-md transition-shadow">
          <p className="text-2xl mb-1">📍</p>
          <p className="text-sm font-medium">收货地址</p>
        </Link>
        <Link to="/coupons" className="bg-white rounded-lg shadow-sm p-4 text-center no-underline text-inherit hover:shadow-md transition-shadow">
          <p className="text-2xl mb-1">🎫</p>
          <p className="text-sm font-medium">优惠券</p>
        </Link>
        <button onClick={handleLogout} className="bg-white rounded-lg shadow-sm p-4 text-center border-none cursor-pointer hover:shadow-md transition-shadow">
          <p className="text-2xl mb-1">🚪</p>
          <p className="text-sm text-gray-500">退出登录</p>
        </button>
      </div>
    </div>
  );
}
