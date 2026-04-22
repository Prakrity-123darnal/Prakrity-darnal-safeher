/**
 * Returns notification items for the authenticated user interface.
 * The current implementation provides an in-memory response structure
 * that matches the frontend requirements.
 */
const Activity = require("../models/Activity");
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

/**
 * Returns a list of notification entries.
 */
exports.getNotifications = async (req, res, next) => {
  try {
    const [activities, recentReports] = await Promise.all([
      Activity.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(10),
      Report.find().sort({ createdAt: -1 }).limit(5),
    ]);

    const personalNotifications = activities.map((activity) => ({
      id: activity._id,
      title: activity.title,
      body: activity.body,
      time: formatRelativeTime(activity.createdAt),
      read: activity.read,
      createdAt: activity.createdAt,
    }));

    const communityNotifications = recentReports.map((report) => ({
      id: `report-${report._id}`,
      title: "Community alert",
      body: `${report.type} incident reported${report.location ? ` near ${report.location}` : ""}.`,
      time: formatRelativeTime(report.createdAt),
      read: true,
      createdAt: report.createdAt,
    }));

    const list = [...personalNotifications, ...communityNotifications]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 20)
      .map(({ createdAt, ...item }) => item);

    res.json({ success: true, data: list });
  } catch (err) {
    next(err);
  }
};
