/**
 * Defines administrator-only routes for dashboard reporting and monitoring.
 */
const express = require("express");
const router = express.Router();
const adminController = require("../controllers/adminController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

router.use(protect, adminOnly);

router.get("/stats", adminController.getStats);
router.get("/reports", adminController.getReports);
router.patch("/reports/:id", adminController.updateReport);
router.get("/users", adminController.getUsers);
router.get("/locations", adminController.getUserLocations);

module.exports = router;
