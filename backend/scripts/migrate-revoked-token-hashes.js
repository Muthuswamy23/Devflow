require("dotenv").config();
const mongoose = require("mongoose");
const RevokedToken = require("../src/models/RevokedToken");
const tokenHash = require("../src/utils/tokenHash");

(async () => {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");
  await mongoose.connect(process.env.DATABASE_URL);
  const cursor = RevokedToken.find({ token: { $exists: true, $ne: null } }).select("+token").lean().cursor();
  let migrated = 0;
  for await (const record of cursor) {
    const digest = tokenHash(record.token);
    await RevokedToken.updateOne(
      { _id: record._id },
      { $set: { tokenHash: digest }, $unset: { token: 1 } }
    );
    migrated += 1;
  }
  console.log(`Migrated ${migrated} legacy revoked-token record(s) to SHA-256 hashes.`);
  await mongoose.disconnect();
})().catch(async (error) => {
  console.error("Revoked-token migration failed:", error);
  await mongoose.disconnect().catch(() => {});
  process.exitCode = 1;
});
