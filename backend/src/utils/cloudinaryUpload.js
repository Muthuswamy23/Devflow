
const { Readable } = require("stream");
const cloudinary = require("../config/cloudinary");

function uploadToCloudinary(file) {
  return new Promise((resolve, reject) => {
    const safeName = file.originalname
      .replace(/[^a-zA-Z0-9._-]/g, "_");

    const publicId = `devflow/${Date.now()}-${safeName}`;

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        resource_type: "raw",
        type: "authenticated",
        public_id: publicId,
        overwrite: false,
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    Readable.from(file.buffer).pipe(uploadStream);
  });
}

module.exports = uploadToCloudinary;
