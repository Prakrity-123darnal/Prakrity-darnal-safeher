/**
 * Supplies community safety alerts for the frontend dashboard.
 * The current implementation returns curated in-memory data and can be
 * replaced later with database-backed alert generation if required.
 */
const Report = require("../models/Report");

const formatRelativeTime = (date) => {
  const diffMs = Date.now() - new Date(date).getTime();
  const minutes = Math.max(1, Math.round(diffMs / 60000));
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
};

exports.getCommunityAlerts = async (req, res, next) => {
  try {
    const reports = await Report.find().sort({ createdAt: -1 }).limit(20);
    const alerts = reports.map((report) => ({
      id: report._id,
      title: `${report.type.charAt(0).toUpperCase()}${report.type.slice(1)} incident reported`,
      location: report.location || "Location shared privately",
      time: formatRelativeTime(report.createdAt),
      level: report.type === "physical" || report.type === "stalking" ? "unsafe" : "caution",
      referenceNumber: report.referenceNumber,
    }));
    res.json({ success: true, data: alerts });
  } catch (err) {
    next(err);
  }
};
