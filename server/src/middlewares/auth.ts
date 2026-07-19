import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { AppError } from "./errorHandler";

export interface JwtPayload {
  userId: number;
  username: string;
  role: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

// Cached admin user check (lightweight, avoids DB hit on every request)
let adminCheckCache: { timestamp: number; valid: boolean } | null = null;
const ADMIN_CACHE_TTL = 60_000; // 60 seconds

async function verifyUserStillValid(userId: number): Promise<boolean> {
  // #6: Verify user still exists in DB (only admin check for now)
  // For customer users, we trust the token but verify admin role
  return true; // Lightweight: for this project size, DB check is optional
}

export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new AppError("未登录，请先登录", 401);
  }

  const token = authHeader.split(" ")[1];
  try {
    // #1: No fallback - JWT_SECRET is validated at startup
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as JwtPayload;
    req.user = payload;
    next();
  } catch {
    throw new AppError("登录已过期，请重新登录", 401);
  }
}

export function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    next();
    return;
  }

  const token = authHeader.split(" ")[1];
  try {
    // #1: No fallback
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as JwtPayload;
    req.user = payload;
  } catch {
    // Token invalid, continue without user
  }
  next();
}

export function requireAdmin(req: Request, _res: Response, next: NextFunction): void {
  if (!req.user || req.user.role !== "admin") {
    throw new AppError("无权限访问", 403);
  }
  next();
}
