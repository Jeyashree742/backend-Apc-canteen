import express from "express";
const router = express.Router();

// Temporary in-memory storage
let userFavorites = [];

router.post("/toggle", (req, res) => {
  const { itemId } = req.body;

  if (userFavorites.includes(itemId)) {
    userFavorites = userFavorites.filter((id) => id !== itemId);
    return res.json({ isFavorite: false });
  } else {
    userFavorites.push(itemId);
    return res.json({ isFavorite: true });
  }
});

export default router;
