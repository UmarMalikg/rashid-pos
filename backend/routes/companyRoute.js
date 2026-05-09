const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const companyController = require("../controllers/companyController");

const router = express.Router();

// 📦 Use runtime path for uploads (safe for pkg)
const uploadDir = path.join(process.cwd(), "uploads");

// Ensure upload folder exists
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer storage config
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    const uniqueName = `logo_${Date.now()}${ext}`;
    cb(null, uniqueName);
  },
});

const upload = multer({ storage });

// Routes
router.get("/", companyController.getCompany);
router.post("/", upload.single("logo"), companyController.addOrUpdateCompany);

module.exports = router;
