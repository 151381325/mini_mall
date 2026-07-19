import { Request, Response, NextFunction } from "express";
import { orderService } from "../services/order.service";
import { AppError } from "../middlewares/errorHandler";

export class OrderController {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const { addressId, couponId } = req.body;
      if (!addressId) throw new AppError("请选择收货地址", 400);
      const order = await orderService.createOrder(req.user!.userId, addressId, couponId);
      res.status(201).json(order);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  async myOrders(req: Request, res: Response, next: NextFunction) {
    try {
      const { page, pageSize } = req.query;
      const result = await orderService.findByUser(
        req.user!.userId,
        page ? Number(page) : undefined,
        pageSize ? Number(pageSize) : undefined
      );
      res.json(result);
    } catch (err) {
      next(err);
    }
  }

  async listAll(req: Request, res: Response, next: NextFunction) {
    try {
      const { page, pageSize, status } = req.query;
      const result = await orderService.findAll(
        page ? Number(page) : undefined,
        pageSize ? Number(pageSize) : undefined,
        status as string | undefined
      );
      res.json(result);
    } catch (err) {
      next(err);
    }
  }

  async updateStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { status } = req.body;
      const order = await orderService.updateStatus(Number(req.params.id), status);
      res.json(order);
    } catch (err) {
      next(err);
    }
  }

  async pay(req: Request, res: Response, next: NextFunction) {
    try {
      const order = await orderService.pay(Number(req.params.id), req.user!.userId, req.body.method);
      res.json(order);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  async cancel(req: Request, res: Response, next: NextFunction) {
    try {
      const order = await orderService.cancel(Number(req.params.id), req.user!.userId);
      res.json(order);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      await orderService.remove(Number(req.params.id), req.user!.userId);
      res.json({ message: "删除成功" });
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }
}

export const orderController = new OrderController();
