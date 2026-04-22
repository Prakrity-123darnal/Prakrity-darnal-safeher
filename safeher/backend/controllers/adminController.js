/**
 * Provides administrator-only dashboard data such as headline counts,
 * recent incident reports, registered users, and location snapshots.
 */
const User = require("../models/User");
const Report = require("../models/Report");
const Location = require("../models/Location");

/**
 * Returns aggregate values used by the administrator dashboard cards.
 */
exports.getStats = async (req, res, next) => {
  try {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [users, reports, alerts] = await Promise.all([
      User.countDocuments({ isAdmin: false }),
      Report.countDocuments(),
      Report.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
    ]);

    // Returns a flat object because the current frontend dashboard reads
    // the response body directly instead of expecting a nested `data` key.
    res.json({ users, reports, alerts });
  } catch (err) {
    next(err);
  }
};

/**
 * Returns the newest reports for moderation and dashboard review.
 */
exports.getReports = async (req, res, next) => {
  try {
    const reports = await Report.find()
      .populate("userId", "name email")
      .sort({ createdAt: -1 })
      .limit(50);

    const data = reports.map((report) => ({
      id: report._id,
      referenceNumber: report.referenceNumber,
      type: report.type,
      description: report.description,
      location: report.location || "Unknown location",
      when: report.when || "",
      anonymous: report.anonymous,
      sharedWithAuthorities: report.sharedWithAuthorities,
      date: report.createdAt.toISOString().slice(0, 10),
      createdAt: report.createdAt,
      submittedBy: report.anonymous
        ? "Anonymous"
        : report.userId?.name || report.userId?.email || "Registered user",
    }));

    res.json(data);
  } catch (err) {
    next(err);
  }
};

/**
 * Returns a summarized list of registered users for administrative review.
 */
exports.getUsers = async (req, res, next) => {
  try {
    const users = await User.find()
      .select("name email phone verified isAdmin createdAt")
      .sort({ createdAt: -1 })
      .limit(100);

    res.json(
      users.map((user) => ({
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone || "",
        verified: user.verified,
        isAdmin: user.isAdmin,
        createdAt: user.createdAt,
      }))
    );
  } catch (err) {
    next(err);
  }
};

/**
 * Returns the latest saved coordinates for users that have shared location data.
 */
exports.getUserLocations = async (req, res, next) => {
  try {
    const locations = await Location.find()
      .populate("userId", "name email")
      .sort({ updatedAt: -1 })
      .limit(100);

    res.json(
      locations.map((location) => ({
        id: location._id,
        userId: location.userId?._id || null,
        userName: location.userId?.name || location.userId?.email || "Unknown user",
        latitude: location.latitude,
        longitude: location.longitude,
        updatedAt: location.updatedAt,
      }))
    );
  } catch (err) {
    next(err);
  }
};

/**
 * Updates administrator-controlled flags on a report.
 */
exports.updateReport = async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Report not found.",
      });
    }

    if (req.body.sharedWithAuthorities !== undefined) {
      report.sharedWithAuthorities = Boolean(req.body.sharedWithAuthorities);
    }

    await report.save();

    res.json({
      success: true,
      report: {
        id: report._id,
        referenceNumber: report.referenceNumber,
        sharedWithAuthorities: report.sharedWithAuthorities,
      },
    });
  } catch (err) {
    next(err);
  }
};
