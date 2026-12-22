const express = require("express");
const { uploadSingleReport } = require("../middleware/uploadMiddleware");
const { uploadReport } = require("../controllers/reportController");

const router = express.Router();

// POST /api/reports/upload
router.post("/upload", uploadSingleReport, uploadReport);

module.exports = router;
