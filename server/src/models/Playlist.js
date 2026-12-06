import mongoose from "mongoose";

const playlistSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    songs: [{ type: mongoose.Schema.Types.ObjectId, ref: "Song" }],
    isPublic: { type: Boolean, default: false }
  },
  { timestamps: true }
);

playlistSchema.index({ owner: 1 });

const Playlist = mongoose.model("Playlist", playlistSchema);

export default Playlist;
