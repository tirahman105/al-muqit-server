const express = require("express");
const { body } = require("express-validator");
const router = express.Router();
const { authenticateToken, requireSuperAdmin } = require("../middleware/auth");
const { handleValidationErrors } = require("../middleware/validation");
const {
  createAdmin,
  getAdmins,
  updateAdmin,
  deleteAdmin,
} = require("../controllers/adminController");

// Validation rules
const adminValidation = [
  body("username")
    .isLength({ min: 3 })
    .withMessage("Username must be at least 3 characters"),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
  body("role")
    .isIn(["admin", "superadmin"])
    .withMessage("Valid role is required"),
];

router.use(authenticateToken);

router.get("/", requireSuperAdmin, getAdmins);
router.post(
  "/",
  requireSuperAdmin,
  adminValidation,
  handleValidationErrors,
  createAdmin
);
router.put("/:id", requireSuperAdmin, updateAdmin);
router.delete("/:id", requireSuperAdmin, deleteAdmin);

module.exports = router;
