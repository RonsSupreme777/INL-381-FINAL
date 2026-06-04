const mongoose = require("mongoose");

const lecturerSchema = new mongoose.Schema({
  First_Name: String,
  Last_Name: String,
  Email: { type: String, unique: true, lowercase: true },
  Department: String
});

module.exports = mongoose.model("Lecturer", lecturerSchema);