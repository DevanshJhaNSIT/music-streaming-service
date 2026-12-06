import express from "express";
import { requireAuth } from "../middleware/auth.js";
import Playlist from "../models/Playlist.js";
import Song from "../models/Song.js";
import { validateIds } from "../utils/validate.js";

const router = express.Router();

router.use(requireAuth);

// Your playlists plus everyone's public ones.
router.get("/", async (req, res) => {
  const playlists = await Playlist.find({ $or: [{ owner: req.user._id }, { isPublic: true }] })
    .populate("owner", "name")
    .populate("songs")
    .sort({ updatedAt: -1 });

  return res.json(playlists);
});

router.post("/", async (req, res) => {
  const { name, description, isPublic } = req.body;

  if (!name) {
    return res.status(400).json({ message: "Playlist name is required" });
  }

  const playlist = await Playlist.create({ name, description, isPublic, owner: req.user._id });
  return res.status(201).json(playlist);
});

// Add the song if it is not in the playlist, otherwise remove it.
router.patch("/:id/songs/:songId", validateIds("id", "songId"), async (req, res) => {
  const { id, songId } = req.params;
  const ownPlaylist = { _id: id, owner: req.user._id };

  if (!(await Playlist.exists(ownPlaylist))) {
    return res.status(404).json({ message: "Playlist not found" });
  }
  if (!(await Song.exists({ _id: songId }))) {
    return res.status(404).json({ message: "Song not found" });
  }

  const added = await Playlist.updateOne(
    { ...ownPlaylist, songs: { $ne: songId } },
    { $addToSet: { songs: songId } }
  );

  if (added.modifiedCount === 0) {
    await Playlist.updateOne(ownPlaylist, { $pull: { songs: songId } });
  }

  const playlist = await Playlist.findById(id).populate("songs");
  return res.json(playlist);
});

router.delete("/:id", validateIds("id"), async (req, res) => {
  const playlist = await Playlist.findOneAndDelete({ _id: req.params.id, owner: req.user._id });

  if (!playlist) {
    return res.status(404).json({ message: "Playlist not found" });
  }

  return res.status(204).send();
});

export default router;
