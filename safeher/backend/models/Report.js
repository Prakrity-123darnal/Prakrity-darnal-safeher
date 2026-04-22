/**
 * Stores incident and harassment reports submitted through the application.
 * Reports may be linked to a user account or stored anonymously, depending
 * on the submission preference chosen by the reporter.
 */
const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    type: {
      type: String,
      enum: ["verbal", "physical", "stalking", "online", "other"],
      required: true,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
    },
    location: {
      type: String,
      trim: true,
      default: "",
    },
    latitude: {
      type: Number,
      min: -90,
      max: 90,
      default: null,
    },
    longitude: {
      type: Number,
      min: -180,
      max: 180,
      default: null,
    },
    when: {
      type: String,
      trim: true,
      default: "",
    },
    anonymous: {
      type: Boolean,
      default: true,
    },
    attachments: [
      {
        url: String,
        mimetype: String,
        originalName: String,
      },
    ],
    referenceNumber: {
      type: String,
      unique: true,
      sparse: true,
    },
    sharedWithAuthorities: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

reportSchema.index({ userId: 1 });
reportSchema.index({ createdAt: -1 });

// Generates a readable report reference number for user-facing tracking.
reportSchema.pre("save", function (next) {
  if (this.isNew && !this.referenceNumber) {
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const random = Math.floor(1000 + Math.random() * 9000);
    this.referenceNumber = `SH-${date}-${random}`;
  }
  next();
});

module.exports = mongoose.model("Report", reportSchema);
