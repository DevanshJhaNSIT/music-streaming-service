import express from "express";
import { requireAuth } from "../middleware/auth.js";
import Song from "../models/Song.js";
import User from "../models/User.js";
import { escapeRegex, validateIds } from "../utils/validate.js";

const router = express.Router();

// GET /api/songs?search=&genre=&mood=&featured=true
router.get("/", async (req, res) => {
  const { search, genre, mood, featured } = req.query;
  const filter = {};

  if (search) {
    const pattern = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ title: pattern }, { artist: pattern }, { album: pattern }, { genre: pattern }, { mood: pattern }];
  }
  if (genre && genre !== "All") filter.genre = genre;
  if (mood && mood !== "All") filter.mood = mood;
  if (featured === "true") filter.isFeatured = true;

  const songs = await Song.find(filter).sort({ isFeatured: -1, plays: -1 });
  return res.json(songs);
});

router.get("/trending", async (req, res) => {
  const songs = await Song.find().sort({ plays: -1 }).limit(10);
  return res.json(songs);
});

// Count a play and add the song to the front of the user's history (max 20).
router.patch("/:id/play", requireAuth, validateIds("id"), async (req, res) => {
  const song = await Song.findByIdAndUpdate(req.params.id, { $inc: { plays: 1 } }, { new: true });

  if (!song) {
    return res.status(404).json({ message: "Song not found" });
  }

  await User.updateOne(
    { _id: req.user._id },
    { $push: { recentlyPlayed: { $each: [song._id], $position: 0, $slice: 20 } } }
  );

  return res.json(song);
});

// Like if not liked yet, otherwise unlike. Each step is a single atomic update.
router.patch("/:id/like", requireAuth, validateIds("id"), async (req, res) => {
  const songId = req.params.id;

  if (!(await Song.exists({ _id: songId }))) {
    return res.status(404).json({ message: "Song not found" });
  }

  // Only matches if the song is NOT already liked.
  const added = await User.updateOne(
    { _id: req.user._id, likedSongs: { $ne: songId } },
    { $addToSet: { likedSongs: songId } }
  );
  const liked = added.modifiedCount === 1;

  if (!liked) {
    await User.updateOne({ _id: req.user._id }, { $pull: { likedSongs: songId } });
  }

  const user = await User.findById(req.user._id).populate("likedSongs");
  return res.json({ liked, likedSongs: user.likedSongs });
});

export default router;
