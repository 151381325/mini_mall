import api from "./client";

export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  stock: number;
  images: string[];
  status: string;
  categoryId: number;
  category?: { id: number; name: string; slug: string };
  createdAt: string;
}

export interface ProductListResponse {
  items: Product[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export async function getProducts(params?: {
  page?: number;
  pageSize?: number;
  categoryId?: number;
  keyword?: string;
}) {
  const { data } = await api.get<ProductListResponse>("/products", { params });
  return data;
}

export async function getProduct(id: number) {
  const { data } = await api.get<Product>(`/products/${id}`);
  return data;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  icon?: string;
  _count?: { products: number };
}

export async function getCategories() {
  const { data } = await api.get<Category[]>("/categories");
  return data;
}
