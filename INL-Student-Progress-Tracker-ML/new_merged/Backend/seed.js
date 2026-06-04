const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Student = require("./models/Student");
const User = require("./models/User");
const Lecturer = require("./models/Lecturer");
require("dotenv").config();

const firstNames = ["Thabo", "Sarah", "Lerato", "Johan", "Sipho", "Ananya", "Liam", "Zanele", "Ethan", "Naledi", "Chloe", "Michael", "Ruben", "Buhle", "David", "Jessica", "Kagiso", "Emma", "Daniel", "Mia", "Tshepo", "Olivia", "Luke", "Nomsa", "Matthew", "Grace", "Kamogelo", "Sophie", "Aisha", "Connor"];
const lastNames = ["Mbeki", "Connor", "Ndlovu", "van der Merwe", "Nkosi", "Patel", "Smith", "Dlamini", "Naidoo", "Botha", "Khumalo", "Williams", "Brown", "Jones", "Petersen", "Jacobs", "Mokoena", "Fourie", "Govender", "Louw", "Mahlangu", "Steyn", "Coetzee", "Venter", "Pillay", "Smit", "Radebe", "Burger", "Meyer", "Zuma"];

const seedDatabase = async () => {
  try {
    console.log("Connecting to MongoDB Atlas...");
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("🚀 Connection Successful!");

    await Student.deleteMany({});
    await User.deleteMany({});
    await Lecturer.deleteMany({});

    const commonPassword = await bcrypt.hash("password123", 10);

    const lecturerA = { First_Name: "Dr. Smith", Last_Name: "Lecturer", Email: "smith@belgiumcampus.ac.za", Department: "IT" };
    const lecturerB = { First_Name: "Prof. Jones", Last_Name: "Lecturer", Email: "jones@belgiumcampus.ac.za", Department: "Data Science" };

    const studentData = [];
    const userData = [];

    for (let i = 1; i <= 30; i++) {
      const studentEmail = `student${i}@belgiumcampus.ac.za`;
      const assignedTo = i <= 15 ? lecturerA.Email : lecturerB.Email;
      
      const firstName = firstNames[i - 1] || "Student";
      const lastName = lastNames[i - 1] || "User";

      // 🧠 FIXED DATA TIERS FOR PREDICTABLE TESTING
      let baseMark, baseAttendance, lateSubs;

      if (i <= 10) {
        // Students 1-10: High Achievers (Low Risk)
        baseMark = 85; 
        baseAttendance = 95;
        lateSubs = 0;
      } else if (i <= 20) {
        // Students 11-20: Average Students (Medium Risk)
        baseMark = 65; 
        baseAttendance = 75;
        lateSubs = 2;
      } else {
        // Students 21-30: Struggling Students (High Risk)
        baseMark = 42; 
        baseAttendance = 50;
        lateSubs = 4;
      }

      // Hardcoded modules based on the tier
      const studentModules = [
        { name: "Programming 2 (C#)", mark: baseMark + 2, attendance: baseAttendance },
        { name: "Database Design", mark: baseMark - 5, attendance: baseAttendance + 5 },
        { name: "Web Programming", mark: baseMark + 8, attendance: baseAttendance - 5 },
        { name: "Information Systems", mark: baseMark, attendance: baseAttendance },
        { name: "Statistics", mark: baseMark - 10, attendance: baseAttendance - 10 }
      ];

      studentData.push({
        Student_ID: `BC${200 + i}`,
        First_Name: firstName,
        Last_Name: lastName,
        Email: studentEmail,
        Attendance_Percentage: baseAttendance,
        Late_Submissions: lateSubs,
        Assigned_Lecturer: assignedTo,
        Modules: studentModules
      });

      userData.push({ email: studentEmail, password: commonPassword, role: "student" });
    }

    const lecturerUsers = [
      { email: lecturerA.Email, password: commonPassword, role: "lecturer" },
      { email: lecturerB.Email, password: commonPassword, role: "lecturer" }
    ];

    await Student.insertMany(studentData);
    await Lecturer.insertMany([lecturerA, lecturerB]);
    await User.insertMany([...userData, ...lecturerUsers]);

    console.log("--- SEEDING COMPLETE ---");
    console.log("🌱 30 Static Students added (10 Low Risk, 10 Med Risk, 10 High Risk).");
    process.exit(0);
  } catch (err) {
    console.error("❌ Seeding Error:", err.message);
    process.exit(1);
  }
};

seedDatabase();