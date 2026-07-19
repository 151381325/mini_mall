import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getProduct, type Product } from "../api/product";
import api from "../api/client";

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (!id) return;
    getProduct(Number(id))
      .then(setProduct)
      .catch(() => navigate("/"))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleAddToCart = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }
    setAdding(true);
    try {
      await api.post("/cart", { productId: product!.id, quantity });
      alert("已加入购物车！");
    } catch (err: any) {
      alert(err.response?.data?.message || "添加失败");
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return <div className="text-center py-20 text-gray-400">加载中...</div>;
  }

  if (!product) {
    return <div className="text-center py-20 text-gray-400">商品不存在</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="bg-white rounded-lg p-6 flex flex-col md:flex-row gap-8">
        {/* Product Image */}
        <div className="w-full md:w-1/2 aspect-square bg-gray-100 rounded-lg flex items-center justify-center text-8xl">
          {product.images?.[0] ? (
            <img
              src={product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover rounded-lg"
            />
          ) : (
            "📦"
          )}
        </div>

        {/* Product Info */}
        <div className="flex-1 flex flex-col">
          <nav className="text-sm text-gray-400 mb-2">
            {product.category?.name && <span>{product.category.name}</span>}
          </nav>
          <h1 className="text-2xl font-bold text-gray-900">{product.name}</h1>
          <p className="text-3xl font-bold text-orange-500 mt-4">
            ¥{product.price}
          </p>
          <p className="text-sm text-gray-500 mt-2">
            库存：{product.stock > 0 ? `${product.stock} 件` : "已售罄"}
          </p>

          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 whitespace-pre-wrap">
              {product.description}
            </p>
          </div>

          {/* Quantity & Add to Cart */}
          <div className="mt-auto pt-6 flex items-center gap-4">
            <div className="flex items-center border border-gray-300 rounded">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="px-3 py-2 bg-gray-100 border-none cursor-pointer hover:bg-gray-200"
              >
                -
              </button>
              <span className="px-4 py-2 min-w-[40px] text-center">
                {quantity}
              </span>
              <button
                onClick={() =>
                  setQuantity(Math.min(product.stock, quantity + 1))
                }
                className="px-3 py-2 bg-gray-100 border-none cursor-pointer hover:bg-gray-200"
              >
                +
              </button>
            </div>
            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0 || adding}
              className="flex-1 py-3 bg-orange-500 text-white rounded-lg border-none cursor-pointer text-base font-medium hover:bg-orange-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              {product.stock === 0 ? "已售罄" : adding ? "添加中..." : "加入购物车"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
