/**
 * Handles incident report submission and retrieval.
 * Reports may include optional attachments and may be submitted anonymously.
 */
const Report = require("../models/Report");
const { logActivity } = require("../utils/activityLogger");

/**
 * Creates a new incident report record.
 */
exports.createReport = async (req, res, next) => {
  try {
    const { type, description, location, latitude, longitude, when, anonymous } = req.body;
    if (!type || !description?.trim()) {
      return res.status(400).json({ success: false, message: "Type and description are required." });
    }

    const validTypes = ["verbal", "physical", "stalking", "online", "other"];
    if (!validTypes.includes(type)) {
      return res.status(400).json({ success: false, message: "Invalid report type." });
    }

    const isAnonymous = anonymous === true || anonymous === "true";
    const attachments = (req.files || []).map((f) => ({
      url: f.path || f.filename,
      mimetype: f.mimetype,
      originalName: f.originalname,
    }));

    const report = await Report.create({
      userId: isAnonymous ? null : (req.user?.id || null),
      type,
      description: description.trim(),
      location: location?.trim() || "",
      latitude: typeof latitude === "number" ? latitude : null,
      longitude: typeof longitude === "number" ? longitude : null,
      when: when?.trim() || "",
      anonymous: isAnonymous,
      attachments,
    });

    if (req.user?.id) {
      await logActivity({
        userId: req.user.id,
        type: "report_submitted",
        title: "Report submitted",
        body: `Your ${report.type} report was received with reference ${report.referenceNumber}.`,
        metadata: {
          reportId: report._id,
          referenceNumber: report.referenceNumber,
          anonymous: report.anonymous,
          location: report.location,
          latitude: report.latitude,
          longitude: report.longitude,
        },
      }).catch(() => {});
    }

    res.status(201).json({
      success: true,
      message: "Report submitted successfully.",
      data: {
        id: report._id,
        referenceNumber: report.referenceNumber,
        type: report.type,
        anonymous: report.anonymous,
        latitude: report.latitude,
        longitude: report.longitude,
        createdAt: report.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Returns the reports submitted by the authenticated user.
 */
exports.getMyReports = async (req, res, next) => {
  try {
    const reports = await Report.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json({ success: true, data: reports });
  } catch (err) {
    next(err);
  }
};
