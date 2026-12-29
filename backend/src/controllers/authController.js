const User = require("../models/User");
const RevokedToken = require("../models/RevokedToken");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const tokenHash = require("../utils/tokenHash");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MIN_PASSWORD_BYTES = 8;
const MAX_PASSWORD_BYTES = 72; // bcrypt truncates inputs beyond 72 bytes.

const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {};
    if (typeof name !== "string" || typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ success: false, message: "Name, email and password are required" });
    }
    const cleanName = name.trim().replace(/\s+/g, " ");
    const cleanEmail = email.trim().toLowerCase();
    const passwordBytes = Buffer.byteLength(password, "utf8");
    if (cleanName.length < 2 || cleanName.length > 50) return res.status(400).json({ success: false, message: "Name must contain between 2 and 50 characters" });
    if (!EMAIL_REGEX.test(cleanEmail)) return res.status(400).json({ success: false, message: "Please provide a valid email address" });
    if (!password.trim() || passwordBytes < MIN_PASSWORD_BYTES || passwordBytes > MAX_PASSWORD_BYTES) {
      return res.status(400).json({ success: false, message: "Password must contain at least 8 and at most 72 bytes" });
    }
    const existing = await User.findOne({ email: cleanEmail });
    if (existing) return res.status(409).json({ success: false, message: "Email is already registered" });

    const saved = await User.create({ name: cleanName, email: cleanEmail, password: await bcrypt.hash(password, 12) });
    return res.status(201).json({ success: true, message: "Registered successfully", data: { id: saved.id, name: saved.name, email: saved.email } });
  } catch (error) {
    return next(error);
  }
};

const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password.trim()) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(normalizedEmail)) return res.status(400).json({ success: false, message: "Please provide a valid email address" });

    const user = await User.findOne({ email: normalizedEmail }).select("+password");
    // Same status and message for unknown email and incorrect password.
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }
    if (!process.env.JWT_SECRET) return res.status(500).json({ success: false, message: "Authentication service is unavailable" });
    const token = jwt.sign(
      { userId: user.id },
      process.env.JWT_SECRET,
      {
        algorithm: "HS256",
        expiresIn: "1d",
      }
    );
    return res.status(200).json({ success: true, message: "Login successful", token });
  } catch (error) {
    return next(error);
  }
};

const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    return res.status(200).json({ success: true, message: "Profile accessed successfully", id: user.id, name: user.name, email: user.email });
  } catch (error) {
    return next(error);
  }
};

const logoutUser = async (req, res, next) => {
  try {
    const token = req.headers.authorization.slice(7).trim();
    await RevokedToken.findOneAndUpdate(
      { tokenHash: tokenHash(token) },
      {
        $set: {
          tokenHash: tokenHash(token),
          expiresAt: new Date(req.user.exp * 1000),
        },
        $unset: { token: 1 },
      },
      {
        upsert: true,
        returnDocument: "after",
        setDefaultsOnInsert: true,
      }
    );
    return res.status(200).json({ success: true, message: "Logout successful" });
  } catch (error) {
    return next(error);
  }
};

module.exports = { registerUser, loginUser, getProfile, logoutUser };
