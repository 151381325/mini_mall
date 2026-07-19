import { Router } from "express";
import rateLimit from "express-rate-limit";
import { authController } from "../controllers/auth.controller";
import { authenticate } from "../middlewares/auth";

const router = Router();

// #4: Rate limit auth endpoints to prevent brute-force
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // 10 attempts per window
  message: { message: "登录尝试过于频繁，请15分钟后再试" },
  standardHeaders: true,
  legacyHeaders: false,
});

const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // 5 registrations per hour per IP
  message: { message: "注册过于频繁，请1小时后再试" },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post("/register", registerLimiter, authController.register.bind(authController));
router.post("/login", loginLimiter, authController.login.bind(authController));
router.get("/profile", authenticate, authController.profile.bind(authController));

export default router;
