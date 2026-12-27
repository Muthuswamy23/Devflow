const mongoose = require("mongoose");

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 50 },
  email: { type: String, required: true, trim: true, lowercase: true, match: emailRegex, unique: true },
  password: { type: String, required: true, select: false },
}, { timestamps: true });

module.exports = mongoose.models.User || mongoose.model("User", userSchema);
