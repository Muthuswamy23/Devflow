const Task = require("../models/Task");
const fs = require("fs/promises");
const path = require("path");
const getAccessibleProject = require("../utils/projectAccess");
const Workspace = require("../models/workspace");
const Project = require("../models/Project");
const Comment = require("../models/comment");
const File = require("../models/file");
const Notification = require("../models/Notification");
const { parseTaskSearch, buildTaskSearchFilter } = require("../utils/taskSearch");

const createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, project: projectId } = req.body || {};
    if (typeof title !== "string" || title.trim().length < 3 || title.trim().length > 50) {
      return res.status(400).json({ success: false, message: "Task title must be between 3 and 50 characters" });
    }
    if (description !== undefined && typeof description !== "string") {
      return res.status(400).json({ success: false, message: "Task description must be a string" });
    }
    if (status !== undefined && !["todo", "in-progress", "completed"].includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid task status" });
    }
    if (priority !== undefined && !["low", "medium", "high"].includes(priority)) {
      return res.status(400).json({ success: false, message: "Invalid task priority" });
    }

    const access = await getAccessibleProject(projectId, req.user.userId);
    if (access.error) return res.status(access.status).json({ success: false, message: access.error });
    if (!access.canWrite) return res.status(403).json({ success: false, message: "Viewer role cannot create tasks" });

    const task = await Task.create({
      title: title.trim(),
      description,
      status: status || "todo",
      priority: priority || "medium",
      project: projectId,
    });

    return res.status(201).json({ success: true, message: "Task created successfully", data: task });
  } catch (error) {
    return next(error);
  }
};

const getProjectTask = async (req, res, next) => {
  try {
    const access = await getAccessibleProject(req.params.projectId, req.user.userId);
    if (access.error) return res.status(access.status).json({ success: false, message: access.error });

    const tasks = await Task.find({ project: access.project?._id || req.params.projectId }).sort({ createdAt: -1 }).limit(100);
    return res.status(200).json({ success: true, data: tasks });
  } catch (error) {
    return next(error);
  }
};

const getTasks = async (req, res, next) => {
  try {
    const options = parseTaskSearch(req.query);
    const membershipFilter = {
      $or: [
        { owner: req.user.userId },
        { "members.user": req.user.userId },
      ],
    };
    const workspaceFilter = options.workspace
      ? { $and: [{ _id: options.workspace }, membershipFilter] }
      : membershipFilter;

    const workspaces = await Workspace.find(workspaceFilter)
  .select("_id owner")
  .lean();

if (options.workspace && workspaces.length === 0) {
  return res.status(403).json({
    success: false,
    message: "Access denied",
  });
}

const workspaceIds = workspaces.map((item) => item._id);

const userId = req.user.userId.toString();

const ownedWorkspaceIds = workspaces
  .filter((workspace) => workspace.owner.toString() === userId)
  .map((workspace) => workspace._id);

const projects = await Project.find({
  workspace: { $in: workspaceIds },
  $or: [
    { workspace: { $in: ownedWorkspaceIds } },
    { owner: req.user.userId },
    { "members.user": req.user.userId },
  ],
})
  .select("_id")
  .lean();

const projectIds = projects.map((item) => item._id);
    const filter = buildTaskSearchFilter({
      projectIds,
      status: options.status,
      priority: options.priority,
      search: options.search,
    });

    const [tasks, total] = await Promise.all([
      Task.find(filter).sort({ createdAt: -1 }).skip(options.skip).limit(options.limit).maxTimeMS(2000),
      Task.countDocuments(filter).maxTimeMS(2000),
    ]);

    return res.status(200).json({
      success: true,
      count: tasks.length,
      total,
      page: Math.floor(options.skip / options.limit) + 1,
      limit: options.limit,
      data: tasks,
    });
  } catch (error) {
    return next(error);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });

    const access = await getAccessibleProject(task.project, req.user.userId);
    if (access.error) return res.status(access.status).json({ success: false, message: access.error });
    if (!access.canWrite) return res.status(403).json({ success: false, message: "Viewer role cannot update tasks" });

    const allowedFields = ["title", "description", "status", "priority"];
    const unknownFields = Object.keys(req.body || {}).filter((field) => !allowedFields.includes(field));
    if (unknownFields.length) return res.status(400).json({ success: false, message: `Unsupported task fields: ${unknownFields.join(", ")}` });

    if (req.body.title !== undefined && (typeof req.body.title !== "string" || req.body.title.trim().length < 3 || req.body.title.trim().length > 50)) {
      return res.status(400).json({ success: false, message: "Task title must be between 3 and 50 characters" });
    }
    if (req.body.description !== undefined && typeof req.body.description !== "string") {
      return res.status(400).json({ success: false, message: "Task description must be a string" });
    }
    if (req.body.status !== undefined && !["todo", "in-progress", "completed"].includes(req.body.status)) {
      return res.status(400).json({ success: false, message: "Invalid task status" });
    }
    if (req.body.priority !== undefined && !["low", "medium", "high"].includes(req.body.priority)) {
      return res.status(400).json({ success: false, message: "Invalid task priority" });
    }

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) task[field] = field === "title" ? req.body[field].trim() : req.body[field];
    }
    await task.save();
    return res.status(200).json({ success: true, message: "Task updated successfully", data: task });
  } catch (error) {
    return next(error);
  }
};

const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });

    const access = await getAccessibleProject(task.project, req.user.userId);
    if (access.error) return res.status(access.status).json({ success: false, message: access.error });
    if (!access.isWorkspaceOwner &&
        !access.isProjectOwner &&
        access.role !== "MANAGER") {
      return res.status(403).json({
        success: false,
        message: "Insufficient permissions to delete tasks",
      });
    }
    const comments = await Comment.find({ task: task._id }).select("_id");
    const files = await File.find({ task: task._id });
    const relatedIds = [task._id, ...comments.map((item) => item._id), ...files.map((item) => item._id)];

    await Promise.all([
      Comment.deleteMany({ task: task._id }),
      File.deleteMany({ task: task._id }),
      Notification.deleteMany({ relatedEntity: { $in: relatedIds } }),
    ]);

    const uploadRoot = path.resolve(process.cwd(), process.env.UPLOAD_DIR || "uploads");
    await Promise.all(files.map(async (file) => {
      if (!file.path) return;
      const filePath = path.resolve(file.path);
      if (filePath.startsWith(uploadRoot + path.sep)) {
        await fs.unlink(filePath).catch((error) => {
          if (error.code !== "ENOENT") throw error;
        });
      }
    }));

    await task.deleteOne();
    return res.status(200).json({ success: true, message: "Task and its comments/files deleted successfully" });
  } catch (error) {
    return next(error);
  }
};

module.exports = { createTask, getProjectTask, getTasks, updateTask, deleteTask };
