import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import plannerRouter from "./routes/planner.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS
app.use(cors());

// Parse requests
app.use(express.json());

// Routes
app.use("/api", plannerRouter);

// Basic health check
app.get("/health", (req, res) => {
  res.status(200).json({ status: "healthy", timestamp: new Date() });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Unhandled exception:", err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`=============================================`);
  console.log(`🚀 WanderFlow Backend Server running on port ${PORT}`);
  console.log(`=============================================`);
});
