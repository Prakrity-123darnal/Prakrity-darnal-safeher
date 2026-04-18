/**
 * Builds a simplified activity history for the authenticated user.
 * The current implementation derives history entries from submitted reports.
 */
const Report = require("../models/Report");

/**
 * Returns recent activity records for the authenticated user.
 */
exports.getHistory = async (req, res, next) => {
  try {
    const reports = await Report.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(50);
    const items = reports.map((r) => ({
      id: r._id,
      type: "Harassment Report",
      date: r.createdAt.toISOString().slice(0, 10),
      detail: `${r.type} report — ${r.referenceNumber || ""}`,
    }));
    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
};
