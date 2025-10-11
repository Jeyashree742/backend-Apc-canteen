// backend/routes/ratingRoutes.js
import express from "express";
import mongoose from "mongoose";

const router = express.Router();

// Rating schema
const ratingSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  userName: { type: String, required: true },
  rating: { type: Number, required: true },
  comment: { type: String },
  createdAt: { type: Date, default: Date.now },
});

const Rating = mongoose.models.Rating || mongoose.model("Rating", ratingSchema);

// POST a new rating
router.post("/", async (req, res) => {
  try {
    const { userId, userName, rating, comment } = req.body;

    if (!userId || !userName || !rating) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const newRating = new Rating({ userId, userName, rating, comment });
    await newRating.save();

    res.status(201).json({ message: "Review submitted", review: newRating });
  } catch (err) {
    console.error("❌ Review error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET all ratings (for admin dashboard)
router.get("/", async (req, res) => {
  try {
    const ratings = await Rating.find().sort({ createdAt: -1 });
    res.status(200).json(ratings);
  } catch (err) {
    console.error("❌ Fetch ratings error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
