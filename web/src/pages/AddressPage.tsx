import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client";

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

const emptyForm = { name: "", phone: "", province: "", city: "", district: "", detail: "" };

export default function AddressPage() {
  const navigate = useNavigate();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Address | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  const token = localStorage.getItem("token");

  const fetchAddresses = useCallback(async () => {
    try {
      const { data } = await api.get("/addresses");
      setAddresses(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!token) { navigate("/login"); return; }
    fetchAddresses();
  }, [token, fetchAddresses]);

  const handleAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const handleEdit = (addr: Address) => {
    setEditing(addr);
    setForm({ name: addr.name, phone: addr.phone, province: addr.province, city: addr.city, district: addr.district, detail: addr.detail });
    setModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("确认删除该地址？")) return;
    await api.delete(`/addresses/${id}`);
    fetchAddresses();
  };

  const handleSetDefault = async (id: number) => {
    await api.put(`/addresses/${id}`, { isDefault: true });
    fetchAddresses();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editing) {
        await api.put(`/addresses/${editing.id}`, form);
      } else {
        await api.post("/addresses", form);
      }
      setModalOpen(false);
      fetchAddresses();
    } catch (err: any) {
      alert(err.response?.data?.message || "操作失败");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="text-center py-20 text-gray-400">加载中...</div>;
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">收货地址</h1>
        <button
          onClick={handleAdd}
          className="px-4 py-2 bg-orange-500 text-white rounded-lg border-none cursor-pointer hover:bg-orange-600"
        >
          添加新地址
        </button>
      </div>

      {addresses.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">📍</p>
          <p>暂无收货地址，请添加</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {addresses.map((addr) => (
            <div
              key={addr.id}
              className={`bg-white rounded-lg p-4 shadow-sm border-2 ${
                addr.isDefault ? "border-orange-400" : "border-transparent"
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{addr.name}</span>
                    <span className="text-gray-500">{addr.phone}</span>
                    {addr.isDefault && (
                      <span className="text-xs px-1.5 py-0.5 bg-orange-100 text-orange-500 rounded">默认</span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    {addr.province} {addr.city} {addr.district} {addr.detail}
                  </p>
                </div>
                <div className="flex gap-2 text-sm">
                  <button
                    onClick={() => handleEdit(addr)}
                    className="text-gray-500 hover:text-orange-500 bg-transparent border-none cursor-pointer"
                  >
                    编辑
                  </button>
                  {!addr.isDefault && (
                    <button
                      onClick={() => handleSetDefault(addr.id)}
                      className="text-gray-400 hover:text-blue-500 bg-transparent border-none cursor-pointer"
                    >
                      设为默认
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(addr.id)}
                    className="text-gray-400 hover:text-red-500 bg-transparent border-none cursor-pointer"
                  >
                    删除
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center" onClick={() => setModalOpen(false)}>
          <div
            className="bg-white rounded-lg p-6 w-full max-w-md mx-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-bold mb-4">{editing ? "编辑地址" : "添加地址"}</h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <div className="flex gap-3">
                <input
                  placeholder="收货人姓名" value={form.name} required
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-orange-400"
                />
                <input
                  placeholder="手机号" value={form.phone} required
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-orange-400"
                />
              </div>
              <div className="flex gap-3">
                <input
                  placeholder="省份" value={form.province} required
                  onChange={(e) => setForm({ ...form, province: e.target.value })}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-orange-400"
                />
                <input
                  placeholder="城市" value={form.city} required
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-orange-400"
                />
                <input
                  placeholder="区/县" value={form.district} required
                  onChange={(e) => setForm({ ...form, district: e.target.value })}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-orange-400"
                />
              </div>
              <input
                placeholder="详细地址（街道、门牌号等）" value={form.detail} required
                onChange={(e) => setForm({ ...form, detail: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-orange-400"
              />
              <div className="flex gap-3 mt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 py-2 bg-gray-100 text-gray-600 rounded-lg border-none cursor-pointer hover:bg-gray-200"
                >
                  取消
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2 bg-orange-500 text-white rounded-lg border-none cursor-pointer hover:bg-orange-600 disabled:bg-gray-300"
                >
                  {submitting ? "保存中..." : "保存"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
