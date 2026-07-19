import { Router } from "express";
import { categoryController } from "../controllers/category.controller";
import { authenticate, requireAdmin } from "../middlewares/auth";

const router = Router();

// Public routes
router.get("/", categoryController.list.bind(categoryController));
router.get("/:id", categoryController.detail.bind(categoryController));

// Admin routes
router.post("/", authenticate, requireAdmin, categoryController.create.bind(categoryController));
router.put("/:id", authenticate, requireAdmin, categoryController.update.bind(categoryController));
router.delete("/:id", authenticate, requireAdmin, categoryController.remove.bind(categoryController));

export default router;
