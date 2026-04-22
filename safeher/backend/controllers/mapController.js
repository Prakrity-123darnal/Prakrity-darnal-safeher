/**
 * Supplies map-oriented data sets used by the safety map interface.
 * These endpoints currently return curated application data suitable for
 * the present application scope and can later be replaced with geographic queries.
 */
const Activity = require("../models/Activity");
const Report = require("../models/Report");

const HELP_SPOTS = [
  { id: "hospital-1", latitude: 27.7098, longitude: 85.3227, label: "City Hospital", type: "safe", category: "hospital" },
  { id: "hospital-2", latitude: 27.7134, longitude: 85.3254, label: "Metro Hospital", type: "safe", category: "hospital" },
  { id: "police-1", latitude: 27.7172, longitude: 85.324, label: "Police Post", type: "safe", category: "police" },
  { id: "police-2", latitude: 27.7196, longitude: 85.3218, label: "District Police Office", type: "safe", category: "police" },
];

/**
 * Returns currently active SOS markers.
 */
exports.getActiveSos = async (req, res, next) => {
  try {
    const since = new Date(Date.now() - 2 * 60 * 60 * 1000);
    const events = await Activity.find({
      type: "sos_activated",
      createdAt: { $gte: since },
      "metadata.latitude": { $ne: null },
      "metadata.longitude": { $ne: null },
    })
      .sort({ createdAt: -1 })
      .limit(20);

    res.json(
      events.map((event) => ({
        id: event._id,
        latitude: event.metadata.latitude,
        longitude: event.metadata.longitude,
        label: event.title,
        type: "sos",
        category: "emergency",
        createdAt: event.createdAt,
      }))
    );
  } catch (err) {
    next(err);
  }
};

/**
 * Returns locations that should be highlighted as caution or unsafe areas.
 */
exports.getUnsafeAreas = async (req, res, next) => {
  try {
    const reports = await Report.find({
      latitude: { $ne: null },
      longitude: { $ne: null },
    })
      .sort({ createdAt: -1 })
      .limit(30);

    res.json(
      reports.map((report) => ({
        id: report._id,
        latitude: report.latitude,
        longitude: report.longitude,
        label: report.location || `${report.type} incident`,
        type: "unsafe",
        category: report.type,
        createdAt: report.createdAt,
      }))
    );
  } catch (err) {
    next(err);
  }
};

/**
 * Returns nearby support locations such as hospitals and police offices.
 */
exports.getHelpSpots = async (req, res, next) => {
  try {
    res.json(HELP_SPOTS);
  } catch (err) {
    next(err);
  }
};
