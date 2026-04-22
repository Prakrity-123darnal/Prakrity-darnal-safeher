/**
 * Handles profile retrieval and profile-related updates for authenticated users.
 */
const User = require("../models/User");

/**
 * Returns the profile details of the authenticated user.
 */
exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select("-password -verificationToken -resetPasswordToken");
    if (!user) return res.status(404).json({ success: false, message: "User not found." });
    res.json({
      success: true,
      name: user.name,
      email: user.email,
      phone: user.phone,
      avatarUrl: user.avatarUrl,
      emergencyContactName: user.emergencyContactName || "",
      emergencyContactPhone: user.emergencyContactPhone || "",
      emergencyNotifyMethod: user.emergencyNotifyMethod,
      verified: user.verified,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Updates editable profile fields for the authenticated user.
 */
exports.updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: "User not found." });

    if (req.body.email !== undefined) {
      const normalizedEmail = String(req.body.email).trim().toLowerCase();
      if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
        return res.status(400).json({ success: false, message: "Please enter a valid email address." });
      }

      const existingUser = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: user._id },
      });

      if (existingUser) {
        return res.status(400).json({ success: false, message: "Email is already in use." });
      }

      user.email = normalizedEmail;
    }

    const allowed = ["name", "phone", "avatarUrl", "emergencyContactName", "emergencyContactPhone", "emergencyNotifyMethod"];
    allowed.forEach((key) => {
      if (req.body[key] !== undefined) user[key] = req.body[key];
    });
    await user.save();

    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        avatarUrl: user.avatarUrl,
        isAdmin: user.isAdmin,
        verified: user.verified,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Updates configurable application settings for the authenticated user.
 */
exports.updateSettings = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: "User not found." });
    if (req.body.notifications !== undefined) user.notifications = req.body.notifications;
    if (req.body.locationAccuracy !== undefined) user.locationAccuracy = req.body.locationAccuracy;
    if (req.body.preferredLanguage !== undefined) user.preferredLanguage = req.body.preferredLanguage;
    await user.save();
    res.json({ success: true, message: "Settings saved." });
  } catch (err) {
    next(err);
  }
};
