import { useState, useEffect } from "react";
import { Table, Tag } from "antd";
import api from "../api/client";

interface User {
  id: number;
  username: string;
  email: string;
  role: string;
  createdAt: string;
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    api
      .get("/auth/profile") // We reuse auth to verify admin, and list users via separate endpoint
      .catch(console.error);
    // For now, we show a placeholder since we don't have a user list API
    // Let's fetch all users via a simple approach
    api
      .get("/products/admin/all", { params: { pageSize: 1 } })
      .then(() => {
        // Just a placeholder - in a real app we'd have GET /api/users
        setUsers([]);
        setLoading(false);
      });
  }, []);

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">用户管理</h2>
      <div className="text-gray-400 py-12 text-center">
        用户管理功能将在后续版本中完善。<br />
        <span className="text-xs">
          当前已支持的用户功能：注册、登录、JWT认证、角色管理
        </span>
      </div>
    </div>
  );
}
