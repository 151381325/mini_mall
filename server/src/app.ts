import express from "express";
import cors from "cors";
import morgan from "morgan";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import path from "path";
import { errorHandler } from "./middlewares/errorHandler";
import productRoutes from "./routes/product.routes";
import categoryRoutes from "./routes/category.routes";
import authRoutes from "./routes/auth.routes";
import cartRoutes from "./routes/cart.routes";
import orderRoutes from "./routes/order.routes";
import uploadRoutes from "./routes/upload.routes";
import addressRoutes from "./routes/address.routes";
import couponRoutes from "./routes/coupon.routes";

const app = express();

// Security middleware
// #8: HTTP security headers
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
// #4: CORS restricted to dev frontend origins
app.use(cors({ origin: ["http://localhost:5173", "http://localhost:5174"], credentials: true }));
// #19: Global rate limit (200 requests / 15 min per IP)
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
    message: { message: "请求过于频繁，请稍后再试" },
    standardHeaders: true,
    legacyHeaders: false,
  })
);
// #17: explicit JSON body size limit
app.use(express.json({ limit: "1mb" }));
// #10: disable qs nested parsing to prevent parameter pollution
app.use(express.urlencoded({ extended: false, limit: "1mb" }));
// #12: use short format with less URL leakage; skip logging in test/prod
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

// Static files (uploaded images)
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// Routes
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/addresses", addressRoutes);
app.use("/api/coupons", couponRoutes);

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Error handler (must be last)
app.use(errorHandler);

export default app;
