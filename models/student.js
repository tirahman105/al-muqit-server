const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
  studentName: {
    type: String,
    required: [true, "Student name is required"],
    trim: true,
  },
  studentAge: {
    type: Number,
    required: [true, "Student age is required"],
    min: [3, "Age must be at least 3 years"],
    max: [80, "Age must be less than 80 years"],
  },
  gender: {
    type: String,
    required: [true, "Gender is required"],
    enum: ["Male", "Female"],
  },
  parentName: {
    type: String,
    required: [true, "Parent name is required"],
    trim: true,
  },
  facebookLink: {
    type: String,
    validate: {
      validator: function (v) {
        return !v || v.match(/^https:\/\/www\.facebook\.com\/.+/);
      },
      message: "Please provide a valid Facebook profile URL",
    },
  },
  email: {
    type: String,
    required: [true, "Email is required"],
    lowercase: true,
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
      "Please provide a valid email",
    ],
  },
  phone: {
    type: String,
    required: [true, "Phone number is required"],
    match: [/^\+?[\d\s-()]+$/, "Please provide a valid phone number"],
  },
  address: {
    type: String,
    required: [true, "Address is required"],
    trim: true,
  },
  country: {
    type: String,
    required: [true, "Country is required"],
    trim: true,
  },
  course: {
    type: String,
    required: [true, "Course selection is required"],
    enum: [
      "Basic Quran",
      "Hifzul Quran",
      "Tajweed",
      "Dua",
      "Salat",
      "Quran Mashk",
      "Prophet Stories",
      "Tajweed & Masnun Dua",
    ],
  },
  classType: {
    type: String,
    required: [true, "Class type is required"],
    enum: ["One-to-One", "Batch System"],
  },
  status: {
    type: String,
    default: "Pending",
    enum: ["Pending", "Approved", "Rejected"],
  },
  notes: {
    type: String,
    trim: true,
  },
  registrationDate: {
    type: Date,
    default: Date.now,
  },
  lastUpdated: {
    type: Date,
    default: Date.now,
  },
});

// Update lastUpdated before saving
studentSchema.pre("save", function (next) {
  this.lastUpdated = Date.now();
  next();
});

module.exports = mongoose.model("Student", studentSchema);
