import express from "express";
import Song from "../models/Song.js";

const router = express.Router();

// Albums are not a collection: they are built by grouping songs by album name.
router.get("/", async (req, res) => {
  const albums = await Song.aggregate([
    {
      $group: {
        _id: "$album",
        artist: { $first: "$artist" },
        coverUrl: { $first: "$coverUrl" },
        genre: { $first: "$genre" },
        songCount: { $sum: 1 }
      }
    },
    { $project: { _id: 0, title: "$_id", artist: 1, coverUrl: 1, genre: 1, songCount: 1 } },
    { $sort: { title: 1 } }
  ]);

  return res.json(albums);
});

// GET /api/albums/:title -> all songs on that album
router.get("/:title", async (req, res) => {
  const songs = await Song.find({ album: req.params.title });

  if (!songs.length) {
    return res.status(404).json({ message: "Album not found" });
  }

  return res.json({ title: req.params.title, artist: songs[0].artist, songs });
});

export default router;
