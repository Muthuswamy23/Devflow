const crypto = require("crypto");

module.exports = function tokenHash(token) {
  return crypto.createHash("sha256").update(token, "utf8").digest("hex");
};
