import mongoose from "mongoose";

// One document per song. Artist and album are plain text fields (embedded),
// because the app only ever needs their names alongside the song.
const songSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    artist: { type: String, required: true, trim: true },
    album: { type: String, required: true, trim: true },
    genre: { type: String, required: true },
    mood: { type: String, default: "Focus" },
    duration: { type: Number, required: true }, // seconds
    audioUrl: { type: String, required: true },
    coverUrl: { type: String, required: true },
    plays: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false }
  },
  { timestamps: true }
);

// Indexes that match the queries the API runs.
songSchema.index({ genre: 1 });
songSchema.index({ plays: -1 });

const Song = mongoose.model("Song", songSchema);

export default Song;
