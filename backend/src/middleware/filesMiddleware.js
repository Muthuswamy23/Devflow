const multer = require("multer");
const ApiError = require("../utils/ApiError");

const allowedTypes = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "text/plain",
]);

const fileFilter = (_req, file, cb) => {
  if (allowedTypes.has(file.mimetype)) {
    return cb(null, true);
  }

  return cb(
    new ApiError(
      415,
      "Only PDF, PNG, JPG, JPEG and TXT files are allowed"
    )
  );
};

module.exports = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 1,
    fields: 10,
    parts: 12,
  },
});



// const multer = require("multer");
// const path = require("path");
// const fs = require("fs");
// const ApiError = require("../utils/ApiError");

// const uploadDirectory = path.resolve(process.env.UPLOAD_DIR || "uploads");
// fs.mkdirSync(uploadDirectory, { recursive: true });

// const storage = multer.diskStorage({
//   destination: (_req, _file, cb) => cb(null, uploadDirectory),
//   filename: (_req, file, cb) => {
//     const safeExtension = path.extname(file.originalname).toLowerCase();
//     const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${safeExtension}`;
//     cb(null, uniqueName);
//   },
// });

// const allowedTypes = new Set(["application/pdf", "image/png", "image/jpeg", "text/plain"]);
// const fileFilter = (_req, file, cb) => {
//   if (allowedTypes.has(file.mimetype)) return cb(null, true);
//   return cb(new ApiError(415, "Only PDF, PNG, JPG, JPEG and TXT files are allowed"));
// };

// module.exports = multer({
//   storage,
//   fileFilter,
//   limits: { fileSize: 10 * 1024 * 1024, files: 1, fields: 10, parts: 12 },
// });
