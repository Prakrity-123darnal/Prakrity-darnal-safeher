/**
 * Defines routes for incident report submission and retrieval.
 */
const express = require("express");
const router = express.Router();
const reportController = require("../controllers/reportController");
const { protect } = require("../middleware/authMiddleware");
const { optionalAuth } = require("../middleware/authMiddleware");

// Supports both authenticated and anonymous incident reporting.
router.post("/", optionalAuth, reportController.createReport);
router.get("/", protect, reportController.getMyReports);

module.exports = router;
