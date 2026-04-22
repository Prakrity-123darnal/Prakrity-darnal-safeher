/**
 * Authentication middleware for protected and semi-protected API routes.
 * The middleware validates JSON Web Tokens and attaches the authenticated
 * user document to the request object when available.
 */
const jwt = require("jsonwebtoken");
const User = require("../models/User");

/**
 * Requires a valid authentication token before allowing access to the route.
 * On success, the current user document is attached to req.user.
 */
exports.protect = async (req, res, next) => {
  let token = null;

  if (req.headers.authorization?.startsWith("Bearer ")) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, message: "Not authorized. Please log in." });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password -verificationToken -resetPasswordToken");
    if (!user) {
      return res.status(401).json({ success: false, message: "User not found." });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: "Invalid or expired token. Please log in again." });
  }
};

/**
 * Attempts authentication when a token is supplied, but does not block
 * requests that are intentionally designed to support anonymous access.
 */
exports.optionalAuth = async (req, res, next) => {
  let token = null;
  if (req.headers.authorization?.startsWith("Bearer ")) {
    token = req.headers.authorization.split(" ")[1];
  }
  if (!token) return next();
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");
    if (user) req.user = user;
  } catch (_) {}
  next();
};

/**
 * Requires the authenticated user to have administrator privileges.
 * This middleware should be used after `protect`.
 */
exports.adminOnly = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Not authorized. Please log in.",
    });
  }

  if (!req.user.isAdmin) {
    return res.status(403).json({
      success: false,
      message: "Administrator access required.",
    });
  }

  next();
};
