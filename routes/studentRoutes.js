const express = require("express");
const { body } = require("express-validator");
const router = express.Router();
const { authenticateToken } = require("../middleware/auth");
const { handleValidationErrors } = require("../middleware/validation");
const {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
  getStatistics,
} = require("../controllers/studentController");

// Validation rules
const studentValidation = [
  body("studentName").notEmpty().withMessage("Student name is required"),
  body("studentAge")
    .isInt({ min: 3, max: 80 })
    .withMessage("Age must be between 3 and 80"),
  body("gender")
    .isIn(["Male", "Female"])
    .withMessage("Gender must be Male or Female"),
  body("parentName").notEmpty().withMessage("Parent name is required"),
  body("email").isEmail().withMessage("Valid email is required"),
  body("phone").notEmpty().withMessage("Phone number is required"),
  body("address").notEmpty().withMessage("Address is required"),
  body("country").notEmpty().withMessage("Country is required"),
  body("course")
    .isIn([
      "Basic Quran",
      "Hifzul Quran",
      "Tajweed",
      "Dua",
      "Salat",
      "Quran Mashk",
      "Prophet Stories",
      "Tajweed & Masnun Dua",
    ])
    .withMessage("Valid course selection is required"),
  body("classType")
    .isIn(["One-to-One", "Batch System"])
    .withMessage("Valid class type is required"),
];

// Public routes
router.post("/", studentValidation, handleValidationErrors, createStudent);

// Protected routes
router.get("/", authenticateToken, getStudents);
router.get("/stats", authenticateToken, getStatistics);
router.get("/:id", authenticateToken, getStudentById);
router.put(
  "/:id",
  authenticateToken,
  studentValidation,
  handleValidationErrors,
  updateStudent
);
router.delete("/:id", authenticateToken, deleteStudent);

module.exports = router;
