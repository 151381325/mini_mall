import { Request, Response, NextFunction } from "express";
import { couponService } from "../services/coupon.service";
import { AppError } from "../middlewares/errorHandler";

export class CouponController {
  // Admin: list all
  async listAll(req: Request, res: Response, next: NextFunction) {
    try {
      const { page, pageSize } = req.query;
      const result = await couponService.findAll({
        page: page ? Number(page) : undefined,
        pageSize: pageSize ? Number(pageSize) : undefined,
      });
      res.json(result);
    } catch (err) {
      next(err);
    }
  }

  // Admin: detail
  async detail(req: Request, res: Response, next: NextFunction) {
    try {
      const coupon = await couponService.findById(Number(req.params.id));
      if (!coupon) throw new AppError("优惠券不存在", 404);
      res.json(coupon);
    } catch (err) {
      next(err);
    }
  }

  // Admin: create
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const coupon = await couponService.create(req.body);
      res.status(201).json(coupon);
    } catch (err) {
      next(err);
    }
  }

  // Admin: update
  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const coupon = await couponService.update(Number(req.params.id), req.body);
      res.json(coupon);
    } catch (err) {
      next(err);
    }
  }

  // Admin: delete
  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      await couponService.remove(Number(req.params.id));
      res.json({ message: "删除成功" });
    } catch (err) {
      next(err);
    }
  }

  // Customer: available coupons
  async available(req: Request, res: Response, next: NextFunction) {
    try {
      const coupons = await couponService.findAvailable(req.user!.userId);
      res.json(coupons);
    } catch (err) {
      next(err);
    }
  }

  // Customer: my coupons
  async myCoupons(req: Request, res: Response, next: NextFunction) {
    try {
      const coupons = await couponService.findMyCoupons(req.user!.userId);
      res.json(coupons);
    } catch (err) {
      next(err);
    }
  }

  // Customer: claim
  async claim(req: Request, res: Response, next: NextFunction) {
    try {
      const coupon = await couponService.claim(req.user!.userId, Number(req.params.id));
      res.status(201).json(coupon);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }
}

export const couponController = new CouponController();
