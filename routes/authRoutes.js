const express = require("express");
const { body } = require("express-validator");
const router = express.Router();
const { authenticateToken } = require("../middleware/auth");
const { handleValidationErrors } = require("../middleware/validation");
const {
  login,
  getProfile,
  changePassword,
} = require("../controllers/authController");

// Validation rules
const loginValidation = [
  body("username").notEmpty().withMessage("Username is required"),
  body("password").notEmpty().withMessage("Password is required"),
];

const changePasswordValidation = [
  body("currentPassword")
    .notEmpty()
    .withMessage("Current password is required"),
  body("newPassword")
    .isLength({ min: 6 })
    .withMessage("New password must be at least 6 characters"),
];

router.post("/login", loginValidation, handleValidationErrors, login);
router.get("/profile", authenticateToken, getProfile);
router.put(
  "/change-password",
  authenticateToken,
  changePasswordValidation,
  handleValidationErrors,
  changePassword
);

module.exports = router;
