import bcrypt from "bcryptjs";
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 }, // stored as a bcrypt hash
    avatarUrl: {
      type: String,
      default: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=300&q=80"
    },
    // References to songs (song _ids).
    likedSongs: [{ type: mongoose.Schema.Types.ObjectId, ref: "Song" }],
    // Newest first, capped at 20 entries by the play route.
    recentlyPlayed: [{ type: mongoose.Schema.Types.ObjectId, ref: "Song" }]
  },
  { timestamps: true }
);

userSchema.pre("save", async function hashPassword(next) {
  if (!this.isModified("password")) {
    return next();
  }

  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = function comparePassword(password) {
  return bcrypt.compare(password, this.password);
};

const User = mongoose.model("User", userSchema);

export default User;
