const mongoose = require("mongoose");
const fs = require("fs/promises");

const validateObjectId = (fieldName, source = "params") => async (req, res, next) => {
  const container = source === "body" ? req.body : req.params;
  const id = container?.[fieldName];

  if (typeof id !== "string" || !mongoose.isObjectIdOrHexString(id)) {
    if (req.file?.path) await fs.unlink(req.file.path).catch(() => {});
    return res.status(400).json({ success: false, message: `Invalid ${fieldName}` });
  }

  return next();
};

module.exports = validateObjectId;
