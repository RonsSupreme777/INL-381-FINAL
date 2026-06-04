const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cors = require("cors");
require("dotenv").config();

const Student = require("./models/Student");
const User = require("./models/User");
const Lecturer = require("./models/Lecturer");
const { auth } = require("./middleware/auth");

const app = express();
app.use(express.json());
app.use(cors());

// CONNECT TO MONGODB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.log(err));

// 🧠 HELPER: The Dynamic Calculation Engine
const calculateStudentData = (studentDoc) => {
  const student = studentDoc.toObject(); 

  let avgMark = 0;
  if (student.Modules && student.Modules.length > 0) {
    const totalMark = student.Modules.reduce((sum, mod) => sum + mod.mark, 0);
    avgMark = Math.round(totalMark / student.Modules.length);
  } else {
    avgMark = student.Assignment_Average || 0; 
  }

  const attendance = student.Attendance_Percentage || 0;
  const performanceScore = (attendance * 0.45) + (avgMark * 0.55);
  const riskScore = Math.max(0, Math.min(100, Math.round(100 - performanceScore)));

  let riskStatus = "Low Risk";
  if (riskScore >= 50) {
    riskStatus = "High Risk";
  } else if (riskScore >= 25) {
    riskStatus = "Medium Risk";
  }

  student.Assignment_Average = avgMark;
  student.Risk_Score = riskScore;
  student.Risk_Status = riskStatus;

  delete student.Late_Submissions;

  return student;
};

// --- AUTH ROUTES ---
app.post("/activate", async (req, res) => {
  try {
    const { email, password, role } = req.body;
    const cleanEmail = email.toLowerCase().trim();

    if (role === 'student') {
      const studentExists = await Student.findOne({ Email: cleanEmail });
      if (!studentExists) return res.status(404).send("Student email not found in records.");
    } else if (role === 'lecturer') {
      const lecturerExists = await Lecturer.findOne({ Email: cleanEmail });
      if (!lecturerExists) return res.status(404).send("Lecturer email not found in records.");
    }

    const alreadyUser = await User.findOne({ email: cleanEmail });
    if (alreadyUser) return res.status(400).send("Account already active.");

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ email: cleanEmail, password: hashedPassword, role });
    await user.save();

    res.send(`${role.charAt(0).toUpperCase() + role.slice(1)} account activated!`);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).send("User not found");

    const validPass = await bcrypt.compare(password, user.password);
    if (!validPass) return res.status(400).send("Invalid password");

    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );
    res.json({ token });
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// --- LECTURER ROUTE ---
app.get("/students", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).send("User not found");

    const lecturerEmail = user.email.toLowerCase().trim();
    const students = await Student.find({ Assigned_Lecturer: lecturerEmail });

    const processedStudents = students.map(calculateStudentData);
    res.json(processedStudents);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// --- STUDENT ROUTE ---
app.get("/my-data", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    const student = await Student.findOne({ Email: user.email });

    if (!student) return res.status(404).send("Student not found");

    const processedStudent = calculateStudentData(student);
    res.json(processedStudent);
  } catch (err) {
    res.status(500).send(err.message);
  }
});
app.get("/risk-prediction/:studentId", auth, async (req, res) => {
  try {
    const student = await Student.findById(req.params.studentId);
    if (!student) return res.status(404).json({ error: "Student not found" });

    const processedStudent = calculateStudentData(student);
    
    const riskScore = processedStudent.Risk_Score;
    const riskLevel = riskScore >= 50 ? 1 : 0;
    const classification = riskLevel === 1 ? "High Risk" : "Low Risk";
    const confidence = riskLevel === 1 ? riskScore : 100 - riskScore;

    res.json({
      studentId: req.params.studentId,
      risk_level: riskLevel,
      classification: classification,
      confidence: confidence,
      risk_probability: riskScore,
    });
  } catch (err) {
    res.status(500).json({ error: "Prediction failed", detail: err.message });
  }
});
app.listen(5000, () => console.log("🚀 Server running on port 5000"));
