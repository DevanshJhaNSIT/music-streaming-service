import express from "express";
import { requireAuth } from "../middleware/auth.js";
import User from "../models/User.js";

const router = express.Router();

// Liked songs and recently played, with song ids replaced by full song documents.
router.get("/library", requireAuth, async (req, res) => {
  const user = await User.findById(req.user._id).populate("likedSongs").populate("recentlyPlayed");

  return res.json({
    likedSongs: user.likedSongs,
    recentlyPlayed: user.recentlyPlayed.filter(Boolean) // drop songs that were deleted
  });
});

export default router;
