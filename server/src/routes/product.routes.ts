import { Router } from "express";
import { productController } from "../controllers/product.controller";
import { authenticate, requireAdmin } from "../middlewares/auth";

const router = Router();

// Public routes
router.get("/", productController.list.bind(productController));
router.get("/:id", productController.detail.bind(productController));

// Admin routes
router.get("/admin/all", authenticate, requireAdmin, productController.listAll.bind(productController));
router.post("/", authenticate, requireAdmin, productController.create.bind(productController));
router.put("/:id", authenticate, requireAdmin, productController.update.bind(productController));
router.delete("/:id", authenticate, requireAdmin, productController.remove.bind(productController));

export default router;
