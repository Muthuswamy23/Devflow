
const mongoose = require("mongoose");
const Comment = require("../models/comment");
const Project = require("../models/Project");
const Task = require("../models/Task");
const Workspace = require("../models/workspace");
const { createNotification } = require("../services/notificationServices");

async function getTaskAccess(taskId, userId) {
  if (!mongoose.isValidObjectId(taskId)) {
    return { error: "Task not found", status: 404 };
  }

  const task = await Task.findById(taskId);

  if (!task) {
    return { error: "Task not found", status: 404 };
  }

  const project = await Project.findById(task.project);

  if (!project) {
    return { error: "Project not found", status: 404 };
  }

  const workspace = await Workspace.findById(project.workspace);

  const isProjectOwner = project.owner?.toString() === userId;

  const isWorkspaceMember = workspace?.members?.some(
    (member) => member.user?.toString() === userId
  );

  const isWorkspaceOwner =
    workspace?.owner?.toString() === userId;

  if (
    !isProjectOwner &&
    !isWorkspaceMember &&
    !isWorkspaceOwner
  ) {
    return {
      error: "Access denied",
      status: 403,
    };
  }

  return { task, project, workspace };
}

// ADD COMMENT
const addComment = async (req, res, next) => {
  try {
    const { content, taskId } = req.body;

    if (
      typeof content !== "string" ||
      content.trim().length < 3 ||
      content.trim().length > 500
    ) {
      return res.status(400).json({
        success: false,
        message: "Comment must be between 3 and 500 characters",
      });
    }

    const access = await getTaskAccess(
      taskId,
      req.user.userId
    );

    if (access.error) {
      return res.status(access.status).json({
        success: false,
        message: access.error,
      });
    }

    const savedComment = await Comment.create({
      content: content.trim(),
      user: req.user.userId,
      task: access.task._id,
    });

    await savedComment.populate("user", "name email");

    // Notify workspace owner.
    const notificationUser = access.workspace?.owner;

    if (
      notificationUser &&
      notificationUser.toString() !== req.user.userId
    ) {
      try {
        await createNotification({
          message: "New comment added to a task",
          type: "comment",
          user: notificationUser,
          relatedEntity: savedComment._id,
        });
      } catch (notificationError) {
        console.error(
          "Comment notification failed:",
          notificationError.message
        );
      }
    }

    return res.status(201).json({
      success: true,
      message: "Comment added successfully",
      data: savedComment,
    });
  } catch (error) {
    return next(error);
  }
};

// GET TASK COMMENTS
const getTaskComment = async (req, res, next) => {
  try {
    const access = await getTaskAccess(
      req.params.taskId,
      req.user.userId
    );

    if (access.error) {
      return res.status(access.status).json({
        success: false,
        message: access.error,
      });
    }

    const comments = await Comment.find({
      task: access.task._id,
    })
      .populate("user", "name email")
      .sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      comment: comments,
    });
  } catch (error) {
    return next(error);
  }
};

// DELETE COMMENT
const deleteComment = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: "Comment not found",
      });
    }

    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found",
      });
    }

    const access = await getTaskAccess(
      comment.task,
      req.user.userId
    );

    if (access.error) {
      return res.status(access.status).json({
        success: false,
        message: access.error,
      });
    }

    const isCommentAuthor =
      comment.user.toString() === req.user.userId;

    const isWorkspaceOwner =
      access.workspace?.owner?.toString() === req.user.userId;

    if (!isCommentAuthor && !isWorkspaceOwner) {
      return res.status(403).json({
        success: false,
        message: "You can only delete your own comments",
      });
    }

    await comment.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Comment deleted successfully",
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  addComment,
  getTaskComment,
  deleteComment,
};
