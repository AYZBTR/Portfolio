import dotenv from "dotenv";
dotenv.config();
import express from "express";
import cors from "cors";
import "./config/clerk.config"; // Initialize Clerk

import mongoose from "mongoose";
import rateLimit from "express-rate-limit";
import projectRoutes from "./routes/project.routes";
import siteSettingsRoutes from "./routes/siteSettings.routes";
import uploadRoutes from "./routes/upload.routes";
import adminRoutes from "./routes/admin.routes";

console.log("Environment check:");
console.log("CLERK_SECRET_KEY:", process.env.CLERK_SECRET_KEY ? "set" : "MISSING");
console.log("ADMIN_EMAIL:", process.env.ADMIN_EMAIL ? "set" : "MISSING");

const app = express();

// Hosts like Render/Railway/Heroku sit behind one reverse proxy. Without this,
// every visitor appears to come from the proxy's IP and would share a single
// rate-limit bucket. Override with TRUST_PROXY (a hop count, or "false").
const trustProxy = process.env.TRUST_PROXY ?? "1";
app.set(
  "trust proxy",
  trustProxy === "false" ? false : /^\d+$/.test(trustProxy) ? Number(trustProxy) : trustProxy
);

// CORS: only the portfolio frontend may call the API from a browser.
// ALLOWED_ORIGINS is a comma-separated list, e.g.
//   https://aayushbhattarai78.com.np,https://www.aayushbhattarai78.com.np
// If it is not set, we fall back to these defaults so the live site keeps working.
const DEFAULT_ORIGINS = [
  "https://aayushbhattarai78.com.np",
  "https://www.aayushbhattarai78.com.np",
  "http://localhost:5173",
];
const allowedOrigins = (process.env.ALLOWED_ORIGINS || process.env.ALLOWED_ORIGIN || "")
  .split(",")
  .map((o) => o.trim().replace(/\/$/, ""))
  .filter(Boolean);
const origins = allowedOrigins.length ? allowedOrigins : DEFAULT_ORIGINS;
if (!allowedOrigins.length) {
  console.warn(`ALLOWED_ORIGINS not set; allowing default origins: ${origins.join(", ")}`);
}
// Optional regex for Vercel preview deployments, e.g.
//   ^https://portfolio-frontend-.*-ayzbtrs-projects\.vercel\.app$
const originPattern = process.env.ALLOWED_ORIGIN_PATTERN
  ? new RegExp(process.env.ALLOWED_ORIGIN_PATTERN)
  : null;

app.use(
  cors({
    origin: (origin, callback) => {
      // Non-browser clients (curl, health checks) send no Origin header.
      if (!origin) return callback(null, true);
      const ok = origins.includes(origin) || (originPattern?.test(origin) ?? false);
      // Disallowed origins just get no CORS headers, so the browser blocks them.
      callback(null, ok);
    },
    methods: ["GET", "POST", "PUT", "DELETE"],
  })
);

app.use(express.json({ limit: "1mb" }));

// Rate limiting. Public reads get a generous limit so normal browsing is never
// affected; writes and uploads (admin-only) get tighter ones.
const limiterDefaults = {
  windowMs: 15 * 60 * 1000,
  standardHeaders: "draft-8" as const,
  legacyHeaders: false,
  message: { message: "Too many requests, please try again later." },
};
const readLimiter = rateLimit({
  ...limiterDefaults,
  limit: Number(process.env.RATE_LIMIT_READS) || 600,
  skip: (req) => req.method !== "GET" && req.method !== "HEAD",
});
const writeLimiter = rateLimit({
  ...limiterDefaults,
  limit: Number(process.env.RATE_LIMIT_WRITES) || 100,
  skip: (req) => req.method === "GET" || req.method === "HEAD" || req.method === "OPTIONS",
});
const uploadLimiter = rateLimit({
  ...limiterDefaults,
  limit: Number(process.env.RATE_LIMIT_UPLOADS) || 30,
  skip: (req) => req.method === "OPTIONS",
});
app.use("/api", readLimiter, writeLimiter);

app.use("/api/projects", projectRoutes);
app.use("/api/settings", siteSettingsRoutes);
app.use("/api/uploads", uploadLimiter, uploadRoutes);

app.use("/api/admin", adminRoutes);

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "";

// Connect to MongoDB
mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("✅ Connected to MongoDB Atlas");

    app.listen(PORT, () => {
      console.log(`🚀 Server running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ Error connecting to MongoDB:", err);
  });

// Default route
app.get("/", (req, res) => {
  res.send("Aayush Portfolio Backend Running…");
});
