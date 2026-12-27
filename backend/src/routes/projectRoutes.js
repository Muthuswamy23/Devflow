const express = require("express")
const router = express.Router()
const {
    createProject,
    getWorkspaceProjects,
    getProject,
    updateProject,
    deleteproject
} = require("../controllers/projectController")
const authMiddleware = require("../middleware/authmiddleware")
const validateObjectId = require("../middleware/validateObjectId");
const checkRole = require("../middleware/permissionMiddleware")


router.post("/project",authMiddleware,validateObjectId("workspaceId", "body"),checkRole(["OWNER"]),createProject)
router.get("/project/workspace/:workspaceId",authMiddleware, validateObjectId("workspaceId"),getWorkspaceProjects)
router.get("/project/:id",authMiddleware, validateObjectId("id"),getProject)
router.put("/project/:id",authMiddleware, validateObjectId("id"),updateProject)
router.delete("/project/:id",authMiddleware, validateObjectId("id"),deleteproject)

module.exports = router
