const fs = require("fs/promises");
const path = require("path");
const mongoose = require("mongoose");
const File = require("../models/file");
const Project = require("../models/Project");
const getAccessibleProject = require("../utils/projectAccess");
const getSafeUploadPath = require("../utils/uploadPath");
const { createNotification } = require("../services/notificationServices");

async function getProjectAccess(projectId, userId) {
  return getAccessibleProject(projectId, userId);
}

const uploadFile = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "Select a file to upload" });
    }

    const { projectId } = req.body;
    const access = await getProjectAccess(projectId, req.user.userId);
    if (access.error) {
      await fs.unlink(req.file.path).catch(() => {});
      return res.status(access.status).json({ success: false, message: access.error });
    }
    if (!access.canWrite) {
      await fs.unlink(req.file.path).catch(() => {});
      return res.status(403).json({ success: false, message: "Viewer role cannot upload files" });
    }

    const savedFile = await File.create({
      filename: req.file.filename,
      originalName: req.file.originalname,
      path: req.file.path,
      size: req.file.size,
      mimeType: req.file.detectedMimeType || req.file.mimetype,
      uploadedBy: req.user.userId,
      project: access.project._id,
    });

    const notificationUser = access.workspace?.owner;
    if (notificationUser && notificationUser.toString() !== req.user.userId) {
      try {
        await createNotification({
          message: `A file was uploaded to ${access.project.name}`,
          type: "file",
          user: notificationUser,
          relatedEntity: savedFile._id,
        });
      } catch (notificationError) {
        console.error("File notification failed:", notificationError.message);
      }
    }

    return res.status(201).json({
      success: true,
      message: "File uploaded successfully",
      data: savedFile,
    });
  } catch (error) {
    return next(error);
  }
};

const getTaskfiles = async (req, res, next) => {
  try {
    const access = await getProjectAccess(req.params.projectId, req.user.userId);
    if (access.error) {
      return res.status(access.status).json({ success: false, message: access.error });
    }

    const files = await File.find({ project: access.project._id })
      .populate("uploadedBy", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, data: files });
  } catch (error) {
    return next(error);
  }
};

const downloadFile = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ success: false, message: "File not found" });
    }

    const file = await File.findById(req.params.id);
    if (!file) return res.status(404).json({ success: false, message: "File not found" });

    const access = await getProjectAccess(file.project, req.user.userId);
    if (access.error) {
      return res.status(access.status).json({ success: false, message: access.error });
    }

    const absolutePath = await getSafeUploadPath(file.path);

    return res.download(absolutePath, file.originalName);
  } catch (error) {
    return next(error);
  }
};

const deleteFile = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ success: false, message: "File not found" });
    }

    const file = await File.findById(req.params.id);
    if (!file) return res.status(404).json({ success: false, message: "File not found" });

    const access = await getProjectAccess(file.project, req.user.userId);
    if (access.error) {
      return res.status(access.status).json({ success: false, message: access.error });
    }

   const isUploader =
      file.uploadedBy.toString() === req.user.userId.toString();

    if (!isUploader && !access.isWorkspaceOwner && !access.isProjectOwner && !access.isProjectManager) {
      return res.status(403).json({
        success: false,
        message: "Only the uploader or workspace owner can delete this file",
      });
    }
    const safePath = await getSafeUploadPath(file.path, {
      allowMissing: true,
    });

    await file.deleteOne();

    await fs.unlink(safePath).catch((error) => {
      if (error.code !== "ENOENT") {
        console.error("Could not remove stored file:", error);
      }
    });

    return res.status(200).json({ success: true, message: "File deleted successfully" });
  } catch (error) {
    return next(error);
  }
};

module.exports = { uploadFile, getTaskfiles, downloadFile, deleteFile };
