import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/client";

interface CartItem {
  id: number;
  productId: number;
  quantity: number;
  product: { id: number; name: string; price: number; images: string[]; stock: number };
}

interface Address {
  id: number;
  name: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  detail: string;
  isDefault: boolean;
}

interface UserCoupon {
  id: number;
  used: boolean;
  coupon: { id: number; name: string; type: string; value: number; minAmount: number };
}

interface Profile {
  totalSpent: number;
  vipLevel: string;
  vipName: string;
  vipDiscount: number;
}

export default function CartPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [myCoupons, setMyCoupons] = useState<UserCoupon[]>([]);
  const [selectedCouponId, setSelectedCouponId] = useState<number | undefined>();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) { navigate("/login"); return; }
    Promise.all([
      api.get("/cart"),
      api.get("/addresses"),
      api.get("/coupons/my"),
      api.get("/auth/profile"),
    ])
      .then(([cartRes, addrRes, cpRes, profRes]) => {
        setItems(cartRes.data);
        setAddresses(addrRes.data);
        setMyCoupons(cpRes.data.filter((uc: UserCoupon) => !uc.used));
        setProfile(profRes.data);
        const defaultAddr = addrRes.data.find((a: Address) => a.isDefault);
        setSelectedAddressId(defaultAddr?.id || addrRes.data[0]?.id || null);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [token, navigate]);

  const updateQuantity = async (productId: number, quantity: number) => {
    if (quantity < 1) return;
    await api.put("/cart", { productId, quantity });
    setItems((prev) => prev.map((i) => (i.productId === productId ? { ...i, quantity } : i)));
  };

  const removeItem = async (productId: number) => {
    await api.delete(`/cart/${productId}`);
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  };

  const handleSubmitOrder = async () => {
    if (!selectedAddressId) { alert("请选择收货地址"); return; }
    setSubmitting(true);
    try {
      await api.post("/orders", { addressId: selectedAddressId, couponId: selectedCouponId });
      alert("下单成功！");
      navigate("/orders");
    } catch (err: any) {
      alert(err.response?.data?.message || "下单失败");
    } finally {
      setSubmitting(false);
    }
  };

  const rawTotal = items.reduce((s, i) => s + i.product.price * i.quantity, 0);
  const vipDiscount = profile ? rawTotal * (1 - profile.vipDiscount) : 0;

  // Calculate coupon discount preview
  let couponDiscount = 0;
  let couponLabel = "";
  if (selectedCouponId) {
    const uc = myCoupons.find((c) => c.id === selectedCouponId);
    if (uc) {
      if (uc.coupon.type === "fixed") {
        couponDiscount = uc.coupon.value;
        couponLabel = `-¥${uc.coupon.value}`;
      } else {
        couponDiscount = (rawTotal - vipDiscount) * (1 - uc.coupon.value);
        couponLabel = `${(uc.coupon.value * 100).toFixed(0)}% off`;
      }
    }
  }

  const finalTotal = rawTotal - vipDiscount - couponDiscount;
  const totalQuantity = items.reduce((s, i) => s + i.quantity, 0);

  if (loading) {
    return <div className="text-center py-20 text-gray-400">加载中...</div>;
  }

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <p className="text-6xl mb-4">🛒</p>
        <p className="text-gray-400 mb-4">购物车是空的</p>
        <Link to="/" className="inline-block px-6 py-2 bg-orange-500 text-white rounded-full no-underline hover:bg-orange-600">
          去逛逛
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold mb-6">购物车</h1>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Cart Items */}
        <div className="flex-1">
          <div className="bg-white rounded-lg shadow-sm">
            {items.map((item) => (
              <div key={item.id} className="flex items-center gap-4 p-4 border-b border-gray-100 last:border-none">
                <div className="w-20 h-20 bg-gray-100 rounded flex items-center justify-center text-3xl">📦</div>
                <div className="flex-1 min-w-0">
                  <Link to={`/product/${item.productId}`} className="font-medium text-gray-800 no-underline hover:text-orange-500 truncate block">
                    {item.product.name}
                  </Link>
                  <p className="text-orange-500 font-bold mt-1">¥{item.product.price}</p>
                </div>
                <div className="flex items-center border border-gray-300 rounded">
                  <button onClick={() => updateQuantity(item.productId, item.quantity - 1)} className="px-2 py-1 bg-gray-100 border-none cursor-pointer hover:bg-gray-200 text-sm">-</button>
                  <span className="px-3 py-1 min-w-[32px] text-center text-sm">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.productId, item.quantity + 1)} className="px-2 py-1 bg-gray-100 border-none cursor-pointer hover:bg-gray-200 text-sm">+</button>
                </div>
                <button onClick={() => removeItem(item.productId)} className="text-gray-400 hover:text-red-500 bg-transparent border-none cursor-pointer text-xl shrink-0">×</button>
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar: Address + Coupons + Checkout */}
        <div className="w-full lg:w-80 shrink-0 flex flex-col gap-4">
          {/* Address */}
          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium text-sm">收货地址</h3>
              <Link to="/addresses" className="text-xs text-orange-500 no-underline">管理 →</Link>
            </div>
            {addresses.length === 0 ? (
              <Link to="/addresses" className="block text-center py-4 text-sm text-gray-400 bg-gray-50 rounded no-underline hover:text-orange-500">+ 添加收货地址</Link>
            ) : (
              <div className="flex flex-col gap-2">
                {addresses.map((addr) => (
                  <label key={addr.id} className={`flex items-start gap-2 p-2 rounded cursor-pointer border ${selectedAddressId === addr.id ? "border-orange-400 bg-orange-50" : "border-gray-200"}`}>
                    <input type="radio" name="address" checked={selectedAddressId === addr.id} onChange={() => setSelectedAddressId(addr.id)} className="mt-1 accent-orange-500" />
                    <div className="text-xs">
                      <span className="font-medium">{addr.name}</span>
                      <span className="text-gray-400 ml-1">{addr.phone}</span>
                      <p className="text-gray-500 mt-0.5">{addr.province}{addr.city}{addr.district} {addr.detail}</p>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* VIP Discount Info */}
          {profile && profile.vipDiscount < 1 && (
            <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg p-3 border border-yellow-200 text-sm">
              <span className="font-medium text-yellow-700">{profile.vipName}</span>
              <span className="text-gray-500 ml-2">享{(profile.vipDiscount * 10).toFixed(0)}折优惠，省 ¥{vipDiscount.toFixed(2)}</span>
            </div>
          )}

          {/* Coupon Selection */}
          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium text-sm">优惠券</h3>
              <Link to="/coupons" className="text-xs text-orange-500 no-underline">领券 →</Link>
            </div>
            {myCoupons.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-3">暂无可用优惠券</p>
            ) : (
              <div className="flex flex-col gap-2">
                <label className={`flex items-center gap-2 p-2 rounded cursor-pointer border ${!selectedCouponId ? "border-orange-400 bg-orange-50" : "border-gray-200"}`}>
                  <input type="radio" name="coupon" checked={!selectedCouponId} onChange={() => setSelectedCouponId(undefined)} className="accent-orange-500" />
                  <span className="text-xs text-gray-500">不使用优惠券</span>
                </label>
                {myCoupons.map((uc) => (
                  <label key={uc.id} className={`flex items-center gap-2 p-2 rounded cursor-pointer border ${selectedCouponId === uc.id ? "border-orange-400 bg-orange-50" : "border-gray-200"}`}>
                    <input type="radio" name="coupon" checked={selectedCouponId === uc.id} onChange={() => setSelectedCouponId(uc.id)} className="accent-orange-500" />
                    <span className="text-xs">{uc.coupon.name}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Checkout Summary */}
          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="text-xs text-gray-500 space-y-1 mb-3">
              <div className="flex justify-between"><span>商品合计 ({totalQuantity}件)</span><span>¥{rawTotal.toFixed(2)}</span></div>
              {vipDiscount > 0 && <div className="flex justify-between text-yellow-600"><span>会员折扣</span><span>-¥{vipDiscount.toFixed(2)}</span></div>}
              {couponDiscount > 0 && <div className="flex justify-between text-green-600"><span>优惠券</span><span>-¥{couponDiscount.toFixed(2)}</span></div>}
            </div>
            <div className="flex items-center justify-between mb-4 pt-3 border-t border-gray-100">
              <span className="text-sm text-gray-500">应付</span>
              <span className="text-orange-500 font-bold text-xl">¥{finalTotal.toFixed(2)}</span>
            </div>
            <button onClick={handleSubmitOrder} disabled={submitting || addresses.length === 0}
              className="w-full py-3 bg-orange-500 text-white rounded-lg border-none cursor-pointer text-base font-medium hover:bg-orange-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors">
              {submitting ? "提交中..." : addresses.length === 0 ? "请先添加地址" : "提交订单"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
