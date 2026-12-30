const jwt = require("jsonwebtoken");
const RevokedToken = require("../models/RevokedToken");
const tokenHash = require("../utils/tokenHash");
const User = require("../models/User");

const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ success: false, message: "A valid Bearer token is required" });
  }
  const token = authHeader.slice(7).trim();
  if (!token) return res.status(401).json({ success: false, message: "Token is required" });

  let decoded;
  try {
    if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not configured");
    decoded = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });
  } catch{
    return res.status(401).json({ success: false, message: "Invalid or expired token" });
  }
  if (!decoded.userId) return res.status(401).json({ success: false, message: "Invalid token payload" });

  try {
    // The raw-token clause only supports already-revoked legacy records.
    const revoked = await RevokedToken.findOne({ $or: [{ tokenHash: tokenHash(token) }, { token }] });
    if (revoked) return res.status(401).json({ success: false, message: "Session has been revoked. Please log in again." });
    const user = await User.findById(decoded.userId).select(
        "passwordChangedAt"
      );

      if (!user) {
        return res.status(401).json({
          success: false,
          message: "Invalid or expired token",
        });
      }

      if (
        user.passwordChangedAt &&
        decoded.iat * 1000 < user.passwordChangedAt.getTime()
      ) {
        return res.status(401).json({
          success: false,
          message: "Session expired. Please log in again.",
        });
      }

      req.user = decoded;
      return next();
  } catch (error) {+
    console.error("Token verification database error:", error);
    return res.status(500).json({ success: false, message: "Unable to verify session" });
  }
};

module.exports = authMiddleware;
