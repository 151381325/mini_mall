import dotenv from "dotenv";
dotenv.config();

// #1 SECURITY: require strong JWT_SECRET, fail fast if missing or weak
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  console.error("FATAL: JWT_SECRET environment variable is required");
  process.exit(1);
}
if (JWT_SECRET.length < 32) {
  console.error("FATAL: JWT_SECRET must be at least 32 characters (current: %d). Generate one with: node -e \"console.log(require('crypto').randomBytes(64).toString('hex'))\"", JWT_SECRET.length);
  process.exit(1);
}
// 拒绝常见弱密钥模式
const weakPatterns = ["secret", "change-in-production", "changeme", "your-", "my-secret", "test"];
if (weakPatterns.some((p) => JWT_SECRET.toLowerCase().includes(p))) {
  console.error("FATAL: JWT_SECRET contains a weak/placeholder pattern. Please use a strong random value.");
  process.exit(1);
}

import app from "./app";

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`🚀 mini_mall server running on http://localhost:${PORT}`);
  console.log(`📦 API: http://localhost:${PORT}/api/health`);
});
