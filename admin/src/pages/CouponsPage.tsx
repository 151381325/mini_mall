import { useState, useEffect, useCallback } from "react";
import { Table, Button, Modal, Form, Input, InputNumber, Select, DatePicker, Space, Popconfirm, Tag, message } from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import api from "../api/client";

interface Coupon {
  id: number;
  name: string;
  type: string;
  value: number;
  minAmount: number;
  totalCount: number;
  usedCount: number;
  startDate: string;
  endDate: string;
  status: string;
}

export default function CouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Coupon | null>(null);
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);

  const fetchCoupons = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/coupons", { params: { page, pageSize: 10 } });
      setCoupons(data.items);
      setTotal(data.total);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { fetchCoupons(); }, [fetchCoupons]);

  const handleAdd = () => {
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({
      type: "fixed",
      value: 10,
      minAmount: 0,
      totalCount: 100,
      status: "on",
      startDate: dayjs(),
      endDate: dayjs().add(1, "month"),
    });
    setModalOpen(true);
  };

  const handleEdit = (coupon: Coupon) => {
    setEditing(coupon);
    form.setFieldsValue({
      ...coupon,
      startDate: dayjs(coupon.startDate),
      endDate: dayjs(coupon.endDate),
    });
    setModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    await api.delete(`/coupons/${id}`);
    message.success("删除成功");
    fetchCoupons();
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    setSubmitting(true);
    try {
      const payload = {
        ...values,
        startDate: values.startDate.toISOString(),
        endDate: values.endDate.toISOString(),
      };
      if (editing) {
        await api.put(`/coupons/${editing.id}`, payload);
        message.success("更新成功");
      } else {
        await api.post("/coupons", payload);
        message.success("创建成功");
      }
      setModalOpen(false);
      fetchCoupons();
    } catch (err: any) {
      if (err.message) message.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    { title: "ID", dataIndex: "id", width: 60 },
    { title: "优惠券名称", dataIndex: "name", ellipsis: true },
    {
      title: "类型", dataIndex: "type", width: 90,
      render: (v: string) => <Tag color={v === "fixed" ? "blue" : "purple"}>{v === "fixed" ? "满减券" : "折扣券"}</Tag>,
    },
    {
      title: "面值", dataIndex: "value", width: 90,
      render: (v: number, r: Coupon) => r.type === "fixed" ? `-¥${v}` : `${(v * 10).toFixed(1)}折`,
    },
    { title: "门槛", dataIndex: "minAmount", width: 80, render: (v: number) => `¥${v}` },
    {
      title: "已领/总量", key: "count", width: 100,
      render: (_: any, r: Coupon) => `${r.usedCount} / ${r.totalCount}`,
    },
    {
      title: "有效期", key: "date", width: 180,
      render: (_: any, r: Coupon) => `${dayjs(r.startDate).format("MM/DD")} ~ ${dayjs(r.endDate).format("MM/DD")}`,
    },
    {
      title: "状态", dataIndex: "status", width: 70,
      render: (v: string) => <Tag color={v === "on" ? "green" : "red"}>{v === "on" ? "启用" : "停用"}</Tag>,
    },
    {
      title: "操作", key: "action", width: 160,
      render: (_: any, record: Coupon) => (
        <Space>
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>编辑</Button>
          <Popconfirm title="确认删除？" onConfirm={() => handleDelete(record.id)}>
            <Button type="link" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">优惠券管理</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>创建优惠券</Button>
      </div>
      <Table rowKey="id" columns={columns} dataSource={coupons} loading={loading}
        pagination={{ current: page, total, pageSize: 10, onChange: (p) => setPage(p), showTotal: (t) => `共 ${t} 张` }}
      />
      <Modal title={editing ? "编辑优惠券" : "创建优惠券"} open={modalOpen}
        onCancel={() => setModalOpen(false)} onOk={handleSubmit} confirmLoading={submitting} destroyOnClose width={560}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="名称" rules={[{ required: true }]}><Input /></Form.Item>
          <Space size="middle">
            <Form.Item name="type" label="类型" rules={[{ required: true }]}>
              <Select options={[{ label: "满减券", value: "fixed" }, { label: "折扣券", value: "percent" }]} style={{ width: 120 }} />
            </Form.Item>
            <Form.Item name="value" label="面值" rules={[{ required: true }]}>
              <InputNumber min={0.01} step={0.01} style={{ width: 140 }}
                addonAfter={Form.useWatch("type", form) === "fixed" ? "元" : "折(0.95=95折)"} />
            </Form.Item>
          </Space>
          <Space size="middle">
            <Form.Item name="minAmount" label="最低消费"><InputNumber min={0} prefix="¥" style={{ width: 140 }} /></Form.Item>
            <Form.Item name="totalCount" label="发行数量" rules={[{ required: true }]}><InputNumber min={1} style={{ width: 140 }} /></Form.Item>
            <Form.Item name="status" label="状态">
              <Select options={[{ label: "启用", value: "on" }, { label: "停用", value: "off" }]} style={{ width: 100 }} />
            </Form.Item>
          </Space>
          <Space size="middle">
            <Form.Item name="startDate" label="开始日期" rules={[{ required: true }]}><DatePicker /></Form.Item>
            <Form.Item name="endDate" label="结束日期" rules={[{ required: true }]}><DatePicker /></Form.Item>
          </Space>
        </Form>
      </Modal>
    </div>
  );
}
