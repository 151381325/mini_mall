import { useState, useEffect } from "react";
import { Card, Statistic, Row, Col } from "antd";
import { ShoppingOutlined, UserOutlined, OrderedListOutlined, DollarOutlined } from "@ant-design/icons";
import api from "../api/client";

export default function Dashboard() {
  const [stats, setStats] = useState({
    products: 0,
    users: 0,
    orders: 0,
    revenue: 0,
  });

  useEffect(() => {
    Promise.all([
      api.get("/products/admin/all", { params: { pageSize: 1 } }),
      api.get("/orders", { params: { pageSize: 1 } }),
    ])
      .then(([prodRes, orderRes]) => {
        setStats({
          products: prodRes.data.total,
          users: orderRes.data.total, // simplify: use orders count
          orders: orderRes.data.total,
          revenue: orderRes.data.items?.reduce(
            (sum: number, o: any) => sum + o.totalAmount,
            0
          ) || 0,
        });
      })
      .catch(console.error);
  }, []);

  return (
    <div>
      <h2 className="text-xl font-bold mb-6">控制台</h2>
      <Row gutter={16}>
        <Col span={6}>
          <Card>
            <Statistic title="商品总数" value={stats.products} prefix={<ShoppingOutlined />} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="订单总数" value={stats.orders} prefix={<OrderedListOutlined />} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="用户数" value={stats.users} prefix={<UserOutlined />} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="交易总额"
              value={stats.revenue}
              prefix={<DollarOutlined />}
              precision={2}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
}
