import prisma from "../utils/prisma";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { getVipInfo } from "../utils/vip";

// #5: Password validation (enhanced complexity requirements)
function validatePassword(password: string): void {
  if (!password || password.length < 8) {
    throw new Error("密码至少需要8个字符");
  }
  if (password.length > 128) {
    throw new Error("密码不能超过128个字符");
  }
  // 必须包含至少 3 类字符：大写字母、小写字母、数字、特殊字符
  let categories = 0;
  if (/[A-Z]/.test(password)) categories++;
  if (/[a-z]/.test(password)) categories++;
  if (/[0-9]/.test(password)) categories++;
  if (/[^A-Za-z0-9]/.test(password)) categories++;
  if (categories < 3) {
    throw new Error("密码必须包含大写字母、小写字母、数字、特殊字符中的至少3种");
  }
}

// #3: Basic email validation
function validateEmail(email: string): void {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    throw new Error("邮箱格式不正确");
  }
}

// #3: Basic username validation
function validateUsername(username: string): void {
  if (!username || username.length < 2) {
    throw new Error("用户名至少需要2个字符");
  }
  if (username.length > 30) {
    throw new Error("用户名不能超过30个字符");
  }
  if (!/^[a-zA-Z0-9_一-龥]+$/.test(username)) {
    throw new Error("用户名只能包含字母、数字、下划线和中文");
  }
}

export class AuthService {
  async register(data: { username: string; email: string; password: string }) {
    // #3, #5: Validate inputs before DB operations
    validateUsername(data.username);
    validateEmail(data.email);
    validatePassword(data.password);

    const existing = await prisma.user.findFirst({
      where: {
        OR: [{ username: data.username }, { email: data.email }],
      },
    });
    if (existing) {
      throw new Error("用户名或邮箱已存在");
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);
    const user = await prisma.user.create({
      data: {
        username: data.username,
        email: data.email,
        password: hashedPassword,
      },
    });

    const token = this.generateToken(user.id, user.username, user.role);
    return {
      user: { id: user.id, username: user.username, email: user.email, role: user.role },
      token,
    };
  }

  async login(identity: string, password: string) {
    // #3: Validate login inputs
    if (!identity || identity.length < 2) {
      throw new Error("用户名或邮箱不能为空");
    }
    if (!password) {
      throw new Error("密码不能为空");
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [{ username: identity }, { email: identity }],
      },
    });
    if (!user) {
      throw new Error("用户名或密码错误");
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      throw new Error("用户名或密码错误");
    }

    const token = this.generateToken(user.id, user.username, user.role);
    return {
      user: { id: user.id, username: user.username, email: user.email, role: user.role },
      token,
    };
  }

  private generateToken(userId: number, username: string, role: string): string {
    // #1: No fallback - JWT_SECRET is validated at startup
    return jwt.sign(
      { userId, username, role },
      process.env.JWT_SECRET!,
      { expiresIn: "7d" }
    );
  }

  async getProfile(userId: number) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, username: true, email: true, role: true, avatar: true, totalSpent: true, createdAt: true },
    });
    if (!user) return null;
    const vip = getVipInfo(user.totalSpent);
    return { ...user, vipLevel: vip.level, vipName: vip.name, vipDiscount: vip.discount };
  }
}

export const authService = new AuthService();
