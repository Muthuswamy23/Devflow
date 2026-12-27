
const Project = require("../models/Project");
const Workspace = require("../models/workspace");

const getAccessibleProject = async (projectId, userId) => {
  const project = await Project.findById(projectId);

  if (!project) {
    return { error: "Project not found", status: 404 };
  }

  const workspace = await Workspace.findById(project.workspace);

  if (!workspace) {
    return { error: "Workspace not found", status: 404 };
  }

  const userIdString = userId.toString();

  const isWorkspaceOwner =
    workspace.owner?.toString() === userIdString;

  const isWorkspaceMember =
    workspace.members?.some(
      (member) => member.user?.toString() === userIdString
    );

  if (!isWorkspaceOwner && !isWorkspaceMember) {
    return { error: "Access denied", status: 403 };
  }

  return {
    project,
    workspace,
    role: isWorkspaceOwner ? "OWNER" : "MEMBER",
    isWorkspaceOwner,
  };
};

module.exports = getAccessibleProject;
