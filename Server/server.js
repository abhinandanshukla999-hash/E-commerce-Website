require("dotenv").config();
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const { connectDb } = require("./Config/db");
const { router } = require("./Routes/router");

const app = express();
const PORT = parseInt(process.env.PORT, 10) || 8000;

app.set("trust proxy", 1);

const allowedOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((o) => o.trim().replace(/\/+$/, ""))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked origin: ${origin}`));
    },
    credentials: true,
  })
);

app.use(express.urlencoded({ extended: true, limit: "5mb" }));
app.use(express.json({ limit: "5mb" }));
app.use(cookieParser());

// Health check endpoints
app.get("/health", (req, res) => {
  res.status(200).json({ success: true, status: "ok" });
});

app.get("/user", (req, res) => {
  res.json({
    message: "Server is running on the backend",
  });
});

app.use("/", router);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Global error handler
app.use((err, req, res, _next) => {
  console.error("Server error:", err.message);
  const status = err.message?.startsWith("CORS blocked") ? 403 : err.status || 500;
  res.status(status).json({
    success: false,
    message:
      process.env.NODE_ENV === "production" && status === 500
        ? "Internal server error"
        : err.message || "Internal server error",
  });
});

const startServer = async () => {
  try {
    await connectDb();
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();
