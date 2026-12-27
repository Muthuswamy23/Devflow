const fs = require("fs/promises");
const multer = require("multer");

const MULTER_MESSAGES = {
  LIMIT_FILE_SIZE: "File size exceeds the allowed limit",
  LIMIT_FILE_COUNT: "Too many files uploaded",
  LIMIT_UNEXPECTED_FILE: "Unexpected file field",
  LIMIT_FIELD_COUNT: "Too many fields submitted",
  LIMIT_FIELD_KEY: "Field name is too long",
  LIMIT_FIELD_VALUE: "Field value is too large",
  LIMIT_PART_COUNT: "Too many multipart sections",
};

const errorMiddleware = async (err, req, res, next) => {
  // Multer may have written a file before a downstream middleware failed.
  if (req.file?.path) {
    await fs.unlink(req.file.path).catch(() => {});
  }

  if (res.headersSent) return next(err);

  let statusCode = Number(err.statusCode || err.status) || 500;
  let message = err.message || "Internal server error";

  if (err instanceof multer.MulterError) {
    statusCode = 400;
    message = MULTER_MESSAGES[err.code] || "File upload failed";
  } else if (err.name === "ValidationError") {
    statusCode = 400;
    message = "Invalid input data";
  } else if (err.name === "CastError" || err.name === "BSONError") {
    statusCode = 400;
    message = "Invalid resource ID or input value";
  } else if (err.code === 11000) {
    statusCode = 409;
    message = "A record with this value already exists";
  } else if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    statusCode = 400;
    message = "Malformed JSON request body";
  } else if (err.type === "entity.too.large") {
    statusCode = 413;
    message = "Request body is too large";
  }

  if (!Number.isInteger(statusCode) || statusCode < 400 || statusCode > 599) {
    statusCode = 500;
  }

  if (statusCode >= 500) {
    console.error("Internal server error:", {
      message: err.message,
      method: req.method,
      url: req.originalUrl,
      stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
    });
    message = "Internal server error";
  }

  return res.status(statusCode).json({ success: false, message });
};

module.exports = errorMiddleware;
