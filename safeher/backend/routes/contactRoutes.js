/**
 * Defines trusted-contact management routes.
 * Base path: /api/contacts
 */
const express = require("express");
const router = express.Router();
const contactController = require("../controllers/contactController");
const { protect } = require("../middleware/authMiddleware");

// All contact routes require authentication.
router.use(protect);

router.get("/", contactController.getContacts);
router.post("/", contactController.addContact);
router.put("/:id", contactController.updateContact);
router.delete("/:id", contactController.deleteContact);

module.exports = router;
