/**
 * Defines location-sharing routes used for saving and retrieving
 * the most recent user coordinates.
 */
const express = require("express");
const router = express.Router();
const locationController = require("../controllers/locationController");
const { protect } = require("../middleware/authMiddleware");

router.post("/", protect, locationController.saveLocation);
router.post("/share", protect, locationController.startSharing);
router.get("/me", protect, locationController.getMyLocation);
router.get("/:userId", protect, locationController.getLocation);

module.exports = router;
