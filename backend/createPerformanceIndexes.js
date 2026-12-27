require("dotenv").config();

const mongoose = require("mongoose");

const Workspace = require("./src/models/workspace");
const Project = require("./src/models/Project");
const Comment = require("./src/models/comment");
const Note = require("./src/models/Notes");
const Notification = require("./src/models/Notification");
const File = require("./src/models/file");

const createPerformanceIndexes = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    await Workspace.createIndexes();
    await Project.createIndexes();
    await Note.createIndexes();
    await Comment.createIndexes();
    await Notification.createIndexes();
    await File.createIndexes();

    console.log("Performance indexes created successfully.");
  } catch (error) {
    console.error("Index creation failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

createPerformanceIndexes();