
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_SENDER_USERNAME,
    pass: process.env.EMAIL_SENDER_PASSWORD?.replace(/\s/g, ""),
  },
});

export const sendEmail = async (to, subject, htmlContent) => {
  try {
    console.log("EMAIL FUNCTION CALLED");
    console.log("Recipient:", to);

    await transporter.verify();
    console.log("GMAIL SMTP CONNECTED");

    const info = await transporter.sendMail({
      from: process.env.EMAIL_SENDER_USERNAME,
      to,
      subject,
      html: htmlContent,
    });

    console.log("EMAIL SENT:", info.response);
    console.log("MESSAGE ID:", info.messageId);

    return info;
  } catch (error) {
    console.error("EMAIL ERROR:", error.message);
    console.error("ERROR CODE:", error.code);
    return null;
  }
};
