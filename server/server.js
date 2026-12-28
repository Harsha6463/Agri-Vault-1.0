
import "dotenv/config";

import express from "express";
import mongoose from "mongoose";
import cors from "cors";

import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/users.js";
import farmRoutes from "./routes/farms.js";
import loanRoutes from "./routes/loans.js";
import investmentRoutes from "./routes/investments.js";
import transactionRoutes from "./routes/transactions.js";
import documentRoutes from "./routes/documents.js";
import adminRoutes from "./routes/admin.js";
import issueRoutes from "./routes/issues.js";
import contactus from "./routes/contact.js";

import "./cron.js";

const app = express();

// ======================================
// MIDDLEWARE
// ======================================

app.use(cors());
app.use(express.json());

// ======================================
// TEMPORARY API REQUEST LOGGING
// ======================================

app.use((req, res, next) => {
  console.log(
    `${req.method} ${req.originalUrl} | Origin: ${
      req.headers.origin || "unknown"
    }`
  );

  next();
});

// ======================================
// API ROUTES
// ======================================

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/farms", farmRoutes);
app.use("/api/loans", loanRoutes);
app.use("/api/investments", investmentRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/issue", issueRoutes);
app.use("/api/contactus", contactus);

// ======================================
// UPLOADED FILES
// ======================================

app.use("/uploads", express.static("uploads"));

// ======================================
// MONGODB CONNECTION AND SERVER START
// ======================================

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("Connected to MongoDB");

    const PORT = process.env.PORT || 3600;

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });
