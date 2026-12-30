
const path = require("path");

const SIGNATURES = [
  {
    mime: "application/pdf",
    ext: ".pdf",
    test: (b) =>
      b.subarray(0, 5).toString("ascii") === "%PDF-",
  },
  {
    mime: "image/png",
    ext: ".png",
    test: (b) =>
      b.length >= 8 &&
      b.subarray(0, 8).equals(
        Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
      ),
  },
  {
    mime: "image/jpeg",
    ext: ".jpg",
    test: (b) =>
      b.length >= 3 &&
      b[0] === 0xff &&
      b[1] === 0xd8 &&
      b[2] === 0xff,
  },
];

module.exports = function validateFileContent(req, res, next) {
  if (!req.file) return next();

  try {
    const buffer = req.file.buffer;

    let detected = SIGNATURES.find((item) =>
      item.test(buffer)
    );

    // Validate plain text as UTF-8.
    if (!detected) {
      const text = buffer.toString("utf8");

      const validUtf8 = Buffer.from(text, "utf8").equals(buffer);
      // Intentional: detect binary control characters in uploaded file content.
      // eslint-disable-next-line no-control-regex
      const hasBinaryControls =/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(text);

      if (validUtf8 && !hasBinaryControls) {
        detected = {
          mime: "text/plain",
          ext: ".txt",
        };
      }
    }

    if (
      !detected ||
      path.extname(req.file.originalname).toLowerCase() !== detected.ext ||
      req.file.mimetype !== detected.mime
    ) {
      return res.status(415).json({
        success: false,
        message:
          "File content does not match an allowed file type. Upload a genuine PDF, PNG, JPG or TXT file.",
      });
    }

    req.file.detectedMimeType = detected.mime;

    return next();
  } catch (error) {
    console.error("File content validation failed:", error);

    return res.status(400).json({
      success: false,
      message: "Unable to validate uploaded file",
    });
  }
};
