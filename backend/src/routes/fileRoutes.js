const express = require("express");
const router = express.Router();
const { uploadFile, getTaskfiles, downloadFile, deleteFile } = require("../controllers/uploadControllers");
const authMiddleware = require("../middleware/authmiddleware");
const validateObjectId = require("../middleware/validateObjectId");
const upload = require("../middleware/filesMiddleware");
const validateFileContent = require("../middleware/validateFileContent");

router.post("/upload", authMiddleware, upload.single("file"), validateObjectId("projectId", "body"), validateFileContent, uploadFile);
router.get("/files/project/:projectId", authMiddleware, validateObjectId("projectId"), getTaskfiles);
router.get("/files/:id/download", authMiddleware, validateObjectId("id"), downloadFile);
router.delete("/files/:id", authMiddleware, validateObjectId("id"), deleteFile);

module.exports = router;
