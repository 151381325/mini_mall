import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Form, Input, Button, Card, message } from "antd";
import { UserOutlined, LockOutlined } from "@ant-design/icons";
import api from "../api/client";

export default function LoginPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values: { identity: string; password: string }) => {
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", values);
      if (data.user.role !== "admin") {
        message.error("无管理员权限");
        return;
      }
      localStorage.setItem("admin_token", data.token);
      localStorage.setItem("admin_user", JSON.stringify(data.user));
      navigate("/");
    } catch (err: any) {
      message.error(err.response?.data?.message || "登录失败");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <Card title="mini_mall 后台管理" className="w-96 shadow-md">
        <Form onFinish={onFinish} size="large">
          <Form.Item name="identity" rules={[{ required: true, message: "请输入用户名或邮箱" }]}>
            <Input prefix={<UserOutlined />} placeholder="用户名 / 邮箱" />
          </Form.Item>
          <Form.Item name="password" rules={[{ required: true, message: "请输入密码" }]}>
            <Input.Password prefix={<LockOutlined />} placeholder="密码" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} block>
              登录
            </Button>
          </Form.Item>
        </Form>
        <div className="text-xs text-gray-400 text-center">
          管理员账号：admin / admin123
        </div>
      </Card>
    </div>
  );
}
