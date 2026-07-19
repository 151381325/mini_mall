import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client";

interface Coupon {
  id: number;
  name: string;
  type: string;
  value: number;
  minAmount: number;
  startDate: string;
  endDate: string;
}

interface UserCoupon {
  id: number;
  used: boolean;
  coupon: Coupon;
}

export default function CouponPage() {
  const navigate = useNavigate();
  const [available, setAvailable] = useState<Coupon[]>([]);
  const [myCoupons, setMyCoupons] = useState<UserCoupon[]>([]);
  const [tab, setTab] = useState<"my" | "available">("my");
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) { navigate("/login"); return; }
    Promise.all([
      api.get("/coupons/available"),
      api.get("/coupons/my"),
    ])
      .then(([availRes, myRes]) => {
        setAvailable(availRes.data);
        setMyCoupons(myRes.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [token, navigate]);

  const handleClaim = async (couponId: number) => {
    try {
      const { data } = await api.post(`/coupons/${couponId}/claim`);
      setMyCoupons((prev) => [{ ...data, coupon: data.coupon }, ...prev]);
      setAvailable((prev) => prev.filter((c) => c.id !== couponId));
      alert("领取成功！");
    } catch (err: any) {
      alert(err.response?.data?.message || "领取失败");
    }
  };

  if (loading) {
    return <div className="text-center py-20 text-gray-400">加载中...</div>;
  }

  const formatDate = (d: string) => new Date(d).toLocaleDateString("zh-CN");

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold mb-6">优惠券</h1>

      {/* Tabs */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setTab("my")}
          className={`px-4 py-2 rounded-lg border-none cursor-pointer text-sm ${
            tab === "my" ? "bg-orange-500 text-white" : "bg-white text-gray-600"
          }`}
        >
          我的优惠券 ({myCoupons.length})
        </button>
        <button
          onClick={() => setTab("available")}
          className={`px-4 py-2 rounded-lg border-none cursor-pointer text-sm ${
            tab === "available" ? "bg-orange-500 text-white" : "bg-white text-gray-600"
          }`}
        >
          可领取 ({available.length})
        </button>
      </div>

      {tab === "my" && (
        <div className="flex flex-col gap-3">
          {myCoupons.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <p className="text-4xl mb-2">🎫</p>
              <p>暂无优惠券，去"可领取"看看</p>
            </div>
          ) : (
            myCoupons.map((uc) => (
              <div
                key={uc.id}
                className={`bg-white rounded-lg shadow-sm p-4 flex items-center border-l-4 ${
                  uc.used ? "border-gray-300 opacity-50" : "border-orange-400"
                }`}
              >
                <div className="w-16 h-16 bg-orange-50 rounded flex items-center justify-center text-xl shrink-0">
                  {uc.coupon.type === "fixed" ? "￥" : "%"}
                </div>
                <div className="ml-4 flex-1">
                  <p className="font-medium">{uc.coupon.name}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {uc.coupon.type === "fixed"
                      ? `满¥${uc.coupon.minAmount}减¥${uc.coupon.value}`
                      : `满¥${uc.coupon.minAmount}打${(uc.coupon.value * 10).toFixed(0)}折`}
                  </p>
                  <p className="text-xs text-gray-400">
                    {formatDate(uc.coupon.startDate)} ~ {formatDate(uc.coupon.endDate)}
                  </p>
                </div>
                {uc.used && <span className="text-sm text-gray-400">已使用</span>}
              </div>
            ))
          )}
        </div>
      )}

      {tab === "available" && (
        <div className="flex flex-col gap-3">
          {available.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <p className="text-4xl mb-2">🎉</p>
              <p>暂时没有可领取的优惠券</p>
            </div>
          ) : (
            available.map((c) => (
              <div key={c.id} className="bg-white rounded-lg shadow-sm p-4 flex items-center border-l-4 border-blue-400">
                <div className="w-16 h-16 bg-blue-50 rounded flex items-center justify-center text-xl shrink-0">
                  {c.type === "fixed" ? "￥" : "%"}
                </div>
                <div className="ml-4 flex-1">
                  <p className="font-medium">{c.name}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {c.type === "fixed"
                      ? `满¥${c.minAmount}减¥${c.value}`
                      : `满¥${c.minAmount}打${(c.value * 10).toFixed(0)}折`}
                  </p>
                  <p className="text-xs text-gray-400">
                    {formatDate(c.startDate)} ~ {formatDate(c.endDate)}
                  </p>
                </div>
                <button
                  onClick={() => handleClaim(c.id)}
                  className="px-4 py-2 bg-orange-500 text-white rounded-full border-none cursor-pointer text-sm hover:bg-orange-600 shrink-0"
                >
                  立即领取
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
