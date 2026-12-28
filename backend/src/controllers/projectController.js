const Project = require("../models/Project");
const Workspace = require("../models/workspace");
const User = require("../models/User");
const Notification = require("../models/Notification");
const getAccessibleProject = require("../utils/projectAccess");
const deleteProjectData = require("../utils/deleteProjectData");

const PROJECT_ROLES = ["MANAGER", "CONTRIBUTOR", "VIEWER"];
const getProjectManagerAccess = async (projectId, userId) => {
  const access = await getAccessibleProject(projectId, userId);
  if (access.error) return access;
  if (!access.isProjectManager) return { error: "Only project managers, project owners, or workspace owners can manage project members", status: 403 };
  return access;
};

const createProject = async (req, res, next) => {
  try {
    const { name, description, workspaceId } = req.body || {};
    if (typeof name !== "string" || name.trim().length < 3 || name.trim().length > 50) {
      return res.status(400).json({ success: false, message: "Project name must be between 3 and 50 characters" });
    }
    if (description !== undefined && typeof description !== "string") return res.status(400).json({ success: false, message: "Description must be a string" });
    const workspace = req.workspace || await Workspace.findById(workspaceId);
    if (!workspace) return res.status(404).json({ success: false, message: "Workspace not found" });
    const project = await Project.create({ name: name.trim(), description: description?.trim() || "", workspace: workspace._id, owner: req.user.userId, members: [] });
    return res.status(201).json({ success: true, message: "Project created", data: project });
  } catch (error) { return next(error); }
};

const getWorkspaceProjects = async (req, res, next) => {
  try {
    const workspace = await Workspace.findById(req.params.workspaceId);
    if (!workspace) return res.status(404).json({ success: false, message: "Workspace not found" });
    const uid = req.user.userId.toString();
    const isOwner = workspace.owner.toString() === uid;
    const isMember = workspace.members.some((m) => m.user.toString() === uid);
    if (!isOwner && !isMember) return res.status(403).json({ success: false, message: "Access denied" });
    const filter = isOwner ? { workspace: workspace._id } : { workspace: workspace._id, $or: [{ owner: req.user.userId }, { "members.user": req.user.userId }] };
    const projects = await Project.find(filter).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: projects });
  } catch (error) { return next(error); }
};

const getProject = async (req, res, next) => {
  try {
    const access = await getAccessibleProject(req.params.id, req.user.userId);
    if (access.error) return res.status(access.status).json({ success: false, message: access.error });
    return res.status(200).json({ success: true, data: access.project, role: access.role });
  } catch (error) { return next(error); }
};

const updateProject = async (req, res, next) => {
  try {
    const access = await getProjectManagerAccess(req.params.id, req.user.userId);
    if (access.error) return res.status(access.status).json({ success: false, message: access.error });
    const { name, description } = req.body || {};
    if (name !== undefined) {
      if (typeof name !== "string" || name.trim().length < 3 || name.trim().length > 50) return res.status(400).json({ success: false, message: "Project name must be between 3 and 50 characters" });
      access.project.name = name.trim();
    }
    if (description !== undefined) {
      if (typeof description !== "string") return res.status(400).json({ success: false, message: "Description must be a string" });
      access.project.description = description.trim();
    }
    if (name === undefined && description === undefined) return res.status(400).json({ success: false, message: "At least one field must be provided" });
    await access.project.save();
    return res.status(200).json({ success: true, message: "Project updated successfully", data: access.project });
  } catch (error) { return next(error); }
};

const getProjectMembers = async (req, res, next) => {
  try {
    const access = await getAccessibleProject(req.params.id, req.user.userId);
    if (access.error) return res.status(access.status).json({ success: false, message: access.error });
    await access.project.populate("owner", "name email");
    await access.project.populate("members.user", "name email");
    return res.status(200).json({ success: true, data: { owner: access.project.owner, members: access.project.members } });
  } catch (error) { return next(error); }
};

const addProjectMember = async (req, res, next) => {
  try {
    const access = await getProjectManagerAccess(req.params.id, req.user.userId);
    if (access.error) return res.status(access.status).json({ success: false, message: access.error });
    const { email, role = "CONTRIBUTOR" } = req.body || {};
    if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return res.status(400).json({ success: false, message: "A valid email address is required" });
    if (!PROJECT_ROLES.includes(role)) return res.status(400).json({ success: false, message: "Invalid project role" });
    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) return res.status(404).json({ success: false, message: "User not found. They must register and join this workspace first." });
    const uid = user._id.toString();
    const isWorkspaceMember = access.workspace.owner.toString() === uid || access.workspace.members.some((m) => m.user.toString() === uid);
    if (!isWorkspaceMember) return res.status(400).json({ success: false, message: "User must be a member of this workspace before being assigned to a project" });
    if (access.project.owner.toString() === uid) return res.status(409).json({ success: false, message: "Project owner already has full access" });
    const existing = access.project.members.find((m) => m.user.toString() === uid);
    if (existing) return res.status(409).json({ success: false, message: "User is already assigned to this project" });
    access.project.members.push({ user: user._id, role });
    await access.project.save();
    await access.project.populate("members.user", "name email");
    return res.status(201).json({ success: true, message: "Project member added successfully", data: access.project.members });
  } catch (error) { return next(error); }
};

const updateProjectMemberRole = async (req, res, next) => {
  try {
    const access = await getProjectManagerAccess(req.params.id, req.user.userId);
    if (access.error) return res.status(access.status).json({ success: false, message: access.error });
    const { role } = req.body || {};
    if (!PROJECT_ROLES.includes(role)) return res.status(400).json({ success: false, message: "Invalid project role" });
    const member = access.project.members.find((m) => m.user.toString() === req.params.userId);
    if (!member) return res.status(404).json({ success: false, message: "Project member not found" });
    member.role = role;
    await access.project.save();
    return res.status(200).json({ success: true, message: "Project member role updated", data: member });
  } catch (error) { return next(error); }
};

const removeProjectMember = async (req, res, next) => {
  try {
    const access = await getProjectManagerAccess(req.params.id, req.user.userId);
    if (access.error) return res.status(access.status).json({ success: false, message: access.error });
    if (access.project.owner.toString() === req.params.userId) return res.status(400).json({ success: false, message: "The project owner cannot be removed" });
    const before = access.project.members.length;
    access.project.members = access.project.members.filter((m) => m.user.toString() !== req.params.userId);
    if (access.project.members.length === before) return res.status(404).json({ success: false, message: "Project member not found" });
    await access.project.save();
    return res.status(200).json({ success: true, message: "Project member removed successfully" });
  } catch (error) { return next(error); }
};

const deleteproject = async (req, res, next) => {
  try {
    const access = await getProjectManagerAccess(req.params.id, req.user.userId);
    if (access.error) return res.status(access.status).json({ success: false, message: access.error });
    if (!access.isWorkspaceOwner && !access.isProjectOwner) return res.status(403).json({ success: false, message: "Only the workspace owner or project owner can delete this project" });
    await deleteProjectData(access.project._id);
    await Notification.deleteMany({ relatedEntity: access.project._id });
    await access.project.deleteOne();
    return res.status(200).json({ success: true, message: "Project and its related data deleted successfully" });
  } catch (error) { return next(error); }
};

module.exports = { createProject, getWorkspaceProjects, getProject, updateProject, deleteproject, getProjectMembers, addProjectMember, updateProjectMemberRole, removeProjectMember };
