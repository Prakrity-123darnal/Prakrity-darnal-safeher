/**
 * Builds a simplified activity history for the authenticated user.
 * The current implementation derives history entries from submitted reports.
 */
const Activity = require("../models/Activity");
const Report = require("../models/Report");

/**
 * Returns recent activity records for the authenticated user.
 */
exports.getHistory = async (req, res, next) => {
  try {
    const [activities, reports] = await Promise.all([
      Activity.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(50),
      Report.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(20),
    ]);

    const activityItems = activities.map((activity) => ({
      id: activity._id,
      type: activity.title,
      date: new Date(activity.createdAt).toISOString().slice(0, 10),
      detail: activity.body,
      createdAt: activity.createdAt,
    }));

    const activityReportIds = new Set(
      activities
        .map((activity) => activity.metadata?.reportId?.toString())
        .filter(Boolean)
    );

    const reportItems = reports
      .filter((report) => !activityReportIds.has(report._id.toString()))
      .map((report) => ({
        id: report._id,
        type: "Report submitted",
        date: new Date(report.createdAt).toISOString().slice(0, 10),
        detail: `${report.type} report — ${report.referenceNumber || ""}`,
        createdAt: report.createdAt,
      }));

    const items = [...activityItems, ...reportItems]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 50)
      .map(({ createdAt, ...item }) => item);

    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
};
