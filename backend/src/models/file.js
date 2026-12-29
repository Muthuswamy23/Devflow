
const mongoose = require("mongoose");

const fileSchema = new mongoose.Schema(
  {
    filename: {
      type: String,
      required: true,
    },
    originalName: {
      type: String,
      required: true,
    },
    // Retained for files stored on the old local filesystem.
    path: {
      type: String,
      default: null,
    },
    storageProvider: {
      type: String,
      enum: ["local", "cloudinary"],
      default: "local",
      required: true,
    },
    publicId: {
      type: String,
      default: null,
    },
    resourceType: {
      type: String,
      default: "raw",
    },
    size: {
      type: Number,
      required: true,
    },
    mimeType: {
      type: String,
      required: true,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },
    task: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
    },
  },
  { timestamps: true }
);

fileSchema.index({ project: 1, createdAt: -1 });

module.exports = mongoose.model("File", fileSchema);
