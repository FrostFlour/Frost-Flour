
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const multer = require("multer");
const AppError = require("../utils/AppError");


const ALLOWED_TYPES = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};


const UPLOAD_DIR = path.join(__dirname, "..", "..", "uploads", "products");
fs.mkdirSync(UPLOAD_DIR, { recursive: true }); 

const storage = multer.diskStorage({
  destination: UPLOAD_DIR,
  filename: (req, file, cb) => {
    const name = `${crypto.randomUUID()}${ALLOWED_TYPES[file.mimetype]}`;
    cb(null, name);
  },
});

function fileFilter(req, file, cb) {
  if (ALLOWED_TYPES[file.mimetype]) {
    cb(null, true); 
  } else {
    cb(new AppError("The image must be a JPG, PNG or WebP file", 400));
  }
}


module.exports = multer({
  storage,
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 },
});
