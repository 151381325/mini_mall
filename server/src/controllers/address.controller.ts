import { Request, Response, NextFunction } from "express";
import { addressService } from "../services/address.service";
import { AppError } from "../middlewares/errorHandler";

export class AddressController {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const addresses = await addressService.findByUser(req.user!.userId);
      res.json(addresses);
    } catch (err) {
      next(err);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const address = await addressService.create(req.user!.userId, req.body);
      res.status(201).json(address);
    } catch (err) {
      next(err);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      // 先确认地址属于当前用户
      const existing = await addressService.findById(Number(req.params.id), req.user!.userId);
      if (!existing) throw new AppError("地址不存在", 404);
      const address = await addressService.update(Number(req.params.id), req.user!.userId, req.body);
      res.json(address);
    } catch (err) {
      next(err);
    }
  }

  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      const existing = await addressService.findById(Number(req.params.id), req.user!.userId);
      if (!existing) throw new AppError("地址不存在", 404);
      await addressService.remove(Number(req.params.id), req.user!.userId);
      res.json({ message: "删除成功" });
    } catch (err) {
      next(err);
    }
  }
}

export const addressController = new AddressController();
