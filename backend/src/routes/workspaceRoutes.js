const express = require("express");
const router = express.Router();
const {
  createWorkspace, inviteMember, getWorkspace, getWorkspaceMembers,
  removeWorkspaceMember, updateWorkspace, deleteWorkspace,
} = require("../controllers/workspaceController");
const authMiddleware = require("../middleware/authmiddleware");
const validateObjectId = require("../middleware/validateObjectId");
const checkRole = require("../middleware/permissionMiddleware");

router.post("/workspaces", authMiddleware, createWorkspace);
router.post("/workspaces/:id/members", authMiddleware, validateObjectId("id"), checkRole(["OWNER"]), inviteMember);
router.get("/workspaces/:id/members", authMiddleware, validateObjectId("id"), checkRole(["OWNER", "MEMBER"]), getWorkspaceMembers);
router.delete("/workspaces/:id/members/:userId", authMiddleware, validateObjectId("id"), validateObjectId("userId"), checkRole(["OWNER"]), removeWorkspaceMember);
router.get("/workspaces", authMiddleware, getWorkspace);
router.put("/workspaces/:id", authMiddleware, validateObjectId("id"), checkRole(["OWNER"]), updateWorkspace);
router.delete("/workspaces/:id", authMiddleware, validateObjectId("id"), checkRole(["OWNER"]), deleteWorkspace);
module.exports = router;
