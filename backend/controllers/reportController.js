const fs = require("fs/promises");
const { processDocument } = require("../services/documentProcessorService");

// Handles the upload request after Multer has saved the file,
// then asks the Python service to extract the text.
async function uploadReport(req, res) {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "No file uploaded",
    });
  }

  // Reject empty files and remove the useless stored copy
  if (req.file.size === 0) {
    await fs.unlink(req.file.path).catch(() => {});
    return res.status(400).json({
      success: false,
      message: "The uploaded file is empty.",
    });
  }

  let extraction;
  try {
    extraction = await processDocument(req.file);
  } catch (err) {
    console.error("[upload] processing error:", err);
    extraction = {
      success: false,
      message: "Unable to extract text from this document. Please try again.",
    };
  }

  // The upload itself succeeded; extraction result is reported separately
  return res.status(201).json({
    success: true,
    message: "Report uploaded successfully",
    file: {
      originalName: req.file.originalname,
      filename: req.file.filename,
      path: "uploads/" + req.file.filename,
      mimeType: req.file.mimetype,
      size: req.file.size,
    },
    extraction,
  });
}

module.exports = { uploadReport };
