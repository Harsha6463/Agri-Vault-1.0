import Loan from "../models/Loan.js";
import Farm from "../models/Farm.js";
import Transaction from "../models/Transaction.js";
import { sendEmail } from "../services/emailService.js";
import User from "../models/User.js";

class LoanController {
  // =========================================
  // GET FARMER'S LOANS
  // =========================================
  async getMyLoans(req, res) {
    try {
      const userFarms = await Farm.find({
        farmer: req.user.userId,
      }).select("_id");

      const farmIds = userFarms.map((farm) => farm._id);

      const loans = await Loan.find({
        farm: { $in: farmIds },
      })
        .populate("investors.investor")
        .populate("farm");

      // Correct old records where all installments
      // have been paid but loan status is not completed.
      for (const loan of loans) {
        const schedule = loan.repaymentSchedule || [];

        const allPaymentsCompleted =
          schedule.length > 0 &&
          schedule.every((payment) => payment.status === "paid");

        if (allPaymentsCompleted && loan.status !== "completed") {
          loan.status = "completed";
          await loan.save();
        }
      }

      res.status(200).json(loans);
    } catch (err) {
      console.error("Get My Loans Error:", err);
      res.status(500).json({ message: "Server error" });
    }
  }

  // =========================================
  // GET INVESTOR'S INVESTMENTS
  // =========================================
  async getMyInvestments(req, res) {
    try {
      const loans = await Loan.find({
        "investors.investor": req.user.userId,
      })
        .populate("farm")
        .populate("investors.investor");

      res.status(200).json(loans);
    } catch (err) {
      console.error("Get My Investments Error:", err);
      res.status(500).json({ message: "Server error" });
    }
  }

  // =========================================
  // GET AVAILABLE LOANS
  // =========================================
  async getAvailableLoans(req, res) {
    try {
      const loans = await Loan.find({
        status: "pending",
      })
        .populate("farm")
        .populate("investors.investor");

      res.status(200).json({
        loans,
        investorId: req.user.userId,
      });
    } catch (err) {
      console.error("Get Available Loans Error:", err);
      res.status(500).json({ message: "Server error" });
    }
  }

  // =========================================
  // CREATE LOAN
  // =========================================
  async createLoan(req, res) {
    try {
      const { farmId, amount, interestRate, duration } = req.body;

      const loanAmount = Number(amount);
      const rate = Number(interestRate);
      const months = Number(duration);

      if (
        !farmId ||
        !Number.isFinite(loanAmount) ||
        loanAmount <= 0 ||
        !Number.isFinite(rate) ||
        rate < 0 ||
        !Number.isInteger(months) ||
        months <= 0
      ) {
        return res.status(400).json({
          message: "Please provide valid loan details",
        });
      }

      const farm = await Farm.findOne({
        _id: farmId,
        farmer: req.user.userId,
      });

      if (!farm) {
        return res.status(404).json({
          message: "Farm not found",
        });
      }

      const loan = new Loan({
        farm: farmId,
        amount: loanAmount,
        interestRate: rate,
        duration: months,
        status: "pending",
        repaymentSchedule: this.generateRepaymentSchedule(
          loanAmount,
          rate,
          months
        ),
      });

      await loan.save();

      const user = await User.findById(req.user.userId).select(
        "email firstName lastName"
      );

      if (user?.email) {
        await sendEmail(
          user.email,
          "Farm IT - Loan Request Submitted",
          `
          <div style="font-family:Arial,sans-serif;background:#f0f9ff;padding:25px;border-radius:12px;">
            <h2 style="color:#0d6efd;">Loan Request Submitted</h2>
            <p>Dear <strong>${user.firstName || ""} ${user.lastName || ""}</strong>,</p>
            <p>Your loan request has been received.</p>
            <p>Loan Amount: <strong>₹${loanAmount}</strong></p>
            <p>Interest Rate: <strong>${rate}%</strong></p>
            <p>Duration: <strong>${months} months</strong></p>
            <p>Your request is currently under review.</p>
            <p>Best regards,<br><strong>Farm IT Team</strong></p>
          </div>
          `
        );
      }

      res.status(201).json(loan);
    } catch (err) {
      console.error("Create Loan Error:", err);
      res.status(500).json({
        message: "Server error",
        error: err.message,
      });
    }
  }

  // =========================================
  // INVEST IN LOAN
  // =========================================
  async investInLoan(req, res) {
    try {
      const { amount } = req.body;

      // Always use the authenticated investor ID.
      const investorId = req.user.userId;
      const investmentAmount = Number(amount);

      if (
        !Number.isFinite(investmentAmount) ||
        investmentAmount <= 0
      ) {
        return res.status(400).json({
          message: "Invalid investment amount",
        });
      }

      const loan = await Loan.findById(req.params.id);

      if (!loan) {
        return res.status(404).json({
          message: "Loan not found",
        });
      }

      if (loan.status !== "pending") {
        return res.status(400).json({
          message: "Loan is not available for investment",
        });
      }

      const totalInvested =
        loan.investors.reduce(
          (sum, inv) => sum + Number(inv.amount || 0),
          0
        ) + investmentAmount;

      if (totalInvested > Number(loan.amount)) {
        return res.status(400).json({
          message: "Investment exceeds loan amount",
        });
      }

      loan.investors.push({
        investor: investorId,
        amount: investmentAmount,
      });

      const farm = await Farm.findById(loan.farm);
      const investor = await User.findById(investorId).select(
        "email firstName lastName"
      );

      await loan.save();

      if (investor?.email) {
        await sendEmail(
          investor.email,
          "Farm IT - Loan Investment Submitted",
          `
          <div style="font-family:Arial,sans-serif;background:#f1fdf7;padding:25px;border-radius:12px;">
            <h2 style="color:#28a745;">Investment Received</h2>
            <p>Dear ${investor.firstName || ""} ${investor.lastName || ""},</p>
            <p>Your investment of <strong>₹${investmentAmount}</strong> has been submitted.</p>
            <p>Farm: <strong>${farm?.name || "Farm"}</strong></p>
            <p>Your investment is awaiting verification.</p>
            <p>Regards,<br>Farm IT Team</p>
          </div>
          `
        );
      }

      res.status(200).json({
        message: "Investment successful",
        loan,
      });
    } catch (err) {
      console.error("Invest In Loan Error:", err);
      res.status(500).json({
        message: "Server error",
        error: err.message,
      });
    }
  }

  // =========================================
  // REPAY LOAN
  // =========================================
  async repayLoan(req, res) {
    let transaction = null;

    try {
      const { amount } = req.body;
      const fromUserId = req.user.userId;

      const paidAmount = Number(amount);

      if (!Number.isFinite(paidAmount) || paidAmount <= 0) {
        return res.status(400).json({
          message: "Please enter a valid repayment amount",
        });
      }

      const loan = await Loan.findById(req.params.id).populate("farm");

      if (!loan) {
        return res.status(404).json({
          message: "Loan not found",
        });
      }

      // Verify that the logged-in user owns this loan.
      if (
        !loan.farm ||
        loan.farm.farmer.toString() !== fromUserId.toString()
      ) {
        return res.status(403).json({
          message: "You are not authorized to repay this loan",
        });
      }

      // Do not allow repayment after completion.
      if (loan.status === "completed") {
        return res.status(400).json({
          message: "This loan has already been completed",
        });
      }

      const user = await User.findById(fromUserId).select(
        "email firstName lastName"
      );

      if (!user) {
        return res.status(404).json({
          message: "User not found",
        });
      }

      const schedule = loan.repaymentSchedule || [];

      if (schedule.length === 0) {
        return res.status(400).json({
          message: "No repayment schedule found",
        });
      }

      const today = new Date();

      // Update overdue installment statuses.
      schedule.forEach((payment) => {
        if (
          payment.status === "pending" &&
          new Date(payment.dueDate) < today
        ) {
          payment.status = "overdue";
        }
      });

      // Find the first unpaid installment.
      const unpaidPayment = schedule.find(
        (payment) =>
          payment.status === "pending" ||
          payment.status === "overdue"
      );

      if (!unpaidPayment) {
        const allPaid = schedule.every(
          (payment) => payment.status === "paid"
        );

        if (allPaid) {
          loan.status = "completed";
          await loan.save();
        }

        return res.status(400).json({
          message: "No unpaid payments found",
        });
      }

      const dueDate = new Date(unpaidPayment.dueDate);
      const baseAmount = Number(unpaidPayment.amount);

      const overdueDays = Math.max(
        0,
        Math.floor(
          (today.getTime() - dueDate.getTime()) /
            (1000 * 60 * 60 * 24)
        )
      );

      // Penalty calculation.
      const penaltyRate = baseAmount > 10000 ? 5 : 2;

      const overdueAmount =
        overdueDays > 0
          ? penaltyRate * overdueDays
          : 0;

      const expectedAmount = Number(
        (baseAmount + overdueAmount).toFixed(2)
      );

      const paidAmountInPaise = Math.round(paidAmount * 100);
      const expectedAmountInPaise = Math.round(
        expectedAmount * 100
      );

      if (paidAmountInPaise !== expectedAmountInPaise) {
        return res.status(400).json({
          message: `Please pay the exact amount of ₹${expectedAmount.toFixed(2)}`,
          expectedAmount,
          baseAmount,
          overdueAmount,
          overdueDays,
        });
      }

      // Find a valid recipient from the loan's investors.
      const investorEntry = loan.investors.find(
        (inv) =>
          inv.status === "debited" ||
          inv.status === "verified" ||
          !inv.status
      );

      if (!investorEntry) {
        return res.status(400).json({
          message: "No eligible investor found for repayment",
        });
      }

      const toUserId = investorEntry.investor?._id ||
        investorEntry.investor;

      // Mark installment as paid.
      unpaidPayment.status = "paid";
      unpaidPayment.paidDate = today;
      unpaidPayment.overdueAmount = overdueAmount;

      const totalInstallments = schedule.length;

      const paidInstallments = schedule.filter(
        (payment) => payment.status === "paid"
      ).length;

      const repaymentProgress =
        totalInstallments > 0
          ? Math.round(
              (paidInstallments / totalInstallments) * 100
            )
          : 0;

      // Determine loan completion.
      const allPaymentsCompleted =
        totalInstallments > 0 &&
        schedule.every(
          (payment) => payment.status === "paid"
        );

      if (allPaymentsCompleted) {
        loan.status = "completed";
      }

      // Save transaction and loan.
      transaction = new Transaction({
        type: "repayment",
        amount: expectedAmount,
        loan: loan._id,
        from: fromUserId,
        to: toUserId,
      });

      await transaction.save();

      try {
        await loan.save();
      } catch (saveError) {
        await Transaction.findByIdAndDelete(transaction._id);
        transaction = null;
        throw saveError;
      }

      const nextPayment = schedule.find(
        (payment) =>
          payment.status === "pending" ||
          payment.status === "overdue"
      );

      // Next installment email section.
      let nextDueHTML = "";

      if (nextPayment) {
        const nextDueDate = new Date(
          nextPayment.dueDate
        ).toLocaleDateString("en-IN");

        nextDueHTML = `
          <div style="margin-top:25px;background:#171B36;border:1px solid #454B70;border-radius:14px;padding:22px;">
            <p style="color:#A5B4FC;font-size:12px;font-weight:bold;">
              UPCOMING INSTALLMENT
            </p>
            <h3 style="color:#FFFFFF;">Your Next Payment</h3>
            <p style="color:#A5A9C7;">
              Due Date:
              <strong style="color:#FFFFFF;">${nextDueDate}</strong>
            </p>
            <p style="color:#A5A9C7;">
              Amount Due:
              <strong style="color:#6EE7B7;">
                ₹${Number(nextPayment.amount).toFixed(2)}
              </strong>
            </p>
          </div>
        `;
      }

      const completionHTML = allPaymentsCompleted
        ? `
          <div style="margin-top:25px;background:#123B35;border:1px solid #34D399;border-radius:14px;padding:25px;text-align:center;">
            <h3 style="color:#6EE7B7;">Congratulations!</h3>
            <p style="color:#D1FAE5;">
              All your loan repayments have been completed successfully.
              You have successfully cleared your loan with Farm IT.
            </p>
          </div>
        `
        : nextDueHTML;

      // Repayment confirmation email.
      const emailHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Farm IT - Repayment Confirmation</title>
      </head>
      <body style="margin:0;padding:25px 10px;background:#0B1020;font-family:Arial,sans-serif;">
        <table width="100%" cellpadding="0" cellspacing="0">
          <tr>
            <td align="center">
              <table width="600" cellpadding="0" cellspacing="0"
                style="max-width:600px;width:100%;background:#11172D;border:1px solid #303858;border-radius:18px;overflow:hidden;">

                <tr>
                  <td align="center" style="padding:35px 25px;background:#22204A;">
                    <p style="color:#A5B4FC;font-size:12px;letter-spacing:3px;">
                      FARM IT FINANCE
                    </p>
                    <h1 style="color:#FFFFFF;">FARM IT</h1>
                    <p style="color:#C7D2FE;">Smart Farming. Better Future.</p>
                    <p style="background:#164E46;color:#A7F3D0;padding:10px;border-radius:25px;">
                      ✓ PAYMENT SUCCESSFUL
                    </p>
                  </td>
                </tr>

                <tr>
                  <td style="padding:30px 25px;">
                    <h2 style="color:#FFFFFF;">Repayment Confirmed!</h2>

                    <p style="color:#A5AEC8;line-height:1.8;">
                      Hello <strong style="color:#FFFFFF;">
                        ${user.firstName || ""} ${user.lastName || ""}
                      </strong>,
                      <br>Your loan repayment has been successfully processed.
                    </p>

                    <div style="margin-top:25px;background:#192442;border:1px solid #46577B;border-radius:16px;padding:28px;text-align:center;">
                      <p style="color:#A5B4FC;letter-spacing:2px;">
                        TOTAL AMOUNT PAID
                      </p>
                      <h1 style="color:#6EE7B7;font-size:38px;">
                        ₹${expectedAmount.toFixed(2)}
                      </h1>
                      <p style="color:#A7F3D0;">✓ Transaction Completed</p>
                    </div>

                    <h3 style="color:#FFFFFF;margin-top:30px;">
                      Payment Breakdown
                    </h3>

                    <table width="100%" cellpadding="12"
                      style="background:#171E36;border:1px solid #303858;border-radius:12px;">
                      <tr>
                        <td style="color:#A5AEC8;">Installment Amount</td>
                        <td align="right" style="color:#FFFFFF;">
                          ₹${baseAmount.toFixed(2)}
                        </td>
                      </tr>
                      <tr>
                        <td style="color:#A5AEC8;">Late Payment Penalty</td>
                        <td align="right" style="color:#FCA5A5;">
                          ₹${overdueAmount.toFixed(2)}
                        </td>
                      </tr>
                      <tr>
                        <td style="color:#A5AEC8;">Overdue Days</td>
                        <td align="right" style="color:#FFFFFF;">
                          ${overdueDays} day(s)
                        </td>
                      </tr>
                      <tr>
                        <td style="color:#FFFFFF;font-weight:bold;">Total Paid</td>
                        <td align="right" style="color:#6EE7B7;font-weight:bold;">
                          ₹${expectedAmount.toFixed(2)}
                        </td>
                      </tr>
                    </table>

                    <div style="margin-top:25px;background:#171E36;border:1px solid #303858;border-radius:12px;padding:20px;">
                      <p style="color:#FFFFFF;">
                        Repayment Progress:
                        <strong style="color:#6EE7B7;">
                          ${repaymentProgress}%
                        </strong>
                      </p>
                      <div style="background:#303858;border-radius:20px;height:9px;">
                        <div style="width:${repaymentProgress}%;background:#34D399;height:9px;border-radius:20px;"></div>
                      </div>
                      <p style="color:#A5AEC8;font-size:12px;">
                        ${paidInstallments} of ${totalInstallments} installments completed
                      </p>
                    </div>

                    <div style="margin-top:25px;background:#171E36;border:1px solid #303858;border-radius:12px;padding:20px;">
                      <p style="color:#A5B4FC;font-size:11px;">
                        TRANSACTION REFERENCE ID
                      </p>
                      <p style="color:#FFFFFF;word-break:break-all;">
                        ${transaction._id}
                      </p>
                      <p style="color:#A5AEC8;font-size:12px;">
                        Payment Date: ${today.toLocaleDateString("en-IN")}
                      </p>
                    </div>

                    ${completionHTML}

                    <p style="margin-top:30px;color:#A5AEC8;line-height:1.8;">
                      We appreciate your trust in Farm IT.
                      <br><br>
                      Best Regards,<br>
                      <strong style="color:#FFFFFF;">Farm IT Team</strong>
                    </p>
                  </td>
                </tr>

                <tr>
                  <td align="center" style="padding:25px;background:#0D1429;">
                    <h3 style="color:#FFFFFF;">FARM IT</h3>
                    <p style="color:#A5B4FC;">Smart Farming. Better Future.</p>
                    <p style="color:#77819F;font-size:11px;">
                      © 2026 Farm IT. All rights reserved.<br>
                      This is an automated payment confirmation email.
                    </p>
                  </td>
                </tr>

              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
      `;

      if (user.email) {
        await sendEmail(
          user.email,
          "Farm IT - Loan Repayment Successful",
          emailHTML
        );
      }

      return res.status(200).json({
        message: "Repayment successful",
        loan,
        transaction,
        overdueAmount,
        overdueDays,
        finalPayableAmount: expectedAmount,
        repaymentProgress,
        completed: allPaymentsCompleted,
      });
    } catch (err) {
      console.error("Repayment Error:", err);

      return res.status(500).json({
        message: "Server error",
        error: err.message,
      });
    }
  }

  // =========================================
  // GET REPAYMENT SCHEDULE
  // =========================================
  async getRepaymentSchedule(req, res) {
    try {
      const loan = await Loan.findById(req.params.id)
        .populate("farm")
        .populate("investors.investor");

      if (!loan) {
        return res.status(404).json({
          message: "Loan not found",
        });
      }

      const farmerId = loan.farm?.farmer?.toString();

      const isFarmer =
        farmerId === req.user.userId.toString();

      const isInvestor = loan.investors.some(
        (inv) =>
          inv.investor?._id?.toString() ===
            req.user.userId.toString() ||
          inv.investor?.toString() ===
            req.user.userId.toString()
      );

      if (!isFarmer && !isInvestor) {
        return res.status(403).json({
          message: "Not authorized",
        });
      }

      res.status(200).json(loan.repaymentSchedule);
    } catch (err) {
      console.error("Get Repayment Schedule Error:", err);
      res.status(500).json({
        message: "Server error",
      });
    }
  }

  // =========================================
  // GENERATE REPAYMENT SCHEDULE
  // =========================================
  generateRepaymentSchedule(amount, interestRate, duration) {
    const principalAmount = Number(amount);
    const rate = Number(interestRate);
    const months = Number(duration);

    const monthlyInterest = rate / 12 / 100;

    let monthlyPayment;

    // Handle zero interest separately.
    if (monthlyInterest === 0) {
      monthlyPayment = principalAmount / months;
    } else {
      monthlyPayment =
        (principalAmount *
          monthlyInterest *
          Math.pow(1 + monthlyInterest, months)) /
        (Math.pow(1 + monthlyInterest, months) - 1);
    }

    const schedule = [];
    let remainingBalance = principalAmount;

    for (let i = 1; i <= months; i++) {
      const interest = remainingBalance * monthlyInterest;

      const principal =
        i === months
          ? remainingBalance
          : monthlyPayment - interest;

      const installmentAmount =
        i === months
          ? principal + interest
          : monthlyPayment;

      remainingBalance -= principal;

      schedule.push({
        dueDate: new Date(
          Date.now() + i * 30 * 24 * 60 * 60 * 1000
        ),
        amount: Number(installmentAmount.toFixed(2)),
        status: "pending",
      });
    }

    return schedule;
  }

  // =========================================
  // GET PENDING INVESTMENTS
  // =========================================
  async getPendingInvestments(req, res) {
    try {
      const loans = await Loan.find({
        // Include credited investments so the admin
        // dashboard can calculate credited count and amount.
        status: {
          $in: ["pending", "verified", "credited"],
        },
      })
        .populate({
          path: "investors.investor",
          select: "name email firstName lastName",
        })
        .populate("farm", "name location");

      res.status(200).json(loans);
    } catch (error) {
      console.error("Get Pending Investments Error:", error);
      res.status(500).json({
        message: "Server error",
        error: error.message,
      });
    }
  }

  // =========================================
  // VERIFY INVESTMENT
  // =========================================
  async verifyInvestment(req, res) {
    try {
      const { loanId, investorId } = req.body;

      const loan = await Loan.findById(loanId);

      if (!loan) {
        return res.status(404).json({
          message: "Loan not found",
        });
      }

      const selectedInvestorId =
        investorId?._id || investorId;

      const investor = loan.investors.find(
        (inv) =>
          inv.investor.toString() ===
          selectedInvestorId.toString()
      );

      if (!investor) {
        return res.status(404).json({
          message: "Investor not found",
        });
      }

      if (loan.status !== "pending") {
        return res.status(400).json({
          message: "Investment already processed",
        });
      }

      investor.status = "verified";
      loan.status = "verified";

      await loan.save();

      res.status(200).json({
        message: "Investment verified successfully",
        loan,
      });
    } catch (error) {
      console.error("Verify Investment Error:", error);
      res.status(500).json({
        message: "Server error",
        error: error.message,
      });
    }
  }

  // =========================================
  // CREDIT INVESTMENT
  // =========================================
  async creditInvestment(req, res) {
    try {
      const { loanId, investorId } = req.body;

      const selectedInvestorId =
        investorId?._id || investorId;

      const loan = await Loan.findById(loanId)
        .populate("farm");

      if (!loan) {
        return res.status(404).json({
          message: "Loan not found",
        });
      }

      if (!loan.farm) {
        return res.status(404).json({
          message: "Farm not found",
        });
      }

      if (loan.status !== "verified") {
        return res.status(400).json({
          message: "Investment must be verified before crediting",
        });
      }

      const investor = loan.investors.find(
        (inv) =>
          inv.investor.toString() ===
          selectedInvestorId.toString()
      );

      if (!investor) {
        return res.status(404).json({
          message: "Investor not found",
        });
      }

      if (investor.status === "debited") {
        return res.status(400).json({
          message: "This investment has already been credited",
        });
      }

      const totalInvested = loan.investors.reduce(
        (sum, inv) => sum + Number(inv.amount || 0),
        0
      );

      if (totalInvested < Number(loan.amount)) {
        return res.status(400).json({
          message: "Loan is not fully funded",
        });
      }

      const investorUser = await User.findById(
        investor.investor
      ).select("email firstName lastName");

      const farmerUser = await User.findById(
        loan.farm.farmer
      ).select("email firstName lastName");

      if (!farmerUser) {
        return res.status(404).json({
          message: "Farmer not found",
        });
      }

      // Mark investment as debited.
      investor.status = "debited";

      // Use the same schedule generator as createLoan.
      loan.repaymentSchedule = this.generateRepaymentSchedule(
        loan.amount,
        loan.interestRate,
        loan.duration
      );

      loan.status = "credited";
      loan.disbursedAt = new Date();

      await loan.save();

      await Transaction.create({
        loan: loan._id,
        from: investor.investor,
        to: loan.farm.farmer,
        amount: investor.amount,
        type: "investment",
        date: new Date(),
      });

      if (farmerUser.email) {
        await sendEmail(
          farmerUser.email,
          "Farm IT - Investment Credited",
          `
          <div style="font-family:Arial,sans-serif;background:#f1f8ff;padding:25px;border-radius:12px;">
            <h2 style="color:#28a745;">Investment Credited!</h2>
            <p>Dear ${farmerUser.firstName || ""} ${farmerUser.lastName || ""},</p>
            <p>Your loan for farm <strong>${loan.farm.name}</strong> has been credited.</p>
            <p>Amount: <strong>₹${investor.amount}</strong></p>
            <p>Best regards,<br>Farm IT Team</p>
          </div>
          `
        );
      }

      if (investorUser?.email) {
        await sendEmail(
          investorUser.email,
          "Farm IT - Investment Debited",
          `
          <div style="font-family:Arial,sans-serif;background:#fff8e1;padding:25px;border-radius:12px;">
            <h2 style="color:#f57c00;">Investment Processed</h2>
            <p>Dear ${investorUser.firstName || ""} ${investorUser.lastName || ""},</p>
            <p>Your investment of <strong>₹${investor.amount}</strong> has been debited.</p>
            <p>Farm: <strong>${loan.farm.name}</strong></p>
            <p>Best regards,<br>Farm IT Team</p>
          </div>
          `
        );
      }

      res.status(200).json({
        message: "Investment credited and debited successfully",
        loan,
      });
    } catch (error) {
      console.error("Credit Investment Error:", error);
      res.status(500).json({
        message: "Server error",
        error: error.message,
      });
    }
  }
}

export default LoanController;