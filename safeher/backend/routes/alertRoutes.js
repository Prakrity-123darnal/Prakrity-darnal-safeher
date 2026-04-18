/**
 * Defines API routes for community safety alerts.
 */
const express = require("express");
const router = express.Router();
const alertController = require("../controllers/alertController");
const { protect } = require("../middleware/authMiddleware");

router.get("/community", protect, alertController.getCommunityAlerts);

module.exports = router;
