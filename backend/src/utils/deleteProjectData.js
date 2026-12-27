
const fs = require("fs/promises");
const path = require("path");
const Task = require("../models/Task");
const Comment = require("../models/comment");
const Note = require("../models/Notes");
const File = require("../models/file");
const Notification = require("../models/Notification");

const deleteProjectData = async (projectIds) => {
  const ids = Array.isArray(projectIds) ? projectIds : [projectIds];

  if (!ids.length) return;

  const tasks = await Task.find({
    project: { $in: ids }
  }).select("_id");

  const taskIds = tasks.map((task) => task._id);

  const comments = await Comment.find({
    task: { $in: taskIds }
  }).select("_id");

  const notes = await Note.find({
    project: { $in: ids }
  }).select("_id");

  const files = await File.find({
    project: { $in: ids }
  });

  const relatedIds = [
    ...ids,
    ...taskIds,
    ...comments.map((item) => item._id),
    ...notes.map((item) => item._id),
    ...files.map((item) => item._id)
  ];

  await Promise.all([
    Comment.deleteMany({ task: { $in: taskIds } }),
    Note.deleteMany({ project: { $in: ids } }),
    File.deleteMany({ project: { $in: ids } }),
    Task.deleteMany({ project: { $in: ids } }),
    Notification.deleteMany({ relatedEntity: { $in: relatedIds } })
  ]);

  const uploadRoot = path.resolve(
    process.cwd(),
    process.env.UPLOAD_DIR || "uploads"
  );

  await Promise.all(files.map(async (file) => {
    if (!file.path) return;

    const filePath = path.resolve(file.path);

    if (filePath.startsWith(uploadRoot + path.sep)) {
      try {
        await fs.unlink(filePath);
      } catch (error) {
        if (error.code !== "ENOENT") throw error;
      }
    }
  }));
};

module.exports = deleteProjectData;
