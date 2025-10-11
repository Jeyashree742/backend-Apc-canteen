import express from "express";
import Order from "../models/Order.js";

const router = express.Router();

// ----------------------------
// POST /api/orders – place a new order
// ----------------------------
router.post("/", async (req, res) => {
  try {
    const {
      userId,
      name,
      department,
      email,
      items,
      total,
      paymentMethod,
      address,
      orderType, // ✅ Added orderType
    } = req.body;

    // Validate required fields
    if (!userId || !name || !department || !email || !items || items.length === 0 || !total) {
      return res.status(400).json({ message: "Missing required order fields" });
    }

    // Create order with defaults for optional fields
    const newOrder = new Order({
      userId,
      name,
      department,
      email,
      items,
      total,
      paymentMethod: paymentMethod || "Cash on Delivery",
      address: address || "Not Provided",
      orderType: orderType || "Not Specified", // ✅ Save orderType safely
    });

    const savedOrder = await newOrder.save();
    res.status(201).json(savedOrder);
  } catch (err) {
    console.error("❌ Order error:", err);
    res.status(500).json({ message: "Server error while saving order", error: err.message });
  }
});

// ----------------------------
// GET /api/orders?userId=xxx – fetch all orders for a user
// ----------------------------
router.get("/", async (req, res) => {
  try {
    const userId = req.query.userId;

    if (!userId) return res.status(400).json({ message: "userId is required" });

    // Fetch all orders for this user, sorted by latest first
    const orders = await Order.find({ userId }).sort({ createdAt: -1 });

    res.status(200).json(orders); // always returns an array
  } catch (err) {
    console.error("❌ Fetch user orders error:", err);
    res.status(500).json({ message: "Server error while fetching orders" });
  }
});

export default router;
