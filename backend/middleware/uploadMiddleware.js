// Multer configuration: where to store files, what to name them,
// which types to accept and the maximum allowed size.
const multer = require("multer");
const path = require("path");

const ALLOWED_TYPES = ["application/pdf", "image/jpeg", "image/png"];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

// Store files on disk inside backend/uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, "..", "uploads"));
  },
  filename: function (req, file, cb) {
    // Unique name so two files with the same original name don't overwrite
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const extension = path.extname(file.originalname).toLowerCase();
    cb(null, "report-" + uniqueSuffix + extension);
  },
});

// Reject anything that is not PDF / JPG / JPEG / PNG
function fileFilter(req, file, cb) {
  if (ALLOWED_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("UNSUPPORTED_FILE_TYPE"));
  }
}

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: MAX_FILE_SIZE },
});

// Wrap Multer so we can turn its errors into clean JSON responses
function uploadSingleReport(req, res, next) {
  const handler = upload.single("file");

  handler(req, res, function (err) {
    if (err) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
          success: false,
          message: "File size must be less than 10 MB",
        });
      }

      if (err.message === "UNSUPPORTED_FILE_TYPE") {
        return res.status(400).json({
          success: false,
          message: "Unsupported file type. Please upload PDF, JPG, JPEG or PNG.",
        });
      }

      return res.status(500).json({
        success: false,
        message: "Upload failed. Please try again.",
      });
    }

    next();
  });
}

module.exports = { uploadSingleReport };
