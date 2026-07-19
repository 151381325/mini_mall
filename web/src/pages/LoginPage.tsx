import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../api/auth";

export default function LoginPage() {
  const navigate = useNavigate();
  const [identity, setIdentity] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await login(identity, password);
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      navigate("/");
      window.location.reload();
    } catch (err: any) {
      setError(err.response?.data?.message || "登录失败");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white rounded-lg p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-center mb-6">登录</h1>
        {error && (
          <div className="bg-red-50 text-red-500 px-4 py-2 rounded mb-4 text-sm">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="text"
            placeholder="用户名或邮箱"
            value={identity}
            onChange={(e) => setIdentity(e.target.value)}
            required
            className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-400"
          />
          <input
            type="password"
            placeholder="密码"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-400"
          />
          <button
            type="submit"
            disabled={loading}
            className="py-3 bg-orange-500 text-white rounded-lg border-none cursor-pointer text-base font-medium hover:bg-orange-600 disabled:bg-gray-300 transition-colors"
          >
            {loading ? "登录中..." : "登录"}
          </button>
        </form>
        <p className="text-center text-sm text-gray-500 mt-4">
          还没有账号？
          <Link to="/register" className="text-orange-500 no-underline ml-1">
            立即注册
          </Link>
        </p>
        <div className="mt-4 p-3 bg-gray-50 rounded text-xs text-gray-400">
          <p>测试账号：admin / admin123（管理员）</p>
          <p>测试账号：testuser / 123456（普通用户）</p>
        </div>
      </div>
    </div>
  );
}
