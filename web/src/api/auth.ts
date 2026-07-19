import api from "./client";

export interface User {
  id: number;
  username: string;
  email: string;
  role: string;
  avatar?: string;
  totalSpent?: number;
  vipLevel?: string;
  vipName?: string;
  vipDiscount?: number;
  createdAt?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export async function login(identity: string, password: string) {
  const { data } = await api.post<AuthResponse>("/auth/login", { identity, password });
  return data;
}

export async function register(username: string, email: string, password: string) {
  const { data } = await api.post<AuthResponse>("/auth/register", { username, email, password });
  return data;
}

export async function getProfile() {
  const { data } = await api.get<User>("/auth/profile");
  return data;
}
