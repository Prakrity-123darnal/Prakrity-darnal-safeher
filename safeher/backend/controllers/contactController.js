/**
 * Handles creation, retrieval, update and deletion of trusted contacts.
 * All controller actions in this file operate on the authenticated user.
 */
const Contact = require("../models/Contact");

/**
 * Returns all trusted contacts for the authenticated user.
 */
exports.getContacts = async (req, res, next) => {
  try {
    const contacts = await Contact.find({ userId: req.user.id }).sort({ priority: -1, createdAt: 1 });
    res.json({ success: true, data: contacts });
  } catch (err) {
    next(err);
  }
};

/**
 * Creates a new trusted contact for the authenticated user.
 */
exports.addContact = async (req, res, next) => {
  try {
    const { contactName, contactPhone, contactEmail, relation, priority } = req.body;
    if (!contactName?.trim() || !contactPhone?.trim()) {
      return res.status(400).json({ success: false, message: "Contact name and phone are required." });
    }

    const contact = await Contact.create({
      userId: req.user.id,
      contactName: contactName.trim(),
      contactPhone: contactPhone.trim(),
      contactEmail: contactEmail?.trim().toLowerCase() || "",
      relation: relation?.trim() || "",
      priority: priority === "Primary" ? "Primary" : "Secondary",
    });

    res.status(201).json({ success: true, data: contact });
  } catch (err) {
    next(err);
  }
};

/**
 * Updates a previously stored trusted contact after verifying ownership.
 */
exports.updateContact = async (req, res, next) => {
  try {
    let contact = await Contact.findOne({ _id: req.params.id, userId: req.user.id });
    if (!contact) {
      return res.status(404).json({ success: false, message: "Contact not found." });
    }

    const { contactName, contactPhone, contactEmail, relation, priority } = req.body;
    if (contactName !== undefined) contact.contactName = contactName.trim();
    if (contactPhone !== undefined) contact.contactPhone = contactPhone.trim();
    if (contactEmail !== undefined) contact.contactEmail = contactEmail.trim().toLowerCase();
    if (relation !== undefined) contact.relation = relation.trim();
    if (priority !== undefined) contact.priority = priority === "Primary" ? "Primary" : "Secondary";
    await contact.save();

    res.json({ success: true, data: contact });
  } catch (err) {
    next(err);
  }
};

/**
 * Deletes a trusted contact belonging to the authenticated user.
 */
exports.deleteContact = async (req, res, next) => {
  try {
    const contact = await Contact.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!contact) {
      return res.status(404).json({ success: false, message: "Contact not found." });
    }
    res.json({ success: true, message: "Contact removed." });
  } catch (err) {
    next(err);
  }
};
