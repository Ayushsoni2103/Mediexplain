// MediExplain backend entry point
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const reportRoutes = require("./routes/reportRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

// Make sure the uploads folder exists before Multer tries to write into it
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

// Allow the React frontend to call this API
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  })
);

app.use(express.json());

// Simple health check so you can confirm the server is running
app.get("/", (req, res) => {
  res.json({ success: true, message: "MediExplain backend is running" });
});

// All report related routes live under /api/reports
app.use("/api/reports", reportRoutes);

// Fallback for unknown routes
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

app.listen(PORT, () => {
  console.log(`MediExplain backend running on http://localhost:${PORT}`);
});
