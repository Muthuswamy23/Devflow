
require("dotenv").config();
const mongoose = require("mongoose");

const collections = [
  "users",
  "workspaces",
  "projects",
  "tasks",
  "comments",
  "notes",
  "notifications",
  "files",
  "revokedtokens",
];

async function checkIndexes() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("\n========== DATABASE INDEX AUDIT ==========");

    for (const name of collections) {
      try {
        const indexes = await mongoose.connection.db
          .collection(name)
          .indexes();

        console.log(`\n--- ${name} ---`);

        for (const index of indexes) {
          console.log({
            name: index.name,
            key: index.key,
            unique: index.unique || false,
            expireAfterSeconds: index.expireAfterSeconds ?? null,
          });
        }
      } catch (error) {
        console.log(`\n--- ${name} ---`);
        console.log("Collection unavailable:", error.message);
      }
    }
  } catch (error) {
    console.error("Index audit failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

checkIndexes();

