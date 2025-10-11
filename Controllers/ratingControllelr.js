import Rating from "../models/Rating.js"; // Make sure this exists

// POST /api/ratings
export const createReview = async (req, res) => {
  try {
    const { userId, productId, rating, comment } = req.body;

    if (!userId || !productId || !rating) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const newReview = new Rating({
      userId,
      productId,
      rating,
      comment,
      createdAt: new Date(),
    });

    await newReview.save();
    res.status(201).json({ message: "Review submitted successfully", review: newReview });
  } catch (err) {
    console.error("❌ Review error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// GET /api/ratings
export const getReviews = async (req, res) => {
  try {
    const reviews = await Rating.find().populate("userId", "name");
    res.json({ reviews });
  } catch (err) {
    console.error("❌ Fetch reviews error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
