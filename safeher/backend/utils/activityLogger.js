const Activity = require("../models/Activity");

/**
 * Persists a user-facing activity entry without interrupting the primary flow
 * when logging is not essential to the main request outcome.
 */
exports.logActivity = async ({
  userId,
  type,
  title,
  body,
  metadata = {},
}) => {
  if (!userId || !type || !title || !body) return null;

  return Activity.create({
    userId,
    type,
    title,
    body,
    metadata,
  });
};
