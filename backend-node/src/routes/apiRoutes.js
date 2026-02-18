const express = require("express");
const multer = require("multer");
const path = require("path");
const { detectAccident, getSimulation } = require("../controllers/detectController");
const { createReport } = require("../controllers/reportController");

const router = express.Router();
const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, path.join(__dirname, "../../uploads")),
    filename: (_req, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g, "_")}`),
  }),
});

router.post("/detect", upload.single("video"), detectAccident);
router.get("/simulate", getSimulation);
router.post("/report", createReport);

module.exports = router;
