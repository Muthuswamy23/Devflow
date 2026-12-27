
const Workspace = require("../models/workspace");

const checkRole = (allowedRoles) => async (req, res, next) => {
  try {
    const workspaceId = req.params.id || req.body?.workspaceId;

    if (!workspaceId) {
      return res.status(400).json({
        success: false,
        message: "Workspace ID is required",
      });
    }

    const workspace = await Workspace.findById(workspaceId);

    if (!workspace) {
      return res.status(404).json({
        success: false,
        message: "Workspace not found",
      });
    }

    const userId = req.user.userId.toString();

    const isWorkspaceOwner =
      workspace.owner?.toString() === userId;

    const member = workspace.members?.find(
      item => item.user?.toString() === userId
    );

    const userRole = isWorkspaceOwner ? "OWNER" : member?.role;

    if (!userRole) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: "Permission denied",
      });
    }

    req.role = userRole;
    req.workspace = workspace;

    return next();
  } catch (error) {
    return next(error);
  }
};

module.exports = checkRole;
