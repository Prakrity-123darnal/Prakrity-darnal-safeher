/**
 * Defines notification retrieval routes for authenticated users.
 */
const express = require("express");
const router = express.Router();
const notificationController = require("../controllers/notificationController");
const { protect } = require("../middleware/authMiddleware");

router.get("/", protect, notificationController.getNotifications);

module.exports = router;
