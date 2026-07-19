import { Outlet, Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import type { User } from "../api/auth";

export default function Layout() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [keyword, setKeyword] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) setUser(JSON.parse(stored));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    navigate("/");
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/?keyword=${encodeURIComponent(keyword)}`);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold text-orange-500 no-underline">
            mini_mall
          </Link>

          <form onSubmit={handleSearch} className="flex-1 max-w-md mx-8">
            <input
              type="text"
              placeholder="搜索商品..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:border-orange-400"
            />
          </form>

          <nav className="flex items-center gap-4 text-sm">
            <Link to="/cart" className="text-gray-600 hover:text-orange-500 no-underline">
              🛒 购物车
            </Link>
            {user ? (
              <>
                <Link to="/orders" className="text-gray-600 hover:text-orange-500 no-underline">
                  我的订单
                </Link>
                <Link to="/addresses" className="text-gray-600 hover:text-orange-500 no-underline">
                  收货地址
                </Link>
                <Link to="/profile" className="text-gray-700 hover:text-orange-500 no-underline font-medium">
                  👤 {user.username}
                </Link>
              </>
            ) : (
              <>
                <Link to="/login" className="text-gray-600 hover:text-orange-500 no-underline">
                  登录
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-1.5 bg-orange-500 text-white rounded-full no-underline hover:bg-orange-600"
                >
                  注册
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-gray-400 text-sm py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p>© 2026 mini_mall - 微型电商学习项目</p>
        </div>
      </footer>
    </div>
  );
}
