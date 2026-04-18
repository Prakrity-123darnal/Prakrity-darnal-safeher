/**
 * Supplies community safety alerts for the frontend dashboard.
 * The current implementation returns curated in-memory data and can be
 * replaced later with database-backed alert generation if required.
 */
exports.getCommunityAlerts = async (req, res, next) => {
  try {
    const alerts = [
      { id: 1, title: "Suspicious activity reported", location: "Thamel, Kathmandu", time: "10 min ago", level: "caution" },
      { id: 2, title: "Well-lit safe zone updated", location: "Lalitpur Ring Road", time: "35 min ago", level: "safe" },
    ];
    res.json({ success: true, data: alerts });
  } catch (err) {
    next(err);
  }
};
