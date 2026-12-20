
const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const connectDB = require("./config/db");

const app = express();

// =========================
// MIDDLEWARE
// =========================

app.use(cors());
app.use(express.json());

// Serve uploaded files from persistent storage in production or local storage in development.
if (process.env.NODE_ENV === "production" && !process.env.UPLOADS_DIR) {
  console.warn("UPLOADS_DIR is not set. Uploaded files may be lost when the hosting instance restarts or redeploys.");
}
const uploadsRoot = process.env.UPLOADS_DIR
  ? path.join(process.env.UPLOADS_DIR, "uploads")
  : path.join(__dirname, "uploads");
require("fs").mkdirSync(uploadsRoot, { recursive: true });
app.use("/uploads", express.static(uploadsRoot));

// =========================
// ROUTES
// =========================

const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const resourceRoutes = require("./routes/resourceRoutes");
const noteRoutes = require("./routes/noteRoutes");
const projectRoutes = require("./routes/projectRoutes");
const recommendationRoutes = require("./routes/recommendationRoutes");
const queryRoutes = require("./routes/queryRoutes");
const replyRoutes = require("./routes/replyRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const searchRoutes = require("./routes/searchRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const directoryRoutes = require("./routes/directoryRoutes");

// Use routes
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/resources", resourceRoutes);
app.use("/api/notes", noteRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/recommendations", recommendationRoutes);
app.use("/api/queries", queryRoutes);
app.use("/api/replies", replyRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/directory", directoryRoutes);

// =========================
// HOME ROUTE
// =========================

app.get("/", (req, res) => {
  res.send("Campus Connect Backend Running");
});

// =========================
// GLOBAL ERROR HANDLER
// =========================

app.use((err, req, res, next) => {
  console.error("========== BACKEND ERROR ==========");
  console.error("Method:", req.method);
  console.error("URL:", req.originalUrl);
  console.error("Error Name:", err.name);
  console.error("Error Message:", err.message);
  console.error("Full Error:", err);
  console.error("====================================");

  const status = err.name === "MulterError" || /Only JPG, PNG, and WebP/.test(err.message) ? 400 : 500;
  res.status(status).json({
    message: err.message || "Internal Server Error",
  });
});

// =========================
// SERVER
// =========================

const PORT = process.env.PORT || 5000;

async function startServer() {
  const connected = await connectDB();
  if (connected) {
    try {
      await require("./utils/seedDemoResources")();
    } catch (error) {
      console.error("Demo resource seed failed:", error.message);
    }
  }
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();

