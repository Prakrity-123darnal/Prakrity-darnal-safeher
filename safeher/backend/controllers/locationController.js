/**
 * Manages storage and retrieval of user location data.
 * These handlers support live location updates, current-user lookup,
 * and controlled retrieval of the latest known user coordinates.
 */
const Location = require("../models/Location");
const { logActivity } = require("../utils/activityLogger");

/**
 * Saves or updates the authenticated user's most recent location.
 */
exports.saveLocation = async (req, res, next) => {
  try {
    const { latitude, longitude } = req.body;
    if (typeof latitude !== "number" || typeof longitude !== "number") {
      return res
        .status(400)
        .json({
          success: false,
          message: "latitude and longitude (numbers) are required.",
        });
    }
    if (
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid coordinates." });
    }

    const location = await Location.findOneAndUpdate(
      { userId: req.user.id },
      { userId: req.user.id, latitude, longitude, updatedAt: new Date() },
      { new: true, upsert: true },
    );

    res.status(200).json({
      success: true,
      message: "Location updated.",
      location: {
        userId: location.userId,
        latitude: location.latitude,
        longitude: location.longitude,
        updatedAt: location.updatedAt,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Compatibility endpoint for clients that initiate a "share location" workflow
 * before sending live coordinate updates.
 */
exports.startSharing = async (req, res, next) => {
  try {
    const durationValue = Number(req.body?.durationMinutes);
    const durationMinutes = Number.isFinite(durationValue) ? durationValue : 30;
    if (durationMinutes < 1 || durationMinutes > 1440) {
      return res
        .status(400)
        .json({
          success: false,
          message: "durationMinutes must be between 1 and 1440.",
        });
    }

    await logActivity({
      userId: req.user.id,
      type: "location_sharing_started",
      title: "Location sharing started",
      body: `You started sharing your location for ${durationMinutes} minute(s).`,
      metadata: {
        durationMinutes,
      },
    }).catch(() => {});

    res.json({
      success: true,
      message: `Location sharing started for ${durationMinutes} minute(s).`,
      durationMinutes,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Returns the latest stored location for a specific user identifier.
 */
exports.getLocation = async (req, res, next) => {
  try {
    const { userId } = req.params;
    if (!req.user) {
      return res.status(401).json({ success: false, message: "Unauthorized." });
    }

    const isSelf = String(req.user.id) === String(userId);
    if (!isSelf && !req.user.isAdmin) {
      return res
        .status(403)
        .json({
          success: false,
          message: "Not authorized to view this location.",
        });
    }

    const location = await Location.findOne({ userId }).sort({ updatedAt: -1 });
    if (!location) {
      return res
        .status(404)
        .json({ success: false, message: "Location not found for this user." });
    }
    res.json({
      success: true,
      location: {
        userId: location.userId,
        latitude: location.latitude,
        longitude: location.longitude,
        updatedAt: location.updatedAt,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Returns the latest stored location for the authenticated user.
 */
exports.getMyLocation = async (req, res, next) => {
  try {
    const location = await Location.findOne({ userId: req.user.id }).sort({
      updatedAt: -1,
    });
    if (!location) {
      return res
        .status(404)
        .json({ success: false, message: "No location saved yet." });
    }
    res.json({
      success: true,
      location: {
        userId: location.userId,
        latitude: location.latitude,
        longitude: location.longitude,
        updatedAt: location.updatedAt,
      },
    });
  } catch (err) {
    next(err);
  }
};
