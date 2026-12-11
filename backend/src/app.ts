import express from "express";
import dotenv from "dotenv";
import router from "./routes/route.ts";
import userRouter from "./routes/user.ts";
import userListRouter from "./routes/userList.ts";
import { connectDB } from "./database/db.ts";

dotenv.config();

const app = express();
const exactAllowedOrigins = new Set([
  "http://localhost:5173",
  ...(process.env.FRONTEND_URLS || "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/$/, ""))
    .filter(Boolean),
]);
const wildcardAllowedOrigins = [...exactAllowedOrigins].filter((origin) =>
  origin.includes("*"),
);

function isAllowedOrigin(origin: string): boolean {
  if (exactAllowedOrigins.has(origin)) return true;

  return wildcardAllowedOrigins.some((pattern) => {
    const escapedPattern = pattern
      .replace(/[.+?^${}()|[\]\\]/g, "\\$&")
      .replace(/\*/g, ".*");
    return new RegExp(`^${escapedPattern}$`).test(origin);
  });
}

app.use((req, res, next) => {
  const origin = req.get("origin");
  if (origin && isAllowedOrigin(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type");
  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, DELETE, OPTIONS",
  );

  if (req.method === "OPTIONS") {
    res.sendStatus(204);
    return;
  }

  next();
});

app.use(express.json());
app.use((_req, res, next) => {
  connectDB()
    .then(() => next())
    .catch((error: unknown) => {
      console.error("Database connection failed", error);
      res.status(503).json({ message: "Database unavailable" });
    });
});

app.use("/api", router);
app.use("/api/user", userRouter);
app.use("/api/userList", userListRouter);

app.get("/", (_req, res) => {
  res.json({
    message: "Backend is running",
    endpoint: "/api/greet?name=YourName&surname=YourSurname",
  });
});

export default app;
