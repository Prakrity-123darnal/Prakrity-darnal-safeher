/**
 * Defines routes that provide emergency service contact information.
 */
const express = require("express");
const router = express.Router();
const emergencyController = require("../controllers/emergencyController");

router.get("/", emergencyController.getEmergencyNumbers);

module.exports = router;
