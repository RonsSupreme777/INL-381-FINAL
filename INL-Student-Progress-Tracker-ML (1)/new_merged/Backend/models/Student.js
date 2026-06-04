const mongoose = require("mongoose");

const moduleSchema = new mongoose.Schema({
  name: String,
  attendance: Number,
  mark: Number,
  risk: String
});

const studentSchema = new mongoose.Schema({
  Student_ID: String,
  First_Name: String,
  Last_Name: String,
  Attendance_Percentage: Number,
  Assignment_Average: Number,
  Late_Submissions: Number,
  Risk_Level: Number,
  Classification: String,
  Email: { type: String, required: true, unique: true, lowercase: true },
  Address: String,
  Assigned_Lecturer: { type: String, lowercase: true },
  Modules: [moduleSchema] // This is the crucial new line!
});

module.exports = mongoose.model("Student", studentSchema);