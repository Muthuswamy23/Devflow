const mongoose = require("mongoose");
const Project = require("../models/Project");
const Workspace = require("../models/workspace");

const getAccessibleProject = async (projectId, userId) => {
  if (!mongoose.isValidObjectId(projectId)) return { error: "Project not found", status: 404 };

  const project = await Project.findById(projectId);
  if (!project) return { error: "Project not found", status: 404 };

  const workspace = await Workspace.findById(project.workspace);
  if (!workspace) return { error: "Workspace not found", status: 404 };

  const uid = userId.toString();
  const isWorkspaceOwner = workspace.owner?.toString() === uid;
  const isWorkspaceMember = workspace.members?.some((m) => m.user?.toString() === uid);
  const isProjectOwner = project.owner?.toString() === uid;
  const projectMember = project.members?.find((m) => m.user?.toString() === uid);

  // Workspace membership alone deliberately does NOT grant project access.
  if (!isWorkspaceOwner && !isProjectOwner && (!isWorkspaceMember || !projectMember)) {
    return { error: "Access denied. You are not a member of this project.", status: 403 };
  }

  const role = isWorkspaceOwner ? "WORKSPACE_OWNER" : isProjectOwner ? "PROJECT_OWNER" : projectMember.role;
  return {
    project, workspace, role, isWorkspaceOwner, isProjectOwner,
    isProjectManager: role === "MANAGER" || role === "PROJECT_OWNER" || role === "WORKSPACE_OWNER",
    canWrite: ["MANAGER", "CONTRIBUTOR", "PROJECT_OWNER", "WORKSPACE_OWNER"].includes(role),
  };
};

module.exports = getAccessibleProject;
