import User from "../models/User.js";
import Farm from "../models/Farm.js";
import Loan from "../models/Loan.js";
import Transaction from "../models/Transaction.js";
import Document from "../models/Document.js";
import { sendEmail } from "../services/emailService.js";

class AdminController {
  async getUsers(req, res) {
    try {
      const users = await User.find().select("-password");
      res.json(users);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  }
  async verifyUser(req, res) {
    try {
      const user = await User.findByIdAndUpdate(
        req.params.id,
        { isVerified: true },
        { new: true }
      ).select("-password");
  
    
  
      console.log("📧 Sending verification email to:", user.email);
      await sendEmail(
        user.email,
        "Farm IT - Account Verified",
        `<p><strong>Dear ${user.firstName} ${user.lastName},</strong></p>
        <p>Your Farm IT account has been successfully verified.</p>
        <p>You can now <a href="http://localhost:3000/login" target="_blank">log in</a> and start using all features.</p>
        <p>If you have any questions, feel free to contact our support team.</p>
        <p><strong>Best Regards,</strong><br>Farm IT Team</p>`
      );
  
      res.json(user);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  }
  

  async getDocuments(req, res) {
    try {

      const documents = await Document.find()
       .populate('owner', 'firstName lastName profilePic');
      
      res.json(documents);  
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });  
    }
  }

 async verifyDocument(req, res) {
  try {
    const document = await Document.findByIdAndUpdate(
      req.params.id,
      { isVerified: true },
      { new: true }
    );

    if (!document) {
      return res.status(404).json({ message: "Document not found" });
    }

    const user = await User.findByIdAndUpdate(document.owner, {
      isVerified: true,
    });

    const emailHTML = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; background-color: #f9f9ff; border-radius: 10px; border: 1px solid #e0e0e0;">
        <h2 style="text-align: center; color: #4CAF50;">📄 Document Verified</h2>
        <hr style="border: none; border-top: 1px solid #ddd;" />

        <p style="font-size: 16px; color: #333;">
          Dear <strong>${user.firstName} ${user.lastName}</strong>,
        </p>

        <p style="font-size: 15px; color: #555;">
          Your submitted document titled <strong>${document.title}</strong> has been successfully <span style="color: #4CAF50;"><b>verified</b></span>. ✅
        </p>

        <p style="font-size: 15px; color: #555;">
          You can now access advanced features on Farm IT such as:
          <ul style="padding-left: 20px; color: #444;">
            <li>📥 Registering farms</li>
            <li>💰 Requesting loans</li>
            <li>📈 Tracking investments</li>
          </ul>
        </p>

        <div style="text-align: center; margin: 30px 0;">
          <a href="http://localhost:3000/dashboard" target="_blank" style="padding: 12px 24px; background-color: #4CAF50; color: white; text-decoration: none; border-radius: 6px; font-weight: bold;">
            🚀 Go to Dashboard
          </a>
        </div>

        <p style="font-size: 14px; color: #777;">
          If you have any questions or need help, feel free to contact our support team.
        </p>

        <p style="font-size: 14px; color: #888; margin-top: 30px;">
          Best Regards,<br />
          <strong>Farm IT Team</strong>
        </p>

        <hr style="border: none; border-top: 1px solid #ddd; margin-top: 30px;" />
        <p style="font-size: 12px; text-align: center; color: #aaa;">
          © ${new Date().getFullYear()} Farm IT. All rights reserved.
        </p>
      </div>
    `;

    await sendEmail(
      user.email,
      "Farm IT - Document Verified",
      emailHTML
    );

    res.json(document);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
}


  async getLoans(req, res) {
    try {
      const loans = await Loan.find()
        .populate("farm")
        .populate("investors.investor");
      res.json(loans);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  }

  async getFarms(req, res) {
    try {
     
      const farms = await Farm.find().populate("farmer", "firstName lastName");
      res.json(farms);
    } catch (error) {
      res.status(500).json({ message: "Error fetching farms", error: error.message });
    }
  }

  async getInvestments(req, res) {
    try {
      const loans = await Transaction.find({ farm: req.params.id })
        .populate("farm")
        .populate("investors.investor", "-password");

      if (!loans || loans.length === 0) {
        return res
          .status(404)
          .json({ message: "No loans found for this farm" });
      }

      const investmentsList = loans.map((loan) => {
        return {
          loanId: loan._id,
          farm: loan.farm.name,
          totalAmount: loan.amount,
          status: loan.status,
          investments: loan.investors.map((investment) => ({
            investorId: investment.investor._id,
            investorName: investment.investor.name,
            investorEmail: investment.investor.email,
            amountInvested: investment.amount,
          })),
        };
      });

      res.json(investmentsList);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  }

  async getTransactions(req, res) {
    try {
      const { type } = req.query;
      const filter = type ? { transactionType: type } : {};

      const transactions = await Transaction.find(filter)
        .populate("loan", "amount interestRate")
        .populate("from", "firstName lastName")
        .populate("to", "firstName lastName")
        .sort("-createdAt");

      res.json(transactions);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  }

  async deleteUser(req, res) {
    try {
      const user = await User.findByIdAndDelete(req.params.id);

      if (!user) return res.status(404).json({ message: "User not found" });

      res.status(200).json({ message: "User deleted successfully" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Server error", error: error.message });
    }
  }
}

export default AdminController;
