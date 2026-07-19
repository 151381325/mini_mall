import { Request, Response, NextFunction } from "express";
import { cartService } from "../services/cart.service";

export class CartController {
  async getCart(req: Request, res: Response, next: NextFunction) {
    try {
      const items = await cartService.getCart(req.user!.userId);
      res.json(items);
    } catch (err) {
      next(err);
    }
  }

  async addItem(req: Request, res: Response, next: NextFunction) {
    try {
      const { productId, quantity } = req.body;
      const item = await cartService.addItem(req.user!.userId, productId, quantity || 1);
      res.json(item);
    } catch (err) {
      next(err);
    }
  }

  async updateQuantity(req: Request, res: Response, next: NextFunction) {
    try {
      const { productId, quantity } = req.body;
      const item = await cartService.updateQuantity(req.user!.userId, productId, quantity);
      res.json(item);
    } catch (err) {
      next(err);
    }
  }

  async removeItem(req: Request, res: Response, next: NextFunction) {
    try {
      await cartService.removeItem(req.user!.userId, Number(req.params.productId));
      res.json({ message: "已移除" });
    } catch (err) {
      next(err);
    }
  }

  async clearCart(req: Request, res: Response, next: NextFunction) {
    try {
      await cartService.clearCart(req.user!.userId);
      res.json({ message: "购物车已清空" });
    } catch (err) {
      next(err);
    }
  }
}

export const cartController = new CartController();
