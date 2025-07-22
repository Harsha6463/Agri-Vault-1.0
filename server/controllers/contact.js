import ContactMessage from "../models/Contact.js";
import { sendEmail } from "../services/emailService.js";

class ContactController {
async submitContactForm(req, res) {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const newMessage = new ContactMessage({ name, email, subject, message });
    await newMessage.save();

    const emailContent = `
      <div style="font-family: Arial, sans-serif; background-color: #f8f9fa; padding: 20px; border-radius: 8px; color: #212529;">
        <h2 style="color: #198754;">📬 Message Received</h2>

        <p>Hi <strong style="color: #0d6efd;">${name}</strong>,</p>

        <p>Thank you for contacting <strong style="color: #20c997;">FarmConnect</strong>. We appreciate you taking the time to reach out to us.</p>

        <p><strong style="color: #6610f2;">Subject:</strong> ${subject}</p>
        <p><strong style="color: #fd7e14;">Email:</strong> ${email}</p>
        <p><strong style="color: #dc3545;">Message:</strong><br/>${message}</p>

        <p style="margin-top: 20px;">Our support team will review your message and get back to you as soon as possible.</p>

        <p>Warm regards,<br/>
        <strong style="color: #0dcaf0;">FarmConnect Team</strong></p>
      </div>
    `;

    await sendEmail(
      email,
      "FarmConnect - We've Received Your Message!",
      emailContent
    );

    res.status(201).json({
      success: true,
      message: "Message sent successfully. Confirmation email sent.",
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "Failed to send message",
      details: err.message,
    });
  }
}

  async getAllMessages(req, res) {
    try {
      const messages = await ContactMessage.find().sort({ createdAt: -1 });
      res.status(200).json(messages);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to fetch messages", details: err.message });
    }
  }

  async deleteMessage(req, res) {
    try {
      const { id } = req.params;

      const message = await ContactMessage.findByIdAndDelete(id);

      if (!message) {
        return res.status(404).json({ error: "Message not found" });
      }

      res.status(200).json({
        success: true,
        message: "Message deleted successfully"
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to delete message", details: err.message });
    }
  }
}

export default ContactController;
