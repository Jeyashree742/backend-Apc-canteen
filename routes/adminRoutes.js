// routes/adminRoutes.js
import express from "express";
import Order from "../models/Order.js";
import Ratings from "../models/Ratings.js"; // updated

const router = express.Router();

/* -------------------- ORDERS -------------------- */

// GET all orders (latest first)
router.get("/orders", async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, orders });
  } catch (err) {
    console.error("❌ Fetch orders error:", err);
    res.status(500).json({ success: false, message: "Failed to fetch orders" });
  }
});

// Update order status
router.put("/orders/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    if (!status) return res.status(400).json({ success: false, message: "Status is required" });

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: "Order not found" });

    order.status = status;
    await order.save();

    // Emit real-time event via Socket.IO
    if (req.io) req.io.emit("orderUpdated", { orderId: order._id, status });

    res.status(200).json({ success: true, message: "Order status updated", order });
  } catch (err) {
    console.error("❌ Update order status error:", err);
    res.status(500).json({ success: false, message: "Failed to update order status" });
  }
});

/* -------------------- RATINGS -------------------- */

// GET all ratings (latest first)
router.get("/ratings", async (req, res) => {
  try {
    const ratings = await Ratings.find()
      .populate("userId", "name email")       // populate user info
      .populate("productId", "name price")   // populate product info
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, ratings });
  } catch (err) {
    console.error("❌ Fetch ratings error:", err);
    res.status(500).json({ success: false, message: "Failed to fetch ratings" });
  }
});

// Update rating approval status
router.put("/ratings/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    if (typeof status !== "boolean") {
      return res.status(400).json({ success: false, message: "Status must be boolean" });
    }

    const rating = await Ratings.findById(req.params.id);
    if (!rating) return res.status(404).json({ success: false, message: "Rating not found" });

    rating.isApproved = status;
    await rating.save();

    // Emit real-time event via Socket.IO
    if (req.io) req.io.emit("ratingUpdated", { ratingId: rating._id, status });

    res.status(200).json({ success: true, message: "Rating status updated", rating });
  } catch (err) {
    console.error("❌ Update rating status error:", err);
    res.status(500).json({ success: false, message: "Failed to update rating status" });
  }
});

export default router;
