import { Router } from "express";
import { cartController } from "../controllers/cart.controller";
import { authenticate } from "../middlewares/auth";

const router = Router();

router.use(authenticate);

router.get("/", cartController.getCart.bind(cartController));
router.post("/", cartController.addItem.bind(cartController));
router.put("/", cartController.updateQuantity.bind(cartController));
router.delete("/:productId", cartController.removeItem.bind(cartController));
router.delete("/", cartController.clearCart.bind(cartController));

export default router;
