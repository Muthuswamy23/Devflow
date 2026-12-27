
const Project = require("../models/Project");
const Workspace = require("../models/workspace");
const Notification = require("../models/Notification");
const getAccessibleProject = require("../utils/projectAccess");
const deleteProjectData = require("../utils/deleteProjectData");

const createProject = async (req, res, next) => {
  try {
    const { name, description, workspaceId } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Project name is required"
      });
    }

    const workspace = req.workspace || await Workspace.findById(workspaceId);
    if (!workspace) {
      return res.status(404).json({ success: false, message: "Workspace not found" });
    }

    const project = await Project.create({
      name: name.trim(),
      description,
      workspace: workspace._id,
      owner: req.user.userId
    });

    return res.status(201).json({
      success: true,
      message: "Project created",
      data: project
    });
  } catch (error) {
    return next(error);
  }
};

const getWorkspaceProjects = async (req, res, next) => {
  try {
    const workspace = await Workspace.findById(req.params.workspaceId);
    if (!workspace) {
      return res.status(404).json({ success: false, message: "Workspace not found" });
    }

    const userId = req.user.userId.toString();
    const isOwner = workspace.owner.toString() === userId;
    const isMember = workspace.members.some(
      (item) => item.user.toString() === userId
    );
    if (!isOwner && !isMember) {
      return res.status(403).json({
        success: false,
        message: "Access denied"
      });
    }

    const projects = await Project.find({ workspace: workspace._id });

    return res.status(200).json({ success: true, data: projects });
  } catch (error) {
    return next(error);
  }
};

const getProject = async (req, res, next) => {
  try {
    const result = await getAccessibleProject(req.params.id, req.user.userId);

    if (result.error) {
      return res.status(result.status).json({ success: false, message: result.error });
    }

    return res.status(200).json({ success: true, data: result.project });
  } catch (error) {
    return next(error);
  }
};

const updateProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: "Project not found" });
    }

    if (project.owner.toString() !== req.user.userId.toString()) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    if (req.body.name !== undefined) project.name = req.body.name;
    if (req.body.description !== undefined) project.description = req.body.description;

    await project.save();

    return res.status(200).json({
      success: true,
      message: "Project updated successfully",
      data: project
    });
  } catch (error) {
    return next(error);
  }
};

const deleteproject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: "Project not found" });
    }

    if (project.owner.toString() !== req.user.userId.toString()) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    await deleteProjectData(project._id);
    await Notification.deleteMany({ relatedEntity: project._id });
    await project.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Project and its related data deleted successfully"
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createProject,
  getWorkspaceProjects,
  getProject,
  updateProject,
  deleteproject
};
