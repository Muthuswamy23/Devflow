const express = require("express");
const router = express.Router();
const {
  createTask,
  getProjectTask,
  getTasks,
  updateTask,
  deleteTask,
} = require("../controllers/taskController");
const authMiddleware = require("../middleware/authmiddleware");
const validateObjectId = require("../middleware/validateObjectId");

router.post("/tasks", authMiddleware, validateObjectId("project", "body"), createTask);
router.get("/tasks/project/:projectId", authMiddleware, validateObjectId("projectId"), getProjectTask);
router.get("/tasks", authMiddleware, getTasks);
router.put("/tasks/:id", authMiddleware, validateObjectId("id"), updateTask);
router.delete("/tasks/:id", authMiddleware, validateObjectId("id"), deleteTask);

module.exports = router;
