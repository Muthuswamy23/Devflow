const express = require("express")
const router = express.Router()
const {
    addComment,
    getTaskComment,
    deleteComment
} = require("../controllers/commentController")
const authMiddleware = require("../middleware/authmiddleware")
const validateObjectId = require("../middleware/validateObjectId");

router.post("/comments",authMiddleware,validateObjectId("taskId", "body"),addComment)
router.get("/comments/task/:taskId",authMiddleware, validateObjectId("taskId"),getTaskComment)
router.delete("/comments/:id",authMiddleware, validateObjectId("id"),deleteComment)

module.exports = router
