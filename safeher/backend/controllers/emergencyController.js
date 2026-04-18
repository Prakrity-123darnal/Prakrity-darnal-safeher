/**
 * Provides emergency service contact numbers displayed by the application.
 * The dataset is currently defined in code for predictable presentation use.
 */
exports.getEmergencyNumbers = async (req, res, next) => {
  try {
    const data = [
      { name: "Police", number: "100", desc: "National emergency" },
      { name: "Women Helpline", number: "1145", desc: "24/7 support" },
      { name: "Ambulance", number: "102", desc: "Medical emergency" },
    ];
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};
