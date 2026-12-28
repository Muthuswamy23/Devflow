
const Note = require("../models/Notes");
const getAccessibleProject = require("../utils/projectAccess");

const createNotes = async (req, res, next) => {
  try {
    const { title, content, project: projectId } = req.body;

    const access = await getAccessibleProject(projectId, req.user.userId);
    if (access.error) {
      return res.status(access.status).json({ success: false, message: access.error });
    }
    if (!access.canWrite) return res.status(403).json({ success: false, message: "Viewer role cannot create notes" });

    const note = await Note.create({
      title,
      content,
      project: projectId,
      createdBy: req.user.userId
    });

    return res.status(201).json({ success: true, data: note });
  } catch (error) {
    return next(error);
  }
};

const getProjectNotes = async (req, res, next) => {
  try {
    const access = await getAccessibleProject(req.params.projectId, req.user.userId);
    if (access.error) {
      return res.status(access.status).json({ success: false, message: access.error });
    }

    const notes = await Note.find({
      project: req.params.projectId
    }).sort({ createdAt: -1 });

    return res.status(200).json({ success: true, data: notes });
  } catch (error) {
    return next(error);
  }
};

const updateNotes = async (req, res, next) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ success: false, message: "Note not found" });
    }

    const access = await getAccessibleProject(note.project, req.user.userId);
    if (access.error) {
      return res.status(access.status).json({ success: false, message: access.error });
    }

    if (
      note.createdBy.toString() !== req.user.userId.toString() &&
      !access.isProjectManager
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot edit this note"
      });
    }

    if (req.body.title !== undefined) note.title = req.body.title;
    if (req.body.content !== undefined) note.content = req.body.content;

    await note.save();

    return res.status(200).json({
      success: true,
      message: "Note updated successfully",
      data: note
    });
  } catch (error) {
    return next(error);
  }
};

const deleteNotes = async (req, res, next) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ success: false, message: "Note not found" });
    }

    const access = await getAccessibleProject(note.project, req.user.userId);
    if (access.error) {
      return res.status(access.status).json({ success: false, message: access.error });
    }

    if (
      note.createdBy.toString() !== req.user.userId.toString() &&
      !access.isProjectManager
    ){
      return res.status(403).json({
        success: false,
        message: "You cannot delete this note"
      });
    }

    await note.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Note deleted successfully"
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createNotes,
  getProjectNotes,
  updateNotes,
  deleteNotes
};
