import dotenv from "dotenv";
import { connectDB, disconnectDB } from "./config/db.js";
import Playlist from "./models/Playlist.js";
import Song from "./models/Song.js";
import User from "./models/User.js";

dotenv.config();

const audio = (n) => `https://www.soundhelix.com/examples/mp3/SoundHelix-Song-${n}.mp3`;

const cityLights = "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=700&q=80";
const blueWindows = "https://images.unsplash.com/photo-1494232410401-ad00d5433cfa?auto=format&fit=crop&w=700&q=80";
const kinetic = "https://images.unsplash.com/photo-1571330735066-03aaa9429d89?auto=format&fit=crop&w=700&q=80";

// Each object becomes one document in the "songs" collection.
const songs = [
  { title: "Neon Pulse", artist: "Nova Vale", album: "City Lights", genre: "Synth Pop", mood: "Drive", duration: 214, coverUrl: cityLights, audioUrl: audio(1), isFeatured: true },
  { title: "Midnight Signal", artist: "Nova Vale", album: "City Lights", genre: "Synth Pop", mood: "Night", duration: 198, coverUrl: cityLights, audioUrl: audio(2), isFeatured: true },
  { title: "Glass Avenue", artist: "Nova Vale", album: "City Lights", genre: "Indie", mood: "Focus", duration: 231, coverUrl: cityLights, audioUrl: audio(3) },
  { title: "Harbor Road", artist: "Milo Harbor", album: "Blue Windows", genre: "Acoustic", mood: "Chill", duration: 205, coverUrl: blueWindows, audioUrl: audio(4), isFeatured: true },
  { title: "Slow Coffee", artist: "Milo Harbor", album: "Blue Windows", genre: "Soul", mood: "Morning", duration: 187, coverUrl: blueWindows, audioUrl: audio(5) },
  { title: "Paper Boats", artist: "Milo Harbor", album: "Blue Windows", genre: "Acoustic", mood: "Chill", duration: 223, coverUrl: blueWindows, audioUrl: audio(6) },
  { title: "Zero Gravity", artist: "Pulse Theory", album: "Kinetic", genre: "Electronic", mood: "Workout", duration: 246, coverUrl: kinetic, audioUrl: audio(7), isFeatured: true },
  { title: "Afterimage", artist: "Pulse Theory", album: "Kinetic", genre: "Dance", mood: "Party", duration: 219, coverUrl: kinetic, audioUrl: audio(8) },
  { title: "Voltage Bloom", artist: "Pulse Theory", album: "Kinetic", genre: "Electronic", mood: "Drive", duration: 234, coverUrl: kinetic, audioUrl: audio(9) }
];

export async function seedDemoData() {
  // Start from empty collections. This deletes existing data!
  await Promise.all([Song.deleteMany({}), Playlist.deleteMany({}), User.deleteMany({})]);

  const createdSongs = await Song.insertMany(
    songs.map((song) => ({ ...song, plays: Math.floor(Math.random() * 900000) + 20000 }))
  );
  const ids = createdSongs.map((song) => song._id);

  // User.create (not insertMany) so the password-hashing hook runs.
  const demoUser = await User.create({
    name: "Demo Listener",
    email: "demo@streamify.dev",
    password: "password123",
    likedSongs: ids.slice(0, 4),
    recentlyPlayed: ids.slice(2, 6)
  });

  await Playlist.create({
    name: "Fresh Flow",
    description: "New favorites for coding, commuting, and late-night listening.",
    owner: demoUser._id,
    songs: ids.slice(0, 6),
    isPublic: true
  });

  console.log(`Database seeded: ${createdSongs.length} songs, 1 user, 1 playlist`);
}

async function seed() {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is missing. Add it to server/.env.");
  }

  if (process.env.MONGODB_URI === "memory") {
    console.log("MONGODB_URI=memory seeds itself on every `npm run dev`; `npm run seed` is only for a real database.");
    return;
  }

  await connectDB();
  await seedDemoData();
  await disconnectDB();
}

if (process.argv[1]?.endsWith("seed.js")) {
  seed().catch(async (error) => {
    console.error(error);
    await disconnectDB();
    process.exit(1);
  });
}
