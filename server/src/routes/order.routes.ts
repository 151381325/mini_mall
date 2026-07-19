import { Router } from "express";
import { orderController } from "../controllers/order.controller";
import { authenticate, requireAdmin } from "../middlewares/auth";

const router = Router();

// Customer routes
router.post("/", authenticate, orderController.create.bind(orderController));
router.get("/my", authenticate, orderController.myOrders.bind(orderController));
router.put("/:id/pay", authenticate, orderController.pay.bind(orderController));
router.put("/:id/cancel", authenticate, orderController.cancel.bind(orderController));
router.delete("/:id", authenticate, orderController.remove.bind(orderController));

// Admin routes
router.get("/", authenticate, requireAdmin, orderController.listAll.bind(orderController));
router.put("/:id/status", authenticate, requireAdmin, orderController.updateStatus.bind(orderController));

export default router;
