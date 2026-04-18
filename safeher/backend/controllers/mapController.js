/**
 * Supplies map-oriented data sets used by the safety map interface.
 * These endpoints currently return curated application data suitable for
 * the present application scope and can later be replaced with geographic queries.
 */

/**
 * Returns currently active SOS markers.
 */
exports.getActiveSos = async (req, res, next) => {
  try {
    res.json([]);
  } catch (err) {
    next(err);
  }
};

/**
 * Returns locations that should be highlighted as caution or unsafe areas.
 */
exports.getUnsafeAreas = async (req, res, next) => {
  try {
    res.json([
      { latitude: 27.715, longitude: 85.32, label: "Reported incident", type: "unsafe", category: "incident" },
      { latitude: 27.7128, longitude: 85.3185, label: "Dimly lit street", type: "unsafe", category: "warning" },
    ]);
  } catch (err) {
    next(err);
  }
};

/**
 * Returns nearby support locations such as hospitals and police offices.
 */
exports.getHelpSpots = async (req, res, next) => {
  try {
    res.json([
      { latitude: 27.7098, longitude: 85.3227, label: "City Hospital", type: "safe", category: "hospital" },
      { latitude: 27.7134, longitude: 85.3254, label: "Metro Hospital", type: "safe", category: "hospital" },
      { latitude: 27.7172, longitude: 85.324, label: "Police Post", type: "safe", category: "police" },
      { latitude: 27.7196, longitude: 85.3218, label: "District Police Office", type: "safe", category: "police" },
    ]);
  } catch (err) {
    next(err);
  }
};
