/**
 * Defines account-related routes such as registration, login,
 * verification, password recovery and current-user retrieval.
 */
const express = require("express");
const { body } = require("express-validator");
const router = express.Router();
const authController = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

// Validation rules applied to user and administrator registration.
const signupValidation = [
  body("name").trim().notEmpty().withMessage("Name is required").isLength({ max: 100 }).withMessage("Name too long"),
  body("email").trim().isEmail().withMessage("Valid email is required"),
  body("password")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters")
    .matches(/\d/)
    .withMessage("Password must contain a number")
    .matches(/[A-Za-z]/)
    .withMessage("Password must contain a letter"),
];
const loginValidation = [
  body("email").trim().isEmail().withMessage("Valid email is required"),
  body("password").notEmpty().withMessage("Password is required"),
];

// Public authentication routes.
router.post("/signup", signupValidation, authController.signup);
router.post("/register", signupValidation, authController.signup);
router.post("/admin/signup", signupValidation, authController.adminSignup);
router.post("/admin/register", signupValidation, authController.adminSignup);
router.post("/login", loginValidation, authController.login);
router.post("/admin/login", loginValidation, authController.adminLogin);
router.post(
  "/verify-email",
  [
    body("email").trim().isEmail().withMessage("Valid email is required"),
    body("otp")
      .trim()
      .matches(/^\d{6}$/)
      .withMessage("Valid 6-digit OTP is required"),
  ],
  authController.verifyEmail
);
router.post("/resend-verification", body("email").trim().isEmail().withMessage("Valid email required"), authController.resendVerification);
router.post("/forgot-password", body("email").trim().isEmail().withMessage("Valid email required"), authController.forgotPassword);
router.post("/reset-password", authController.resetPassword);

// Protected route for the currently authenticated user.
router.get("/me", protect, authController.getMe);

module.exports = router;
