/**
 * Defines profile and settings routes for authenticated users.
 * Base path: /api/users
 */
const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");

// All user profile routes require authentication.
router.use(protect);

router.get("/profile", userController.getProfile);
router.put("/profile", userController.updateProfile);
router.patch("/settings", userController.updateSettings);

module.exports = router;
