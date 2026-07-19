import { Request, Response, NextFunction } from "express";
import { Prisma } from "@prisma/client";

export class AppError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number = 500) {
    super(message);
    this.statusCode = statusCode;
    this.name = "AppError";
  }
}

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  // Known application errors
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ message: err.message });
    return;
  }

  // Prisma errors - translate to user-friendly messages
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case "P2002": {
        const target = (err.meta?.target as string[]) || [];
        const field = target.join(", ");
        res.status(409).json({ message: `${field} 已存在，请更换后重试` });
        return;
      }
      case "P2025": {
        res.status(404).json({ message: "记录不存在或已被删除" });
        return;
      }
      case "P2003": {
        res.status(400).json({ message: "关联数据不存在，请检查引用" });
        return;
      }
      case "P2014": {
        res.status(400).json({ message: "有关联数据，无法删除" });
        return;
      }
    }
  }

  // Prisma validation errors
  if (err instanceof Prisma.PrismaClientValidationError) {
    res.status(400).json({ message: "请求数据格式不正确" });
    return;
  }

  // Unknown errors - log internally, send generic message
  console.error("Unhandled error:", err);
  res.status(500).json({ message: "服务器内部错误" });
}
