
const fs = require("fs/promises");
const mongoose = require("mongoose");

const File = require("../models/file");
const getAccessibleProject = require("../utils/projectAccess");
const getSafeUploadPath = require("../utils/uploadPath");
const cloudinary = require("../config/cloudinary");
const uploadToCloudinary = require("../utils/cloudinaryUpload");
const { createNotification } = require("../services/notificationServices");

async function getProjectAccess(projectId, userId) {
  return getAccessibleProject(projectId, userId);
}

const uploadFile = async (req, res, next) => {
  let cloudinaryResult;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Select a file to upload",
      });
    }

    const { projectId } = req.body;

    const access = await getProjectAccess(projectId, req.user.userId);

    if (access.error) {
      return res.status(access.status).json({
        success: false,
        message: access.error,
      });
    }

    if (!access.canWrite) {
      return res.status(403).json({
        success: false,
        message: "Viewer role cannot upload files",
      });
    }

    cloudinaryResult = await uploadToCloudinary(req.file);

    let savedFile;

    try {
      savedFile = await File.create({
        filename: cloudinaryResult.public_id,
        originalName: req.file.originalname,
        path: null,
        storageProvider: "cloudinary",
        publicId: cloudinaryResult.public_id,
        resourceType: "raw",
        size: req.file.size,
        mimeType: req.file.detectedMimeType || req.file.mimetype,
        uploadedBy: req.user.userId,
        project: access.project._id,
      });
    } catch (databaseError) {
      await cloudinary.uploader.destroy(cloudinaryResult.public_id, {
        resource_type: "raw",
        type: "authenticated",
      }).catch((cleanupError) => {
        console.error("Cloudinary cleanup failed:", cleanupError.message);
      });

      throw databaseError;
    }

    const notificationUser = access.workspace?.owner;

    if (
      notificationUser &&
      notificationUser.toString() !== req.user.userId.toString()
    ) {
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
    const access = await getProjectAccess(
      req.params.projectId,
      req.user.userId
    );

    if (access.error) {
      return res.status(access.status).json({
        success: false,
        message: access.error,
      });
    }

    const files = await File.find({
      project: access.project._id,
    })
      .populate("uploadedBy", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: files,
    });
  } catch (error) {
    return next(error);
  }
};

const downloadFile = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: "File not found",
      });
    }

    const file = await File.findById(req.params.id);

    if (!file) {
      return res.status(404).json({
        success: false,
        message: "File not found",
      });
    }

    const access = await getProjectAccess(
      file.project,
      req.user.userId
    );

    if (access.error) {
      return res.status(access.status).json({
        success: false,
        message: access.error,
      });
    }

    // New Cloudinary-backed files.
    if (file.storageProvider === "cloudinary") {
      const downloadUrl = cloudinary.utils.private_download_url(
        file.publicId,
        null,
        {
          resource_type: file.resourceType || "raw",
          type: "authenticated",
          attachment: true,
          expires_at: Math.floor(Date.now() / 1000) + 60,
        }
      );

      return res.redirect(302, downloadUrl);
    }

    // Backward compatibility for existing local files.
    const absolutePath = await getSafeUploadPath(file.path);

    return res.download(absolutePath, file.originalName);
  } catch (error) {
    return next(error);
  }
};

const deleteFile = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: "File not found",
      });
    }

    const file = await File.findById(req.params.id);

    if (!file) {
      return res.status(404).json({
        success: false,
        message: "File not found",
      });
    }

    const access = await getProjectAccess(
      file.project,
      req.user.userId
    );

    if (access.error) {
      return res.status(access.status).json({
        success: false,
        message: access.error,
      });
    }

    const isUploader =
      file.uploadedBy.toString() === req.user.userId.toString();

    if (
      !isUploader &&
      !access.isWorkspaceOwner &&
      !access.isProjectOwner &&
      !access.isProjectManager
    ) {
      return res.status(403).json({
        success: false,
        message: "Only the uploader or an authorized project manager can delete this file",
      });
    }

    if (file.storageProvider === "cloudinary") {
      const result = await cloudinary.uploader.destroy(file.publicId, {
        resource_type: file.resourceType || "raw",
        type: "authenticated",
      });

      if (result.result !== "ok" && result.result !== "not found") {
        throw new Error("Cloudinary could not delete the stored file");
      }
    } else if (file.path) {
      const safePath = await getSafeUploadPath(file.path, {
        allowMissing: true,
      });

      await fs.unlink(safePath).catch((error) => {
        if (error.code !== "ENOENT") {
          console.error("Could not remove stored file:", error.message);
        }
      });
    }

    await file.deleteOne();

    return res.status(200).json({
      success: true,
      message: "File deleted successfully",
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  uploadFile,
  getTaskfiles,
  downloadFile,
  deleteFile,
};
