/**
 * Stores trusted emergency contacts associated with a registered user.
 * These records are used when the SOS workflow sends alerts to selected
 * contacts and when emergency relationships need to be displayed.
 */
const mongoose = require("mongoose");

const contactSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    contactName: {
      type: String,
      required: [true, "Contact name is required"],
      trim: true,
    },
    contactPhone: {
      type: String,
      required: [true, "Contact phone is required"],
      trim: true,
    },
    contactEmail: {
      type: String,
      trim: true,
      default: "",
      lowercase: true,
      match: [/^$|^\S+@\S+\.\S+$/, "Please enter a valid email"],
    },
    relation: {
      type: String,
      trim: true,
      default: "",
    },
    priority: {
      type: String,
      enum: ["Primary", "Secondary"],
      default: "Secondary",
    },
  },
  { timestamps: true }
);

// Index improves lookup performance when fetching contacts for a user.
contactSchema.index({ userId: 1 });

module.exports = mongoose.model("Contact", contactSchema);
