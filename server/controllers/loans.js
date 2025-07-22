import Loan from "../models/Loan.js";
import Farm from "../models/Farm.js";
import Transaction from "../models/Transaction.js";
import { sendEmail } from "../services/emailService.js";
import User from "../models/User.js";


class LoanController {
  async getMyLoans(req, res) {
    try {
      const userFarms = await Farm.find({ farmer: req.user.userId }).select('_id');
      const farmIds = userFarms.map(farm => farm._id);
      const loans = await Loan.find({ farm: { $in: farmIds } })
        .populate('investors.investor')
        .populate('farm');
      res.json(loans);
    } catch (err) {
      res.status(500).json({ message: "Server error" });
    }
  }

  async getMyInvestments(req, res) {
    try {
      const loans = await Loan.find({ "investors.investor": req.user.userId })
        .populate("farm")
        .populate("investors.investor");
      res.json(loans);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  }

  async getAvailableLoans(req, res) {
    try {
      const loans = await Loan.find({ status: "pending" })
        .populate("farm")
        .populate("investors.investor");
      res.json({ loans, investorId: req.user.userId });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  }

  async createLoan(req, res) {
  try {
    const { farmId, amount, interestRate, duration } = req.body;

    const farm = await Farm.findOne({ _id: farmId, farmer: req.user.userId });
    if (!farm) {
      return res.status(404).json({ message: "Farm not found" });
    }

    const loan = new Loan({
      farm: farmId,
      amount,
      interestRate,
      duration,
      repaymentSchedule: this.generateRepaymentSchedule(amount, interestRate, duration),
    });

    const user = await User.findById(req.user.userId).select('email firstName lastName');

    // ✅ Send colorful email on submission
    await sendEmail(
      user.email,
      "Farm IT - Loan Request Submitted",
      `
      <div style="font-family: Arial, sans-serif; background-color: #f0f9ff; padding: 20px; border-radius: 8px;">
        <h2 style="color: #0d6efd;">📨 Loan Request Submitted</h2>
        <p>Dear <strong style="color: #333;">${user.firstName} ${user.lastName}</strong>,</p>

        <p>We have received your loan request for the amount of 
        <strong style="color: #198754;">₹${amount}</strong> with an interest rate of 
        <strong style="color: #fd7e14;">${interestRate}%</strong> over 
        <strong style="color: #6f42c1;">${duration} months</strong>.</p>

        <p>✅ Your request is currently under review. Our team will evaluate your application, and you'll receive a confirmation email once it’s processed.</p>

        <p>Thank you for trusting <strong style="color: #20c997;">Farm IT</strong> to support your agricultural journey! 🌾</p>

        <p style="margin-top: 20px;">Best regards,<br>
        <strong style="color: #0d6efd;">Farm IT Team</strong></p>
      </div>
      `
    );

    await loan.save();
    res.json(loan);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
}

  
 async investInLoan(req, res) {
  try {
    const { amount, fromUserId } = req.body;
    const loan = await Loan.findById(req.params.id);
    if (!loan) return res.status(404).json({ message: "Loan not found" });
    if (loan.status !== "pending") return res.status(400).json({ message: "Loan is not available for investment" });

    const totalInvested = loan.investors.reduce((sum, inv) => sum + inv.amount, 0) + amount;
    if (totalInvested > loan.amount) return res.status(400).json({ message: "Investment exceeds loan amount" });

    loan.investors.push({ investor: fromUserId, amount });

    if (totalInvested === loan.amount) loan.status = "pending";

    const farm = await Farm.findById(loan.farm);
    const user = await User.findById(fromUserId).select('email firstName lastName');

    // ✅ Send colorful confirmation email
    await sendEmail(
      user.email,
      "Farm IT - Loan Investment Submitted",
      `
      <div style="font-family: Arial, sans-serif; background-color: #f1fdf7; padding: 20px; border-radius: 8px;">
        <h2 style="color: #28a745;">💰 Investment Received</h2>
        <p>Dear <strong style="color: #333;">${user.firstName} ${user.lastName}</strong>,</p>

        <p>Thank you for investing <strong style="color: #0d6efd;">₹${amount}</strong> in the loan associated with the farm 
        <strong style="color: #fd7e14;">"${farm.name}"</strong>.</p>

        <p>🕐 Your investment is now under <strong style="color: #ffc107;">verification</strong>. Once verified and fully funded, you will start receiving updates and repayment schedules.</p>

        <p>🙏 We appreciate your support in empowering farmers through Farm IT.</p>

        <p style="margin-top: 20px;">Warm regards,<br>
        <strong style="color: #20c997;">Farm IT Team</strong></p>
      </div>
      `
    );

    await loan.save();
    res.json({ message: "Investment successful", loan });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
}


async repayLoan(req, res) {
  try {
    const { amount, toUserId } = req.body;
    const fromUserId = req.user.userId;

    const loan = await Loan.findById(req.params.id);
    if (!loan) {
      return res.status(404).json({ message: "Loan not found" });
    }

    const today = new Date();

    loan.repaymentSchedule.forEach(payment => {
      if (payment.status === "pending" && new Date(payment.dueDate) < today) {
        payment.status = "overdue";
      }
    });

    const unpaidPayment = loan.repaymentSchedule.find(
      p => p.status === "pending" || p.status === "overdue"
    );

    if (!unpaidPayment) {
      return res.status(400).json({ message: "No unpaid payments found" });
    }

    const dueDate = new Date(unpaidPayment.dueDate);
    const baseAmount = unpaidPayment.amount;

    const overdueDays = Math.max(0, Math.floor((today - dueDate) / (1000 * 60 * 60 * 24)));
    const daysEarly = Math.max(0, Math.floor((dueDate - today) / (1000 * 60 * 60 * 24)));

    let overdueAmount = 0;
    let earlyPaymentDiscount = 0;

    if (overdueDays > 0) {
      const penaltyBlocks = Math.ceil(baseAmount / 10000);
      overdueAmount = penaltyBlocks * 20 * overdueDays;
    }

    if (daysEarly > 0) {
      earlyPaymentDiscount = daysEarly * 1;
    }

    const totalDueAmount = baseAmount + overdueAmount;
    const finalPayableAmount = totalDueAmount - earlyPaymentDiscount;

    if (amount !== finalPayableAmount) {
      return res.status(400).json({
        message: `Please pay the exact amount of ₹${finalPayableAmount}`,
        expectedAmount: finalPayableAmount,
        baseAmount,
        overdueAmount,
        overdueDays,
        earlyPaymentDiscount,
        daysEarly,
      });
    }

    unpaidPayment.status = "paid";
    unpaidPayment.paidDate = today;
    unpaidPayment.overdueAmount = overdueAmount;
    unpaidPayment.earlyPaymentDiscount = earlyPaymentDiscount;

    const transaction = new Transaction({
      type: "repayment",
      amount,
      loan: loan._id,
      from: fromUserId,
      to: toUserId,
    });
    await transaction.save();

    if (loan.repaymentSchedule.every(p => p.status === "paid")) {
      loan.status = "completed";
    }

    const user = await User.findById(fromUserId).select("email firstName lastName");

    const nextPayment = loan.repaymentSchedule.find(p => p.status === "pending" || p.status === "overdue");
    let nextDueHTML = "";

    if (nextPayment) {
      const nextDueDate = new Date(nextPayment.dueDate).toLocaleDateString();
      const nextAmount = nextPayment.amount.toLocaleString();
      nextDueHTML = `
        <hr style="margin: 20px 0;">
        <h4 style="color: #0d6efd;">📢 Upcoming Repayment</h4>
        <p><strong>📅 Due Date:</strong> ${nextDueDate}</p>
        <p><strong>💰 Amount Due:</strong> ₹${nextAmount}</p>
        <p style="color: #6c757d;">Pay before the due date to avoid late penalties and earn early repayment discounts! 🎁</p>
      `;
    }

    const emailHTML = `
      <div style="font-family: Arial, sans-serif; background: #f8f9fa; padding: 20px; border-radius: 8px;">
        <h2 style="color: #198754;">✅ Loan Repayment Successful</h2>
        <p>Hi <strong style="color: #0d6efd;">${user.firstName} ${user.lastName}</strong>,</p>
        <p>You have successfully repaid <strong style="color: #198754;">₹${baseAmount}</strong>.</p>
        ${overdueAmount > 0
          ? `<p>Overdue penalty: <strong style="color: #dc3545;">₹${overdueAmount}</strong> for <strong>${overdueDays} day(s)</strong></p>`
          : daysEarly > 0
            ? `<p>🎉 Early payment discount: <strong style="color: green;">₹${earlyPaymentDiscount}</strong> for <strong>${daysEarly} day(s)</strong> early</p>`
            : ''
        }
        <p>Total paid: <strong style="color: #0dcaf0;">₹${amount}</strong></p>
        <p>Transaction ID: <strong>${transaction._id}</strong></p>
        ${nextDueHTML}
        <p>Thank you for your responsible repayment and support of Farm IT.</p>
        <br>
        <p>Best regards,<br><strong>Farm IT Team</strong></p>
      </div>
    `;

    await sendEmail(user.email, "Farm IT - Loan Repayment Successful", emailHTML);
    await loan.save();

    res.json({
      message: "Repayment successful",
      loan,
      transaction,
      overdueAmount,
      overdueDays,
      earlyPaymentDiscount,
      daysEarly,
      finalPayableAmount,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
}


// async getRepaymentReminder (req, res) => {
//   try {
//     const { id } = req.params;

//     const loan = await Loan.findById(id);
//     if (!loan) return res.status(404).json({ message: "Loan not found" });

//     const today = new Date();

//     loan.repaymentSchedule.forEach(payment => {
//       if (payment.status === "pending" && new Date(payment.dueDate) < today) {
//         payment.status = "overdue";
//       }
//     });

//     const unpaidPayment = loan.repaymentSchedule.find(
//       p => p.status === "pending" || p.status === "overdue"
//     );

//     if (!unpaidPayment) {
//       return res.status(400).json({ message: "No unpaid payments found" });
//     }

//     const dueDate = new Date(unpaidPayment.dueDate);
//     const baseAmount = unpaidPayment.amount;

//     const overdueDays = Math.max(0, Math.floor((today - dueDate) / (1000 * 60 * 60 * 24)));
//     const daysEarly = Math.max(0, Math.floor((dueDate - today) / (1000 * 60 * 60 * 24)));

//     let overdueAmount = 0;
//     let earlyPaymentDiscount = 0;

//     if (overdueDays > 0) {
//       const penaltyBlocks = Math.ceil(baseAmount / 10000);
//       overdueAmount = penaltyBlocks * 20 * overdueDays;
//     }

//     if (daysEarly > 0) {
//       earlyPaymentDiscount = daysEarly * 1; // ₹1 per day early
//     }

//     const totalDueAmount = baseAmount + overdueAmount;
//     const finalPayableAmount = totalDueAmount - earlyPaymentDiscount;

//     const userId = loan.user || loan.borrower;
//     const user = await User.findById(userId).select("email firstName lastName");
//     if (!user) return res.status(404).json({ message: "User not found" });

//     // 📧 Optional email alert
//     const emailHTML = `
//       <div style="font-family: Arial, sans-serif; background: #fff3cd; padding: 20px; border-radius: 8px;">
//         <h2 style="color: #fd7e14;">💰 Upcoming Loan Repayment Alert</h2>
//         <p>Hi <strong>${user.firstName} ${user.lastName}</strong>,</p>
//         <p>Your next repayment of <strong>₹${baseAmount}</strong> is due on <strong>${dueDate.toDateString()}</strong>.</p>
//         ${overdueDays > 0 ? `
//           <p>⏰ Penalty: <strong style="color: red;">₹${overdueAmount}</strong> for <strong>${overdueDays}</strong> day(s) late</p>
//         ` : daysEarly > 0 ? `
//           <p>🎉 Early Discount: <strong style="color: green;">₹${earlyPaymentDiscount}</strong> for <strong>${daysEarly}</strong> day(s) early</p>
//         ` : `
//           <p>Please pay on or before the due date to avoid penalties.</p>
//         `}
//         <p>Total payable now: <strong style="color: green;">₹${finalPayableAmount}</strong></p>
//         <p>Thank you for staying on track with your loan.</p>
//         <br>
//         <p>Regards,<br><strong>Farm IT Team</strong></p>
//       </div>
//     `;

//     await sendEmail(user.email, "Farm IT - Repayment Alert", emailHTML);

//     res.json({
//       message: "Repayment reminder calculated and email sent.",
//       userEmail: user.email,
//       baseAmount,
//       overdueAmount,
//       overdueDays,
//       earlyPaymentDiscount,
//       daysEarly,
//       finalPayableAmount,
//     });

//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Server error" });
//   }
// };







  async getRepaymentSchedule(req, res) {
    try {
      const loan = await Loan.findById(req.params.id).populate("farm");

      if (!loan) {
        return res.status(404).json({ message: "Loan not found" });
      }

      const isAuthorized = loan.farm.farmer.toString() === req.user.userId || loan.investors.some(inv => inv.investor.toString() === req.user.userId);
      if (!isAuthorized) {
        return res.status(403).json({ message: "Not authorized" });
      }

      res.json(loan.repaymentSchedule);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  }

  generateRepaymentSchedule(amount, interestRate, duration) {
    const monthlyInterest = interestRate / 12 / 100;
    const monthlyPayment = (amount * monthlyInterest * Math.pow(1 + monthlyInterest, duration)) / (Math.pow(1 + monthlyInterest, duration) - 1);

    const schedule = [];
    let remainingBalance = amount;

    for (let i = 1; i <= duration; i++) {
      const interest = remainingBalance * monthlyInterest;
      const principal = monthlyPayment - interest;
      remainingBalance -= principal;

      schedule.push({
        dueDate: new Date(Date.now() + i * 30 * 24 * 60 * 60 * 1000),
        amount: monthlyPayment,
        status: "pending",
      });
    }

    return schedule;
  }

  async getPendingInvestments(req, res) {
    try {
      const loans = await Loan.find({ "status": ["pending", "verified"] })
        .populate({
          path: "investors.investor",
          select: "name email",
        })
        .populate("farm", "name location");

      res.status(200).json(loans);
    } catch (error) {
      console.error("Error fetching pending investments:", error);
      res.status(500).json({ message: "Server error", error: error.message });
    }
  }

  async verifyInvestment(req, res) {
    try {
      const { loanId, investorId } = req.body;
      const loan = await Loan.findById(loanId);
      if (!loan) return res.status(404).json({ message: "Loan not found" });

      const investor = loan.investors.find(inv => inv.investor.toString() === investorId._id.toString());
      if (!investor) return res.status(404).json({ message: "Investor not found" });

      if (loan.status !== "pending") {
        return res.status(400).json({ message: "Investment already processed" });
      }

      loan.status = "verified";
      await loan.save();

      res.status(200).json({ message: "Investment verified successfully." });
    } catch (error) {
      res.status(500).json({ message: "Server error", error: error.message });
    }
  }

 async creditInvestment(req, res) {
  try {
    const { loanId, investorId } = req.body;
    const loan = await Loan.findById(loanId).populate("farm");
    if (!loan) return res.status(404).json({ message: "Loan not found" });

    const investor = loan.investors.find(inv => inv.investor.toString() === investorId._id);
    if (!investor) return res.status(404).json({ message: "Investor not found" });

    if (loan.status !== "verified") {
      return res.status(400).json({ message: "Investment must be verified before crediting" });
    }

    investor.status = "debited";

    await Transaction.create({
      loan: loan._id,
      from: investor.investor,
      to: loan.farm.farmer,
      amount: investor.amount,
      type: "investment",
      date: new Date(),
    });

    loan.status = "credited";

    const generateRepaymentSchedule = async (amount, interestRate, duration) => {
      const monthlyInterest = interestRate / 12 / 100;
      const monthlyPayment = (amount * monthlyInterest * Math.pow(1 + monthlyInterest, duration)) /
        (Math.pow(1 + monthlyInterest, duration) - 1);

      const schedule = [];
      let remainingBalance = amount;

      for (let i = 1; i <= duration; i++) {
        const interest = remainingBalance * monthlyInterest;
        const principal = monthlyPayment - interest;
        remainingBalance -= principal;

        schedule.push({
          dueDate: new Date(Date.now() + i * 30 * 24 * 60 * 60 * 1000),
          amount: monthlyPayment,
          status: "pending",
        });
      }
      return schedule;
    };

    const repaymentSchedule = await generateRepaymentSchedule(loan.amount, loan.interestRate, loan.duration);
    loan.repaymentSchedule = repaymentSchedule;

    const investorUser = await User.findById(investor.investor).select('email firstName lastName');
    const farmerUser = await User.findById(loan.farm.farmer).select('email firstName lastName');

    await loan.save();

    // 🎯 Email to Farmer
    await sendEmail(
      farmerUser.email,
      "Farm IT - Investment Credited",
      `
      <div style="font-family: Arial, sans-serif; background-color: #f1f8ff; padding: 20px; border-radius: 8px;">
        <h2 style="color: #28a745;">🎉 Investment Credited!</h2>
        <p>Dear <strong style="color:#1d3557;">${farmerUser.firstName} ${farmerUser.lastName}</strong>,</p>
        <p>Your loan for the farm <strong style="color:#007bff;">"${loan.farm.name}"</strong> has been successfully credited. 💸</p>
        <p><strong style="color:#e65100;">Amount:</strong> ₹<span style="color:#2e7d32;">${investor.amount}</span></p>
        <p>We appreciate your efforts and wish you great success in your farming journey. 🌱</p>
        <p style="margin-top: 20px;">Best regards,<br /><strong style="color:#388e3c;">Farm IT Team</strong></p>
      </div>
      `
    );

    // 🎯 Email to Investor
    await sendEmail(
      investorUser.email,
      "Farm IT - Investment Debited",
      `
      <div style="font-family: Arial, sans-serif; background-color: #fff8e1; padding: 20px; border-radius: 8px;">
        <h2 style="color: #f57c00;">💼 Investment Processed</h2>
        <p>Dear <strong style="color:#6a1b9a;">${investorUser.firstName} ${investorUser.lastName}</strong>,</p>
        <p>Your investment has been successfully <strong style="color:#d32f2f;">debited</strong> from your account.</p>
        <p><strong>Loan:</strong> for farm <span style="color:#007bff;">"${loan.farm.name}"</span></p>
        <p><strong style="color:#fbc02d;">Amount:</strong> ₹<span style="color:#2e7d32;">${investor.amount}</span></p>
        <p>You’ll receive regular repayment notifications and tracking updates soon. 📅</p>
        <p>Thank you for investing in agriculture and supporting local farmers. 🙏</p>
        <p style="margin-top: 20px;">Warm regards,<br /><strong style="color:#f57c00;">Farm IT Team</strong></p>
      </div>
      `
    );

    res.status(200).json({ message: "Investment credited and debited successfully." });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
}

  
  
}

export default LoanController;

// async creditInvestment(req, res) {
//   try {
//     const { loanId, investorId } = req.body;
//     const loan = await Loan.findById(loanId).populate("farm");
//     if (!loan) return res.status(404).json({ message: "Loan not found" });

//     const investor = loan.investors.find(
//       (inv) => inv.investor.toString() === investorId._id
//     );
//     if (!investor)
//       return res.status(404).json({ message: "Investor not found" });

//     if (loan.status !== "verified") {
//       return res
//         .status(400)
//         .json({ message: "Investment must be verified before crediting" });
//     }

//     investor.status = "debited";

//     const paymentOrder = await createOrder({
//       appId: process.env.CASHFREE_APP_ID,
//       secretKey: process.env.CASHFREE_SECRET_KEY,
//       orderId: `order-${Date.now()}`,
//       orderAmount: investor.amount,
//       customerName: `${investor.firstName} ${investor.lastName}`,
//       customerEmail: investor.email,
//       returnUrl: "https://yourdomain.com/payment/return",
//       cancelUrl: "https://yourdomain.com/payment/cancel",
//     });

//     if (!paymentOrder || paymentOrder.status !== "OK") {
//       return res
//         .status(500)
//         .json({ message: "Failed to create payment order" });
//     }

//     const paymentLink = paymentOrder.paymentLink;

//     const investorUser = await User.findById(investor.investor).select(
//       "email firstName lastName"
//     );

//     await sendEmail(
//       investorUser.email,
//       "Farm IT - Investment Payment Link",
//       `<p>Dear ${investorUser.firstName} ${investorUser.lastName},</p>
//       <p>Your investment payment is ready. Please complete the payment by clicking the link below:</p>
//       <p><a href="${paymentLink}" target="_blank">Complete Payment</a></p>
//       <p>Thank you for your support!</p>
//       <p>Best regards,<br>Farm IT Team</p>`
//     );

//     await Transaction.create({
//       loan: loan._id,
//       from: investor.investor,
//       to: loan.farm.farmer,
//       amount: investor.amount,
//       type: "investment",
//       date: new Date(),
//     });

//     loan.status = "credited";

//     const repaymentSchedule = await this.generateRepaymentSchedule(
//       loan.amount,
//       loan.interestRate,
//       loan.duration
//     );
//     loan.repaymentSchedule = repaymentSchedule;

//     const farmerUserInfo = await User.findById(loan.farm.farmer).select(
//       "email firstName lastName"
//     );

//     await sendEmail(
//       farmerUserInfo.email,
//       "Farm IT - Investment Credited",
//       `<p>Dear ${farmerUserInfo.firstName} ${farmerUserInfo.lastName},</p>
//         <p>We are happy to inform you that your investment in the loan for the farm "${loan.farm.name}" has been successfully credited 🎉 🎉.</p>
//         <p>Thank you for your support!</p>
//         <p>Best regards,<br>Farm IT Team</p>`
//     );

//     await sendEmail(
//       investorUser.email,
//       "Farm IT - Investment Debited",
//       `<p>Dear ${investorUser.firstName} ${investorUser.lastName},</p>
//         <p>Your investment has been debited from your account, and the loan is now fully processed.</p>
//         <p>You will begin receiving repayment schedule notifications shortly.</p>
//         <p>Thank you for your support!</p>
//         <p>Best regards,<br>Farm IT Team</p>`
//     );

//     await loan.save();

//     res
//       .status(200)
//       .json({ message: "Investment credited and debited successfully." });
//   } catch (error) {
//     console.log(error);
//     res.status(500).json({ message: "Server error", error: error.message });
//   }
// }

// async generateRepaymentSchedule(amount, interestRate, duration) {
//   const monthlyInterest = interestRate / 12 / 100;
//   const monthlyPayment =
//     (amount * monthlyInterest * Math.pow(1 + monthlyInterest, duration)) /
//     (Math.pow(1 + monthlyInterest, duration) - 1);

//   const schedule = [];
//   let remainingBalance = amount;

//   for (let i = 1; i <= duration; i++) {
//     const interest = remainingBalance * monthlyInterest;
//     const principal = monthlyPayment - interest;
//     remainingBalance -= principal;

//     schedule.push({
//       dueDate: new Date(Date.now() + i * 30 * 24 * 60 * 60 * 1000),
//       amount: monthlyPayment,
//       status: "pending",  
//     });
//   }

//   return schedule;
// }