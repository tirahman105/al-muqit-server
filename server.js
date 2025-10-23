const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log("MongoDB Error:", err));

// Student Model
const Student = mongoose.model("Student", {
  studentName: String,
  studentAge: Number,
  gender: String,
  parentName: String,
  facebookLink: String,
  email: String,
  phone: String,
  address: String,
  country: String,
  course: String,
  classType: String,
  status: { type: String, default: "Pending" },
  registrationDate: { type: Date, default: Date.now },
});

// Routes

// Student Registration
app.post("/api/students", async (req, res) => {
  try {
    const student = new Student(req.body);
    await student.save();
    res.status(201).json({ message: "Registration successful", student });
  } catch (error) {
    res
      .status(400)
      .json({ message: "Registration failed", error: error.message });
  }
});

// Get all students
// app.get("/api/students", async (req, res) => {
//   try {
//     const students = await Student.find().sort({ registrationDate: -1 });
//     res.json(students);
//   } catch (error) {
//     res.status(500).json({ message: "Failed to fetch students" });
//   }
// });

// Get all students with filtering and pagination
app.get("/api/students", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Filter object create
    const filter = {};

    // Course filter
    if (req.query.course) {
      filter.course = req.query.course;
    }

    // Class Type filter
    if (req.query.classType) {
      filter.classType = req.query.classType;
    }

    // Status filter
    if (req.query.status) {
      filter.status = req.query.status;
    }

    // Search by student name or parent name
    if (req.query.search) {
      filter.$or = [
        { studentName: { $regex: req.query.search, $options: "i" } },
        { parentName: { $regex: req.query.search, $options: "i" } },
      ];
    }

    // Get students with filters
    const students = await Student.find(filter)
      .sort({ registrationDate: -1 })
      .skip(skip)
      .limit(limit);

    // Get total count for pagination
    const total = await Student.countDocuments(filter);
    const totalPages = Math.ceil(total / limit);

    res.json({
      success: true,
      data: students,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch students",
      error: error.message,
    });
  }
});

// Get statistics for filters
app.get("/api/students/stats", async (req, res) => {
  try {
    const total = await Student.countDocuments();
    const courseStats = await Student.aggregate([
      {
        $group: {
          _id: "$course",
          count: { $sum: 1 },
        },
      },
    ]);

    const classTypeStats = await Student.aggregate([
      {
        $group: {
          _id: "$classType",
          count: { $sum: 1 },
        },
      },
    ]);

    res.json({
      success: true,
      data: {
        total,
        courseStats,
        classTypeStats,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch statistics",
      error: error.message,
    });
  }
});

// Get student by ID - ETA ADD KORUN
app.get("/api/students/:id", async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }
    res.json(student);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch student" });
  }
});

// Update student
app.put("/api/students/:id", async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.json({ message: "Student updated successfully", student });
  } catch (error) {
    res
      .status(400)
      .json({ message: "Failed to update student", error: error.message });
  }
});

// Delete student
app.delete("/api/students/:id", async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.json({ message: "Student deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete student" });
  }
});

// Admin Login
// app.post("/api/admin/login", async (req, res) => {
//   try {
//     const { username, password } = req.body;

//     // Hardcoded admin for demo
//     if (username === "admin" && password === "admin123") {
//       res.json({
//         message: "Login successful",
//         token: "demo-token",
//         admin: { username: "admin" },
//       });
//     } else {
//       res.status(401).json({ message: "Invalid credentials" });
//     }
//   } catch (error) {
//     res.status(500).json({ message: "Login failed" });
//   }
// });

// Admin Login with Environment Variables
app.post("/api/admin/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "admin";
    const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin1234";

    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
      res.json({
        message: "Login successful",
        token: "admin-auth-token-2024",
        admin: { username: username },
      });
    } else {
      res.status(401).json({ message: "Invalid credentials" });
    }
  } catch (error) {
    res.status(500).json({ message: "Login failed" });
  }
});

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "OK", message: "Server is running" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
