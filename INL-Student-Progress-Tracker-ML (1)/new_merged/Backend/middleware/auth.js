const jwt = require("jsonwebtoken");

const auth = (req, res, next) => {
  // 1. Get the header
  const authHeader = req.headers.authorization;

  if (!authHeader) return res.status(401).send("Access Denied: No token provided");

  // 2. STRIP THE "BEARER " PART (Crucial!)
  // This turns "Bearer abc123xyz" into just "abc123xyz"
  const token = authHeader.startsWith("Bearer ") 
    ? authHeader.split(" ")[1] 
    : authHeader;

  try {
    const verified = jwt.verify(token, process.env.JWT_SECRET);
    req.user = verified;
    next();
  } catch (err) {
    // This is where your 400 error was coming from!
    res.status(400).send("Invalid Token");
  }
};

// Updated to match your database role: "lecturer"
const isTeacher = (req, res, next) => {
  if (req.user.role !== "lecturer") {
    return res.status(403).send("Lecturers only");
  }
  next();
};

module.exports = { auth, isTeacher };