import express from "express";
import { auth, checkRole } from "../middleware/auth.js";
import LoanController from "../controllers/loans.js";

const router = express.Router();
const loanController = new LoanController();

// My loans
router.get("/my-loans", auth, (req, res) => loanController.getMyLoans(req, res));

// My investments (investor only)
router.get("/my-investments", [auth, checkRole(["investor"])], (req, res) => loanController.getMyInvestments(req, res));

// Available loans (investor only)
router.get("/available", [auth, checkRole(["investor"])], (req, res) => loanController.getAvailableLoans(req, res));

// Create loan (farmer only)
router.post("/", [auth, checkRole(["farmer"])], (req, res) => loanController.createLoan(req, res));

// Invest in loan (investor only)
router.post("/:id/invest", [auth, checkRole(["investor"])], (req, res) => loanController.investInLoan(req, res));

// Repay loan (farmer only)
router.post("/:id/repay", [auth, checkRole(["farmer"])], (req, res) => loanController.repayLoan(req, res));

// Get repayment schedule
router.get("/:id/schedule", auth, (req, res) => loanController.getRepaymentSchedule(req, res));

// Admin: View pending investments
router.get("/pending-investments", [auth, checkRole(["admin"])], (req, res) => loanController.getPendingInvestments(req, res));

// Admin: Verify investment
router.post("/verify-investment", [auth, checkRole(["admin"])], (req, res) => loanController.verifyInvestment(req, res));

// Admin: Credit investment
router.post("/credit-investment", [auth, checkRole(["admin"])], (req, res) => loanController.creditInvestment(req, res));

// 🔔 Send repayment reminders (admin only or automated CRON-safe route)
router.get("/send-repayment-reminders", [auth, checkRole(["admin"])], (req, res) => loanController.sendRepaymentReminders(req, res));

export default router;
