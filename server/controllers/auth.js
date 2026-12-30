import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { sendEmail } from "../services/emailService.js";
import crypto from "crypto";
import dotenv from "dotenv";
import ContactMessage from "../models/Contact.js";
import mongoose from "mongoose";

dotenv.config();

global.otpStore = global.otpStore || {};

class AuthController {
  // ================= REGISTER =================
  async register(req, res) {
    try {
      const {
        email,
        password,
        role,
        firstName,
        lastName,
        mobileNumber,
      } = req.body;

      const profilePic = req.file ? req.file.path : "";

      let user = await User.findOne({ email });

      if (user) {
        return res.status(400).json({
          message: "User already exists",
        });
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

      await user.save();

      const htmlMessage = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px; background-color: #f9f9f9;">
          <h2 style="text-align: center; color: #4CAF50;">🎉 Registration Successful!</h2>
          <hr style="border: none; border-top: 1px solid #ddd;" />

          <p style="font-size: 16px; color: #333;">
            Dear <strong>${firstName} ${lastName}</strong>,
          </p>

          <p style="font-size: 15px; color: #555;">
            Your account has been successfully registered on <strong>Farm IT</strong>! 🎊
          </p>

          <p style="font-size: 15px; color: #555;">
            Please note: <strong>Admin verification takes up to 2 working days.</strong>
            Once verified, you'll receive another confirmation email and can log in to your dashboard.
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

      const emailResult = await sendEmail(
        email,
        "Farm IT - Registration Successful",
        htmlMessage
      );

      if (!emailResult) {
        console.error("Registration email could not be sent.");
      }

      return res.json({
        message: "Registration successful. Please check your email for confirmation.",
      });

    } catch (err) {
      console.error("Registration error:", err);

      return res.status(500).json({
        message: "Server error",
        error: err.message,
      });
    }
  }

  // ================= SEND OTP =================

async sendOtp(req, res) {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        message: "Email is required",
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        message: "User not found",
      });
    }

    if (global.otpStore[email]) {
      const { timestamp } = global.otpStore[email];

      if (Date.now() - timestamp < 60000) {
        return res.status(400).json({
          message: "OTP already sent. Please verify it.",
        });
      }
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    const timestamp = Date.now();

    const otpMessage = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px;">
        <h2>Email OTP Verification</h2>
        <p>Dear ${user.firstName} ${user.lastName},</p>
        <p>Your One-Time Password (OTP) is:</p>
        <h1 style="text-align: center; color: #096fed;">
          ${otp}
        </h1>
        <p>Do not share this code with anyone.</p>
        <p>Thank you for using Farm IT!</p>
      </div>
    `;

    const emailResult = await sendEmail(
      email,
      "Your OTP for Login",
      otpMessage
    );

    if (!emailResult) {
      return res.status(500).json({
        message: "Unable to send OTP email. Please try again.",
      });
    }

    global.otpStore[email] = {
      otp,
      timestamp,
    };

    return res.json({
      message: "OTP sent successfully. Please check your email.",
    });

  } catch (err) {
    return res.status(500).json({
      message: "Server error while sending OTP",
      error: err.message,
    });
  }
}

  // ================= LOGIN =================
  async login(req, res) {
    try {
      const { email, password, otp } = req.body;

      if (!email) {
        return res.status(400).json({
          message: "Email is required",
        });
      }

      const user = await User.findOne({ email });

      if (!user) {
        return res.status(400).json({
          message: "Invalid Email",
        });
      }

      if (
        ["farmer", "investor"].includes(user.role) &&
        !user.isVerified
      ) {
        return res.status(400).json({
          message: "Admin has to verify your account",
        });
      }

      // Password login
      if (password) {
        const isMatch = await bcrypt.compare(
          password,
          user.password
        );

        if (!isMatch) {
          return res.status(400).json({
            message: "Invalid Password",
          });
        }

        const token = jwt.sign(
          {
            userId: user._id,
            role: user.role,
          },
          process.env.JWT_SECRET,
          {
            expiresIn: "24h",
          }
        );

        return res.json({
          token,
          role: user.role,
        });
      }

      // OTP login
      if (otp) {
        const otpData = global.otpStore[email];

        if (!otpData) {
          return res.status(400).json({
            message: "OTP not found. Please request a new OTP.",
          });
        }

        if (Date.now() - otpData.timestamp > 2 * 60 * 1000) {
          delete global.otpStore[email];

          return res.status(400).json({
            message: "OTP has expired. Please request a new OTP.",
          });
        }

        if (otp !== otpData.otp) {
          return res.status(400).json({
            message: "Invalid OTP",
          });
        }

        const token = jwt.sign(
          {
            userId: user._id,
            role: user.role,
          },
          process.env.JWT_SECRET,
          {
            expiresIn: "24h",
          }
        );

        delete global.otpStore[email];

        return res.json({
          token,
          role: user.role,
        });
      }

      return res.status(400).json({
        message: "Please provide your password or request an OTP.",
      });

    } catch (err) {
      console.error("Login error:", err);

      return res.status(500).json({
        message: "Server error",
        error: err.message,
      });
    }
  }

  // ================= CONTACT MESSAGE =================
  async sendContactMessage(req, res) {
    try {
      const { subject, message } = req.body;
      const userId = req.params.id;

      if (!mongoose.Types.ObjectId.isValid(userId)) {
        return res.status(400).json({
          message: "Invalid user ID format",
        });
      }

      if (!subject || !message) {
        return res.status(400).json({
          message: "Subject and message are required.",
        });
      }

      const user = await User.findById(userId);

      if (!user) {
        return res.status(404).json({
          message: "User not found",
        });
      }

      const newMessage = new ContactMessage({
        userId,
        subject,
        message,
      });

      await newMessage.save();

      const emailResult = await sendEmail(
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

      if (!emailResult) {
        console.error("Contact confirmation email failed.");
      }

      return res.json({
        message: "Your message has been sent successfully.",
      });

    } catch (err) {
      console.error("Contact message error:", err);

      return res.status(500).json({
        message: "Server error",
        error: err.message,
      });
    }
  }
}

export default AuthController;