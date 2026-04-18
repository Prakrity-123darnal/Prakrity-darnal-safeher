/**
 * Handles incident report submission and retrieval.
 * Reports may include optional attachments and may be submitted anonymously.
 */
const Report = require("../models/Report");

/**
 * Creates a new incident report record.
 */
exports.createReport = async (req, res, next) => {
  try {
    const { type, description, location, when, anonymous } = req.body;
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
      when: when?.trim() || "",
      anonymous: isAnonymous,
      attachments,
    });

    res.status(201).json({
      success: true,
      message: "Report submitted successfully.",
      data: {
        id: report._id,
        referenceNumber: report.referenceNumber,
        type: report.type,
        anonymous: report.anonymous,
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
