const express = require("express")
const router = express.Router()
const {
    createNotes,
    getProjectNotes,
    updateNotes,
    deleteNotes
} = require("../controllers/noteControllers")
const authMiddleware = require("../middleware/authmiddleware")
const validateObjectId = require("../middleware/validateObjectId");

router.post("/notes",authMiddleware,validateObjectId("project", "body"),createNotes)
router.get("/notes/project/:projectId",authMiddleware, validateObjectId("projectId"),getProjectNotes)
router.put("/notes/:id",authMiddleware, validateObjectId("id"),updateNotes)
router.delete("/notes/:id",authMiddleware, validateObjectId("id"),deleteNotes)

module.exports = router
