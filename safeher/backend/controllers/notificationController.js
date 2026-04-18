/**
 * Returns notification items for the authenticated user interface.
 * The current implementation provides an in-memory response structure
 * that matches the frontend requirements.
 */

/**
 * Returns a list of notification entries.
 */
exports.getNotifications = async (req, res, next) => {
  try {
    const list = [
      { id: 1, title: "SOS alert sent", body: "Your trusted contacts have been notified.", time: "2 min ago", read: false },
      { id: 2, title: "Community alert", body: "New report near Thamel.", time: "1 hr ago", read: true },
    ];
    res.json({ success: true, data: list });
  } catch (err) {
    next(err);
  }
};
