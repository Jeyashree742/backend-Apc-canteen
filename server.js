// server.js
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";   // ✅ for serving frontend build
import { fileURLToPath } from "url";
import { createServer } from "http";
import { Server } from "socket.io";

import orderRoutes from "./routes/orderRoutes.js";
import authRoutes from "./routes/auth.js";
import adminRoutes from "./routes/adminRoutes.js"; // Admin routes (orders, users, reviews)
import ratingRoutes from "./routes/ratingRoutes.js"; // Ratings API

// ✅ Load environment variables
dotenv.config();

const app = express();
const httpServer = createServer(app);

// ✅ Socket.IO setup (for live updates)
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  },
});

io.on("connection", (socket) => {
  console.log("✅ Client connected:", socket.id);
});

// ✅ Middleware
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());

// ✅ Make io accessible in routes
app.use((req, res, next) => {
  req.io = io;
  next();
});

// ✅ MongoDB connection with retry logic
const connectWithRetry = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("✅ MongoDB connected successfully");
  } catch (err) {
    console.error("❌ MongoDB connection error:", err);
    console.log("⏳ Retrying MongoDB connection in 5 seconds...");
    setTimeout(connectWithRetry, 5000); // Retry after 5 seconds
  }
};
connectWithRetry();

// ✅ Routes
app.use("/api/auth", authRoutes); // Signup/Login
app.use("/api/orders", orderRoutes); // User orders
app.use("/api/admin", adminRoutes); // Admin dashboard routes (orders, users, reviews)
app.use("/api/ratings", ratingRoutes); // Ratings route for user reviews

// ✅ Test API route
app.get("/api", (req, res) => {
  res.send("✅ Backend API is running");
});

// ------------------------------
// ✅ Serve frontend (React build)
// ------------------------------
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

if (process.env.NODE_ENV === "production") {
  const frontendPath = path.join(__dirname, "../frontend/dist"); // adjust if your frontend folder is different
  app.use(express.static(frontendPath));

  // Send index.html for all non-API routes
  app.get("*", (req, res) => {
    res.sendFile(path.resolve(frontendPath, "index.html"));
  });
}

// ✅ Start server
const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () =>
  console.log(`✅ Backend running on port ${PORT}`)
);
