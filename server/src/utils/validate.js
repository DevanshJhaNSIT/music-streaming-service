import mongoose from "mongoose";

// Rejects malformed ObjectIds in route params with a 400 instead of a 500.
export function validateIds(...paramNames) {
  return (req, res, next) => {
    for (const name of paramNames) {
      if (!mongoose.isValidObjectId(req.params[name])) {
        return res.status(400).json({ message: `Invalid ${name}` });
      }
    }
    next();
  };
}

// Makes user input safe to use inside a RegExp.
export function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
