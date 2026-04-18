/**
 * Defines routes that provide data for the application map view.
 */
const express = require("express");
const router = express.Router();
const mapController = require("../controllers/mapController");
const { optionalAuth } = require("../middleware/authMiddleware");

router.get("/active-sos", optionalAuth, mapController.getActiveSos);
router.get("/unsafe-areas", optionalAuth, mapController.getUnsafeAreas);
router.get("/help-spots", optionalAuth, mapController.getHelpSpots);

module.exports = router;
