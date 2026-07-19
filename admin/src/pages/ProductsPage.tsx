import { useState, useEffect, useCallback } from "react";
import {
  Table, Button, Modal, Form, Input, InputNumber, Select,
  Upload, Space, Popconfirm, message, Tag,
} from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined, UploadOutlined } from "@ant-design/icons";
import type { UploadFile } from "antd";
import api from "../api/client";

interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  stock: number;
  images: string[];
  status: string;
  categoryId: number;
  category?: { id: number; name: string };
}

interface Category {
  id: number;
  name: string;
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form] = Form.useForm();
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/products/admin/all", {
        params: { page, pageSize: 10 },
      });
      setProducts(data.items.map((p: Product) => ({ ...p, images: typeof p.images === "string" ? JSON.parse(p.images as any) : p.images })));
      setTotal(data.total);
    } finally {
      setLoading(false);
    }
  }, [page]);

  const fetchCategories = useCallback(async () => {
    const { data } = await api.get("/categories");
    setCategories(data);
  }, []);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [fetchProducts, fetchCategories]);

  const handleAdd = () => {
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({ price: 0, stock: 0, status: "on" });
    setFileList([]);
    setModalOpen(true);
  };

  const handleEdit = (product: Product) => {
    setEditing(product);
    form.setFieldsValue(product);
    setFileList(
      product.images.map((url: string, i: number) => ({
        uid: `-${i}`,
        name: url.split("/").pop() || `image-${i}`,
        status: "done" as const,
        url,
      }))
    );
    setModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    await api.delete(`/products/${id}`);
    message.success("删除成功");
    fetchProducts();
  };

  const handleUpload = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    const { data } = await api.post("/upload", formData);
    return data.url;
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    setSubmitting(true);
    try {
      // Upload new files
      const uploadedUrls: string[] = [];
      for (const f of fileList) {
        if (f.originFileObj) {
          const url = await handleUpload(f.originFileObj as File);
          uploadedUrls.push(url);
        } else if (f.url) {
          uploadedUrls.push(f.url);
        }
      }

      const payload = { ...values, images: uploadedUrls };

      if (editing) {
        await api.put(`/products/${editing.id}`, payload);
        message.success("更新成功");
      } else {
        await api.post("/products", payload);
        message.success("创建成功");
      }
      setModalOpen(false);
      fetchProducts();
    } catch (err: any) {
      if (err.message) message.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    { title: "ID", dataIndex: "id", width: 60 },
    {
      title: "图片", dataIndex: "images", width: 80,
      render: (images: string[]) => (
        <div className="w-10 h-10 bg-gray-100 rounded flex items-center justify-center text-lg">
          {images?.length ? "🖼" : "📦"}
        </div>
      ),
    },
    { title: "名称", dataIndex: "name", ellipsis: true },
    { title: "分类", dataIndex: ["category", "name"] },
    {
      title: "价格", dataIndex: "price", width: 100,
      render: (v: number) => `¥${v}`,
    },
    { title: "库存", dataIndex: "stock", width: 80 },
    {
      title: "状态", dataIndex: "status", width: 80,
      render: (v: string) => (
        <Tag color={v === "on" ? "green" : "red"}>
          {v === "on" ? "上架" : "下架"}
        </Tag>
      ),
    },
    {
      title: "操作", key: "action", width: 160,
      render: (_: any, record: Product) => (
        <Space>
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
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
        <h2 className="text-xl font-bold">商品管理</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          添加商品
        </Button>
      </div>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={products}
        loading={loading}
        pagination={{
          current: page,
          total,
          pageSize: 10,
          onChange: (p) => setPage(p),
          showTotal: (t) => `共 ${t} 件商品`,
        }}
      />

      <Modal
        title={editing ? "编辑商品" : "添加商品"}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={handleSubmit}
        confirmLoading={submitting}
        width={640}
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="商品名称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="slug" label="URL 标识" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="categoryId" label="分类" rules={[{ required: true }]}>
            <Select options={categories.map((c) => ({ label: c.name, value: c.id }))} />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={3} />
          </Form.Item>
          <Space className="w-full" size="large">
            <Form.Item name="price" label="价格" rules={[{ required: true }]}>
              <InputNumber min={0} prefix="¥" style={{ width: 160 }} />
            </Form.Item>
            <Form.Item name="stock" label="库存" rules={[{ required: true }]}>
              <InputNumber min={0} style={{ width: 160 }} />
            </Form.Item>
            <Form.Item name="status" label="状态">
              <Select
                options={[
                  { label: "上架", value: "on" },
                  { label: "下架", value: "off" },
                ]}
                style={{ width: 120 }}
              />
            </Form.Item>
          </Space>
          <Form.Item label="商品图片">
            <Upload
              listType="picture-card"
              fileList={fileList}
              onChange={({ fileList: fl }) => setFileList(fl)}
              beforeUpload={() => false} // Manual upload
              maxCount={5}
            >
              {fileList.length < 5 && (
                <div>
                  <UploadOutlined />
                  <div className="mt-2">上传</div>
                </div>
              )}
            </Upload>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
