import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getProducts, getCategories, type Product, type Category } from "../api/product";

export default function HomePage() {
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<number | undefined>();
  const [total, setTotal] = useState(0);

  const keyword = searchParams.get("keyword") || "";

  useEffect(() => {
    getCategories().then(setCategories).catch(console.error);
  }, []);

  useEffect(() => {
    setLoading(true);
    getProducts({ categoryId: activeCategory, keyword })
      .then((data) => {
        setProducts(data.items);
        setTotal(data.total);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [activeCategory, keyword]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Category Filter */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        <button
          onClick={() => setActiveCategory(undefined)}
          className={`px-4 py-1.5 rounded-full text-sm whitespace-nowrap border-none cursor-pointer transition-colors ${
            !activeCategory
              ? "bg-orange-500 text-white"
              : "bg-white text-gray-600 hover:bg-gray-100"
          }`}
        >
          全部
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`px-4 py-1.5 rounded-full text-sm whitespace-nowrap border-none cursor-pointer transition-colors ${
              activeCategory === cat.id
                ? "bg-orange-500 text-white"
                : "bg-white text-gray-600 hover:bg-gray-100"
            }`}
          >
            {cat.icon} {cat.name}
          </button>
        ))}
      </div>

      {keyword && (
        <p className="text-gray-500 mb-4">
          搜索 "{keyword}" 共找到 {total} 件商品
        </p>
      )}

      {/* Product Grid */}
      {loading ? (
        <div className="text-center py-20 text-gray-400">加载中...</div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 text-gray-400">暂无商品</div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map((product) => (
            <Link
              key={product.id}
              to={`/product/${product.id}`}
              className="bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow no-underline text-inherit"
            >
              <div className="aspect-square bg-gray-100 flex items-center justify-center text-6xl">
                {product.images?.[0] ? (
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  "📦"
                )}
              </div>
              <div className="p-3">
                <h3 className="text-sm font-medium truncate">{product.name}</h3>
                <p className="text-xs text-gray-400 mt-1 truncate">
                  {product.description}
                </p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-lg font-bold text-orange-500">
                    ¥{product.price}
                  </span>
                  <span className="text-xs text-gray-400">
                    库存 {product.stock}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
