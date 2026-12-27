const mongoose = require("mongoose");

const revokedTokenSchema = new mongoose.Schema({
  // New revocations store only a SHA-256 digest, never the bearer token.
  tokenHash: { type: String, unique: true, sparse: true, index: true },
  // Legacy field is retained temporarily so tokens revoked before this update
  // remain blocked until their original expiry. New code never writes this field.
  token: { type: String, select: false },
  expiresAt: { type: Date, required: true },
});

revokedTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
module.exports = mongoose.models.RevokedToken || mongoose.model("RevokedToken", revokedTokenSchema);
