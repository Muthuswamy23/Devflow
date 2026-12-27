
const fs = require("fs/promises");
const path = require("path");
const ApiError = require("./ApiError");

const uploadRoot = path.resolve(
  process.cwd(),
  process.env.UPLOAD_DIR || "uploads"
);

function isInsideDirectory(root, target) {
  const relative = path.relative(root, target);

  return (
    relative !== "" &&
    relative !== ".." &&
    !relative.startsWith(`..${path.sep}`) &&
    !path.isAbsolute(relative)
  );
}

async function getSafeUploadPath(storedPath, options = {}) {
  const { allowMissing = false } = options;

  if (typeof storedPath !== "string" || !storedPath.trim()) {
    throw new ApiError(400, "Invalid stored file path");
  }

  let realRoot;

  try {
    realRoot = await fs.realpath(uploadRoot);
  } catch {
    throw new ApiError(500, "Upload directory is unavailable");
  }

  const candidate = path.resolve(storedPath);

  if (!isInsideDirectory(realRoot, candidate)) {
    throw new ApiError(400, "Invalid file location");
  }

  try {
    const realCandidate = await fs.realpath(candidate);

    if (!isInsideDirectory(realRoot, realCandidate)) {
      throw new ApiError(400, "Invalid file location");
    }

    return realCandidate;
  } catch (error) {
    if (error.code === "ENOENT" && allowMissing) {
      return candidate;
    }

    if (error instanceof ApiError) throw error;

    if (error.code === "ENOENT") {
      throw new ApiError(404, "Stored file not found");
    }

    throw error;
  }
}

module.exports = getSafeUploadPath;
