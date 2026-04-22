/**
 * Implements the authentication and account-recovery workflows used by
 * the SafeHer backend, including registration, email verification,
 * login, password reset and current-user retrieval.
 */
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const { validationResult } = require("express-validator");
const User = require("../models/User");
const { sendEmail } = require("../config/email");

const isEmailEnabled = () => {
  const raw = (process.env.EMAIL_ENABLED || "").trim().toLowerCase();
  if (!raw) return true;
  return raw !== "false" && raw !== "0" && raw !== "no" && raw !== "off";
};

const isUserOtpEnabled = () => isEmailEnabled();
const isAdminOtpEnabled = () => false;

/**
 * Generates a signed JSON Web Token for the supplied user identifier.
 */
const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || "7d",
  });

/**
 * Returns the configured administrator email in normalized form.
 */
const getAdminEmail = () => (process.env.ADMIN_EMAIL || "").toLowerCase();
const DEFAULT_FRONTEND_URL = "http://127.0.0.1:5173";

/**
 * Generates a one-time 6-digit verification code.
 */
const generateVerificationOtp = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

/**
 * Produces the client-safe user payload returned in authentication responses.
 */
const serializeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  verified: user.verified,
  avatarUrl: user.avatarUrl,
  isAdmin: user.isAdmin,
});

/**
 * Sends the standard authentication success response payload.
 */
const createAuthResponse = (res, user, statusCode = 200, message) => {
  const token = generateToken(user._id);
  return res.status(statusCode).json({
    success: true,
    ...(message ? { message } : {}),
    user: serializeUser(user),
    token,
  });
};

/**
 * Sends an account-verification OTP email to the supplied user.
 */
const sendVerificationEmail = async (
  user,
  subject = "SafeHer — Verify your email",
) => {
  const otp = user.verificationOtp;
  await sendEmail({
    to: user.email,
    subject,
    text: `Your SafeHer verification OTP is: ${otp}. It expires in 10 minutes.`,
    html: `<p>Your SafeHer verification OTP is:</p><h2>${otp}</h2><p>It expires in 10 minutes.</p>`,
  }).catch(() => {});
};

/**
 * Registers a standard user account and issues a verification email.
 */
exports.signup = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res
        .status(400)
        .json({
          success: false,
          message: errors.array()[0]?.msg || "Validation failed",
          errors: errors.array(),
        });
    }

    const { name, email, phone, password } = req.body;
    const normalizedEmail = email.toLowerCase();

    const exists = await User.findOne({ email: normalizedEmail });
    if (exists) {
      return res
        .status(400)
        .json({ success: false, message: "Email already registered." });
    }

    const otpEnabled = isUserOtpEnabled();
    const verificationOtp = otpEnabled ? generateVerificationOtp() : undefined;
    const verificationTokenExpires = otpEnabled
      ? new Date(Date.now() + 10 * 60 * 1000)
      : undefined;

    const adminEmail = getAdminEmail();
    if (normalizedEmail === adminEmail) {
      return res.status(403).json({
        success: false,
        message: "This account must be created from the admin sign-up page.",
      });
    }

    const user = await User.create({
      name,
      email: normalizedEmail,
      phone: phone || "",
      password,
      verificationOtp,
      verificationTokenExpires,
      isAdmin: false,
      verified: !otpEnabled,
    });

    if (otpEnabled) {
      await sendVerificationEmail(user);
    }

    createAuthResponse(
      res,
      user,
      201,
      otpEnabled
        ? "Account created. Please check your email for OTP verification."
        : "Account created. Email verification is disabled.",
    );
  } catch (err) {
    next(err);
  }
};

/**
 * Registers an administrator account when the configured admin email matches
 * the submitted email address.
 */
exports.adminSignup = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res
        .status(400)
        .json({
          success: false,
          message: errors.array()[0]?.msg || "Validation failed",
          errors: errors.array(),
        });
    }

    const { name, email, phone, password } = req.body;
    const normalizedEmail = email.toLowerCase();
    const adminEmail = getAdminEmail();

    if (!adminEmail || normalizedEmail !== adminEmail) {
      return res.status(403).json({
        success: false,
        message: "Only the configured admin email can create an admin account.",
      });
    }

    const exists = await User.findOne({ email: normalizedEmail });
    if (exists) {
      return res
        .status(400)
        .json({ success: false, message: "Email already registered." });
    }

    const otpEnabled = isAdminOtpEnabled();
    const verificationOtp = otpEnabled ? generateVerificationOtp() : undefined;
    const verificationTokenExpires = otpEnabled
      ? new Date(Date.now() + 10 * 60 * 1000)
      : undefined;

    const user = await User.create({
      name,
      email: normalizedEmail,
      phone: phone || "",
      password,
      verificationOtp,
      verificationTokenExpires,
      isAdmin: true,
      verified: true,
    });

    // Admin accounts do not use OTP/email verification.

    createAuthResponse(
      res,
      user,
      201,
      "Admin account created.",
    );
  } catch (err) {
    next(err);
  }
};

/**
 * Authenticates a standard user account and returns a signed token.
 */
exports.login = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res
        .status(400)
        .json({
          success: false,
          message: errors.array()[0]?.msg || "Validation failed",
        });
    }

    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() }).select(
      "+password",
    );
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "No account found with that email." });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password." });
    }

    if (user.isAdmin) {
      return res.status(403).json({
        success: false,
        message: "Admin accounts must use the admin login page.",
      });
    }

    if (!user.verified) {
      return res.status(403).json({
        success: false,
        requiresVerification: true,
        email: user.email,
        message: "Please verify your email before logging in.",
      });
    }

    createAuthResponse(res, user);
  } catch (err) {
    next(err);
  }
};

/**
 * Authenticates an administrator account and returns a signed token.
 */
exports.adminLogin = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res
        .status(400)
        .json({
          success: false,
          message: errors.array()[0]?.msg || "Validation failed",
        });
    }

    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() }).select(
      "+password",
    );
    if (!user) {
      return res
        .status(404)
        .json({
          success: false,
          message: "No admin account found with that email.",
        });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password." });
    }

    if (!user.isAdmin) {
      return res.status(403).json({
        success: false,
        message:
          "This account is not an admin account. Use the regular login page.",
      });
    }

    // Admin accounts do not require OTP verification.
    if (!user.verified) {
      user.verified = true;
      user.verificationOtp = undefined;
      user.verificationTokenExpires = undefined;
      await user.save({ validateBeforeSave: false });
    }

    createAuthResponse(res, user);
  } catch (err) {
    next(err);
  }
};

/**
 * Validates the email-verification OTP and marks the account as verified.
 */
exports.verifyEmail = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res
        .status(400)
        .json({
          success: false,
          message: errors.array()[0]?.msg || "Validation failed",
        });
    }

    const { email, otp } = req.body;
    const user = await User.findOne({
      email: email.toLowerCase(),
      verificationOtp: otp,
      verificationTokenExpires: { $gt: Date.now() },
    }).select("+verificationOtp +verificationTokenExpires");

    if (!user) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Invalid or expired OTP.",
        });
    }

    user.verified = true;
    user.verificationOtp = undefined;
    user.verificationTokenExpires = undefined;
    await user.save({ validateBeforeSave: false });

    res.json({ success: true, message: "Email verified successfully." });
  } catch (err) {
    next(err);
  }
};

/**
 * Regenerates and resends an email-verification OTP for an unverified user.
 */
exports.resendVerification = async (req, res, next) => {
  try {
    if (!isUserOtpEnabled()) {
      return res.json({
        success: true,
        message: "Email sending is disabled.",
      });
    }
    const { email } = req.body;
    if (!email) {
      return res
        .status(400)
        .json({ success: false, message: "Email is required." });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select(
      "+verificationOtp +verificationTokenExpires",
    );
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "No account found with that email." });
    }

    if (user.isAdmin) {
      return res.status(400).json({
        success: false,
        message: "Admin accounts do not use OTP verification.",
      });
    }

    if (user.verified) {
      return res
        .status(400)
        .json({ success: false, message: "This email is already verified." });
    }

    user.verificationOtp = generateVerificationOtp();
    user.verificationTokenExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save({ validateBeforeSave: false });

    await sendVerificationEmail(
      user,
      user.isAdmin
        ? "SafeHer Admin — Verify your email"
        : "SafeHer — Verify your email",
    );

    res.json({
      success: true,
      message: "Verification OTP sent. Please check your inbox.",
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Starts the password-reset flow for the supplied email address.
 */
exports.forgotPassword = async (req, res, next) => {
  try {
    if (!isEmailEnabled()) {
      return res.json({
        success: true,
        message: "Email sending is disabled.",
      });
    }
    const { email } = req.body;
    const user = await User.findOne({ email: email?.toLowerCase() }).select(
      "+resetPasswordToken +resetPasswordExpires",
    );
    if (!user) {
      return res.json({
        success: true,
        message: "If that email exists, a reset link has been sent.",
      });
    }

    const resetToken = crypto.randomBytes(32).toString("hex");
    user.resetPasswordToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");
    user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000); // 1h
    await user.save({ validateBeforeSave: false });

    const resetUrl = `${process.env.FRONTEND_URL || DEFAULT_FRONTEND_URL}/reset-password?token=${resetToken}`;
    await sendEmail({
      to: user.email,
      subject: "SafeHer — Reset your password",
      text: `Reset link: ${resetUrl}`,
      html: `<p>Click to reset your password:</p><p><a href="${resetUrl}">${resetUrl}</a></p><p>Link expires in 1 hour.</p>`,
    }).catch(() => {});

    res.json({
      success: true,
      message: "If that email exists, a reset link has been sent.",
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Updates the account password after validating a reset token.
 */
exports.resetPassword = async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;
    if (
      !token ||
      !newPassword ||
      typeof token !== "string" ||
      typeof newPassword !== "string"
    ) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Token and new password are required.",
        });
    }

    const nextPassword = newPassword.trim();
    if (
      nextPassword.length < 8 ||
      !/\d/.test(nextPassword) ||
      !/[A-Za-z]/.test(nextPassword)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Password must be at least 8 characters and include at least one letter and one number.",
      });
    }

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    }).select("+password +resetPasswordToken +resetPasswordExpires");

    if (!user) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid or expired reset token." });
    }

    user.password = nextPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    const jwtToken = generateToken(user._id);
    res.json({
      success: true,
      message: "Password reset successfully.",
      token: jwtToken,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Returns the currently authenticated user.
 */
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    res.json({
      success: true,
      user: serializeUser(user),
    });
  } catch (err) {
    next(err);
  }
};
