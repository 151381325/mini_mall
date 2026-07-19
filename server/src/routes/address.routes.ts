import { Router } from "express";
import { addressController } from "../controllers/address.controller";
import { authenticate } from "../middlewares/auth";

const router = Router();

router.use(authenticate);

router.get("/", addressController.list.bind(addressController));
router.post("/", addressController.create.bind(addressController));
router.put("/:id", addressController.update.bind(addressController));
router.delete("/:id", addressController.remove.bind(addressController));

export default router;
