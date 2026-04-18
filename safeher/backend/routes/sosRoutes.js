/**
 * Defines the route used to activate the SOS workflow.
 */
const express = require("express");
const router = express.Router();
const sosController = require("../controllers/sosController");
const { protect } = require("../middleware/authMiddleware");

router.post("/activate", protect, sosController.activate);

module.exports = router;
