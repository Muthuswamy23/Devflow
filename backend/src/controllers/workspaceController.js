const Workspace = require("../models/workspace");
const User = require("../models/User");
const Project = require("../models/Project");
const deleteProjectData = require("../utils/deleteProjectData");
const Notification = require("../models/Notification");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const createWorkspace = async (req, res, next) => {
  try {
    const { name, description } = req.body || {};

    if (
      typeof name !== "string" ||
      name.trim().length < 3 ||
      name.trim().length > 50
    ) {
      return res.status(400).json({
        success: false,
        message: "Workspace name must be between 3 and 50 characters",
      });
    }

    if (
      description !== undefined &&
      (typeof description !== "string" || description.length > 500)
    ) {
      return res.status(400).json({
        success: false,
        message: "Description must be a string of at most 500 characters",
      });
    }

    const workspace = await Workspace.create({
      name: name.trim(),
      description: description?.trim() || "",
      owner: req.user.userId,
      members: [
        {
          user: req.user.userId,
          role: "OWNER",
        },
      ],
    });

    return res.status(201).json({
      success: true,
      data: workspace,
    });
  } catch (error) {
    return next(error);
  }
};

const inviteMember = async (req, res, next) => {
  try {
    const workspace =
      req.workspace || await Workspace.findById(req.params.id);

    if (!workspace) {
      return res.status(404).json({
        success: false,
        message: "Workspace not found",
      });
    }

    const { email } = req.body || {};

    if (typeof email !== "string" || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: "A valid email address is required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Invalid email address",
      });
    }

    const user = await User.findOne({
      email: normalizedEmail,
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const userId = user._id.toString();

    const alreadyMember = workspace.members.some(
      (member) => member.user.toString() === userId
    ) || workspace.owner?.toString() === userId;

    if (alreadyMember) {
      return res.status(409).json({
        success: false,
        message: "User is already a member",
      });
    }

    workspace.members.push({
      user: user._id,
      role: "MEMBER",
    });

    await workspace.save();

    return res.status(200).json({
      success: true,
      message: "Member added successfully",
      data: workspace,
    });
  } catch (error) {
    return next(error);
  }
};

const getWorkspace = async (req, res, next) => {
  try {
    const workspaces = await Workspace.find({
      $or: [
        { owner: req.user.userId },
        { "members.user": req.user.userId },
      ],
    });

    return res.status(200).json({
      success: true,
      data: workspaces,
    });
  } catch (error) {
    return next(error);
  }
};

const getWorkspaceMembers = async (req, res, next) => {
  try {
    const workspace = req.workspace || await Workspace.findById(req.params.id);
    if (!workspace) return res.status(404).json({ success: false, message: "Workspace not found" });
    await workspace.populate("owner", "name email");
    await workspace.populate("members.user", "name email");
    return res.status(200).json({ success: true, data: { owner: workspace.owner, members: workspace.members } });
  } catch (error) { return next(error); }
};


const removeWorkspaceMember = async (req, res, next) => {
  try {
    const workspace =
      req.workspace || await Workspace.findById(req.params.id);

    if (!workspace) {
      return res.status(404).json({
        success: false,
        message: "Workspace not found",
      });
    }

    const targetId = req.params.userId;

    // Workspace owner cannot be removed.
    if (workspace.owner?.toString() === targetId) {
      return res.status(400).json({
        success: false,
        message: "The workspace owner cannot be removed",
      });
    }

    const memberIndex = workspace.members.findIndex(
      (member) => member.user?.toString() === targetId
    );

    if (memberIndex === -1) {
      return res.status(404).json({
        success: false,
        message: "Workspace member not found",
      });
    }

    // A project owner must transfer ownership before leaving.
    const ownedProject = await Project.findOne({
      workspace: workspace._id,
      owner: targetId,
    }).select("_id name");

    if (ownedProject) {
      return res.status(409).json({
        success: false,
        message:
          "This member owns projects. Transfer project ownership before removing them.",
      });
    }

    // Remove the workspace membership.
    workspace.members.splice(memberIndex, 1);

    // Remove their project-level assignments.
    await Project.updateMany(
      { workspace: workspace._id },
      { $pull: { members: { user: targetId } } }
    );

    await workspace.save();

    return res.status(200).json({
      success: true,
      message: "Workspace member and project assignments removed",
    });
  } catch (error) {
    return next(error);
  }
};


const updateWorkspace = async (req, res, next) => {
  try {
    const workspace =
      req.workspace || await Workspace.findById(req.params.id);

    if (!workspace) {
      return res.status(404).json({
        success: false,
        message: "Workspace not found",
      });
    }

    const { name, description } = req.body || {};

    if (name !== undefined) {
      if (
        typeof name !== "string" ||
        name.trim().length < 3 ||
        name.trim().length > 50
      ) {
        return res.status(400).json({
          success: false,
          message: "Workspace name must be between 3 and 50 characters",
        });
      }

      workspace.name = name.trim();
    }

    if (description !== undefined) {
      if (
        typeof description !== "string" ||
        description.length > 500
      ) {
        return res.status(400).json({
          success: false,
          message: "Description must be a string of at most 500 characters",
        });
      }

      workspace.description = description.trim();
    }

    if (name === undefined && description === undefined) {
      return res.status(400).json({
        success: false,
        message: "At least one field must be provided for update",
      });
    }

    await workspace.save();

    return res.status(200).json({
      success: true,
      data: workspace,
    });
  } catch (error) {
    return next(error);
  }
};

const deleteWorkspace = async (req, res, next) => {
  try {
    const workspace =
      req.workspace || await Workspace.findById(req.params.id);

    if (!workspace) {
      return res.status(404).json({
        success: false,
        message: "Workspace not found",
      });
    }

    const projects = await Project.find({
      workspace: workspace._id,
    }).select("_id");

    const projectIds = projects.map((project) => project._id);

    await deleteProjectData(projectIds);

    await Project.deleteMany({
      workspace: workspace._id,
    });

    await Notification.deleteMany({
      relatedEntity: workspace._id,
    });

    await workspace.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Workspace and its related data deleted successfully",
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createWorkspace,
  inviteMember,
  getWorkspaceMembers,
  removeWorkspaceMember,
  getWorkspace,
  updateWorkspace,
  deleteWorkspace,
};
