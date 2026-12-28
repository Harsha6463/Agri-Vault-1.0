import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { sendEmail } from "../services/emailService.js";
import crypto from "crypto";
import dotenv from "dotenv";
import ContactMessage from "../models/Contact.js";
import mongoose from "mongoose";


dotenv.config();

global.otpStore = {};

class AuthController {
 async register(req, res) {
  try {
    const { email, password, role, firstName, lastName, mobileNumber } = req.body;
    const profilePic = req.file ? req.file.path : "";

    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: "User already exists" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    user = new User({
      email,
      password: hashedPassword,
      role,
      firstName,
      lastName,
      profilePic,
      mobileNumber,
    });

    const htmlMessage = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px; background-color: #f9f9f9;">
        <h2 style="text-align: center; color: #4CAF50;">🎉 Registration Successful!</h2>
        <hr style="border: none; border-top: 1px solid #ddd;" />

        <p style="font-size: 16px; color: #333;">Dear <strong>${firstName} ${lastName}</strong>,</p>

        <p style="font-size: 15px; color: #555;">
          Your account has been successfully registered on <strong>Farm IT</strong>! 🎊
        </p>

        <p style="font-size: 15px; color: #555;">
          Please note: <strong>Admin verification takes up to 2 working days.</strong> Once verified, you’ll receive another confirmation email and can log in to your dashboard.
        </p>

        <p style="font-size: 15px; color: #444;">
          🚜 In the meantime, feel free to explore our platform and learn more about how Farm IT works!
        </p>

        <p style="font-size: 14px; color: #888; margin-top: 30px;">
          Thank you for joining us.<br />
          <strong>— The Farm IT Team</strong>
        </p>

        <hr style="border: none; border-top: 1px solid #ddd; margin-top: 30px;" />
        <p style="font-size: 12px; text-align: center; color: #aaa;">
          © ${new Date().getFullYear()} Farm IT. All rights reserved.
        </p>
      </div>
    `;

    await sendEmail(email, "Farm IT - Registration Successful", htmlMessage);
    await user.save();

    res.json({
      message: "Registration successful. Please check your email for confirmation.",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
}


 async  sendOtp(req, res) {
  try {
    const { email } = req.body;

    let user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    if (global.otpStore[email]) {
      const { otp, timestamp } = global.otpStore[email];
      const currentTime = Date.now();
      const expiryTime = 1 * 60 * 1000; 

      if (currentTime - timestamp < expiryTime) {
        return res
          .status(400)
          .json({ message: "OTP already sent. Please verify it." });
      }
    }

    const otp = crypto.randomInt(100000, 999999).toString();
    const timestamp = Date.now();
    global.otpStore[email] = { otp, timestamp };

    const otpMessage = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
        <h2 style="text-align: center; color: #333;">Email OTP Verification</h2>
        <hr style="border: none; border-top: 1px solid #eee;" />
        <p style="font-size: 16px; color: #555;">Dear <strong>${user.firstName} ${user.lastName}</strong>,</p>
        <p style="font-size: 16px; color: #555;">
          Your One-Time Password (OTP) is:
        </p>
        <h1 style="text-align: center; font-size: 42px; color: #096fedff; letter-spacing: 3px; margin: 20px 0;">
          ${otp}
        </h1>
        <p style="font-size: 15px; color: #888; text-align: center;">
          Please use this OTP to complete your login process.<br />
          <strong>Do not share</strong> this code with anyone.
        </p>
        <p style="font-size: 14px; color: #aaa; text-align: center; margin-top: 30px;">
          Thank you for using Farm IT!
        </p>
        <hr style="border: none; border-top: 1px solid #eee; margin-top: 40px;" />
        <p style="font-size: 12px; text-align: center; color: #ccc;">
          © ${new Date().getFullYear()} Farm IT. All rights reserved.
        </p>
      </div>
    `;

    await sendEmail(email, "Your OTP for Login", otpMessage);

    res.json({ message: "OTP sent successfully. Please check your email." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
}
  async login(req, res) {
    try {
      const { email, password, otp } = req.body;

      if (!email) {
        return res.status(400).json({ message: "Email is required" });
      }

      const user = await User.findOne({ email });
      if (!user) {
        return res.status(400).json({ message: "Invalid Email" });
      }

      if (["farmer", "investor"].includes(user.role) && !user.isVerified) {
        return res
          .status(400)
          .json({ message: "Admin has to verify your account" });
      }

      if (password) {
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
          return res.status(400).json({ message: "Invalid Password" });
        }

        const token = jwt.sign(
          { userId: user._id, role: user.role },
          process.env.JWT_SECRET,
          { expiresIn: "24h" }
        );

        return res.json({ token, role: user.role });
      }

      if (otp) {
        const otpData = global.otpStore[email];
        if (!otp || otp !== otpData.otp) {
          return res.status(400).json({ message: "Invalid OTP" });
        }

        const currentTime = Date.now();
        const expiryTime = 2 * 60 * 1000;

        if (currentTime - otpData.timestamp > expiryTime) {
          delete global.otpStore[email];
          return res.status(400).json({ message: "OTP has expired" });
        }

        const token = jwt.sign(
          { userId: user._id, role: user.role },
          process.env.JWT_SECRET,
          { expiresIn: "24h" }
        );

        delete global.otpStore[email];
        return res.json({ token, role: user.role });
      }

      await sendEmail(user.email);
      return res.status(200).json({ message: "OTP sent to your email." });
    } catch (err) {
      console.error("Server error:", err);
      res.status(500).json({ message: "Server error", error: err.message });
    }
  }

  async sendContactMessage(req, res) {
    try {
      const { subject, message } = req.body;
      const userId = req.params.id;
  
      if (!mongoose.Types.ObjectId.isValid(userId)) {
        return res.status(400).json({ message: "Invalid user ID format" });
      }
  
      if (!subject || !message) {
        return res.status(400).json({ message: "Subject and message are required." });
      }
  
      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
  
      const newMessage = new ContactMessage({
        userId,
        subject,
        message,
      });
  
      await newMessage.save();
  
      await sendEmail(
        user.email,
        `📬 Farm IT - Message Received: ${subject}`,
        `<div style="font-family: Arial, sans-serif; color: #0d6efd;">
          <p><strong>Dear ${user.firstName} ${user.lastName},</strong></p>
          <p>We have received your message regarding <strong>"${subject}"</strong>.</p>
          <p>Our support team will get back to you shortly.</p>
          <p><strong>Your Message:</strong><br>${message}</p>
          <br>
          <p><strong>Best Regards,</strong><br>Farm IT Support Team</p>
        </div>`
      );
      
      res.json({
        message: "✅ Your message has been sent successfully. Please check your email for confirmation.",
      });
  
    } catch (err) {
      res.status(500).json({ message: "Server error", error: err.message });
    }
  }
  
  
  
}

export default AuthController;
