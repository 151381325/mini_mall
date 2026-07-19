import { useState, useEffect, useCallback } from "react";
import { Table, Tag, Select, Space, message } from "antd";
import api from "../api/client";

interface Order {
  id: number;
  orderNo: string;
  userId: number;
  status: string;
  totalAmount: number;
  createdAt: string;
  user?: { username: string };
  items?: { id: number; price: number; quantity: number; product: { name: string } }[];
}

const statusColors: Record<string, string> = {
  pending: "orange",
  paid: "blue",
  shipped: "purple",
  completed: "green",
  cancelled: "gray",
};

const statusLabels: Record<string, string> = {
  pending: "待付款",
  paid: "已付款",
  shipped: "已发货",
  completed: "已完成",
  cancelled: "已取消",
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/orders", { params: { page, pageSize: 10 } });
      setOrders(data.items);
      setTotal(data.total);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const handleStatusChange = async (orderId: number, status: string) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status });
      message.success("状态已更新");
      fetchOrders();
    } catch (err: any) {
      message.error(err.response?.data?.message || "更新失败");
    }
  };

  const columns = [
    { title: "ID", dataIndex: "id", width: 60 },
    { title: "订单号", dataIndex: "orderNo", width: 180 },
    {
      title: "用户", dataIndex: ["user", "username"], width: 100,
    },
    {
      title: "金额", dataIndex: "totalAmount", width: 100,
      render: (v: number) => <span className="font-medium">¥{v}</span>,
    },
    {
      title: "状态", dataIndex: "status", width: 120,
      render: (v: string, record: Order) => (
        <Select
          value={v}
          onChange={(s) => handleStatusChange(record.id, s)}
          style={{ width: 110 }}
          options={Object.entries(statusLabels).map(([value, label]) => ({
            value, label,
          }))}
        />
      ),
    },
    {
      title: "商品", dataIndex: "items",
      render: (items: Order["items"]) => (
        <span className="text-gray-500 text-xs">
          {items?.map((i) => `${i.product.name} ×${i.quantity}`).join(", ")}
        </span>
      ),
    },
    {
      title: "下单时间", dataIndex: "createdAt", width: 170,
      render: (v: string) => new Date(v).toLocaleString("zh-CN"),
    },
  ];

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">订单管理</h2>
      <Table
        rowKey="id"
        columns={columns}
        dataSource={orders}
        loading={loading}
        pagination={{
          current: page,
          total,
          pageSize: 10,
          onChange: (p) => setPage(p),
          showTotal: (t) => `共 ${t} 条订单`,
        }}
      />
    </div>
  );
}
