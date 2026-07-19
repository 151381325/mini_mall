import { Router } from "express";
import { couponController } from "../controllers/coupon.controller";
import { authenticate, requireAdmin } from "../middlewares/auth";

const router = Router();

// Customer routes (need login)
router.get("/available", authenticate, couponController.available.bind(couponController));
router.get("/my", authenticate, couponController.myCoupons.bind(couponController));
router.post("/:id/claim", authenticate, couponController.claim.bind(couponController));

// Admin routes
router.get("/", authenticate, requireAdmin, couponController.listAll.bind(couponController));
router.get("/:id", authenticate, requireAdmin, couponController.detail.bind(couponController));
router.post("/", authenticate, requireAdmin, couponController.create.bind(couponController));
router.put("/:id", authenticate, requireAdmin, couponController.update.bind(couponController));
router.delete("/:id", authenticate, requireAdmin, couponController.remove.bind(couponController));

export default router;
