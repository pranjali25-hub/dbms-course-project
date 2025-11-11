// ✅ Load environment variables FIRST
const path = require("path");
const dotenv = require("dotenv");

// Explicitly tell dotenv where your .env file is
dotenv.config({ path: path.join(__dirname, ".env") });

// Log to confirm
console.log("📄 .env path:", path.join(__dirname, ".env"));
console.log("🔐 JWT_SECRET loaded as:", process.env.JWT_SECRET);

// ✅ Core imports
const express = require("express");
const cors = require("cors");

// ✅ Routes
const authRoutes = require("./routes/auth.js");
const examRoutes = require("./routes/examRoutes.js");
const questionRoutes = require("./routes/questionRoutes.js");
const studentRoutes = require("./routes/studentRoutes.js");

// ✅ Initialize app
const app = express();
app.use(cors());
app.use(express.json());

// ✅ API route mounts
app.use("/api/auth", authRoutes);
app.use("/api/exams", examRoutes);
app.use("/api/questions", questionRoutes);
app.use("/api/students", studentRoutes);

// ✅ Health check route
app.get("/api", (req, res) => {
  res.json({ message: "✅ Server running successfully" });
});

// ✅ Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
