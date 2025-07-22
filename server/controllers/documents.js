import Document from "../models/Document.js";
import path from "path";
import { sendEmail } from "../services/emailService.js";
import User from "../models/User.js";

class DocumentController {
  async uploadDocument(req, res) {
  try {
    const { title, type, relatedModel, relatedId } = req.body;

    const document = new Document({
      title,
      type,
      filePath: req.file.path,
      owner: req.user.userId,
      relatedTo: {
        model: relatedModel,
        id: relatedId,
      },
    });

    await document.save();

    const user = await User.findById(req.user.userId).select("email firstName lastName");

    const emailHTML = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; background-color: #fffefc; border: 1px solid #eaeaea; border-radius: 10px;">
        <h2 style="text-align: center; color: #FFA500;">📤 Document Uploaded</h2>
        <hr style="border: none; border-top: 1px solid #ddd;" />

        <p style="font-size: 16px; color: #333;">
          Dear <strong>${user.firstName} ${user.lastName}</strong>,
        </p>

        <p style="font-size: 15px; color: #555;">
          Your document titled <strong>${title}</strong> has been successfully uploaded to the Farm IT system. It is now under review by our verification team. 🔍
        </p>

        <p style="font-size: 15px; color: #555;">
          You will receive a confirmation email once the document has been verified.
        </p>

        <div style="text-align: center; margin: 30px 0;">
          <a href="http://localhost:3000/dashboard" target="_blank" style="padding: 12px 24px; background-color: #FFA500; color: white; text-decoration: none; border-radius: 6px; font-weight: bold;">
            🧾 View Document Status
          </a>
        </div>

        <p style="font-size: 14px; color: #777;">
          If you have any questions, please contact our support team for assistance.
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
      "Farm IT - Document Verification in Progress",
      emailHTML
    );

    console.log("📧 Document upload email sent to:", user.email);
    res.json(document);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
}

  
  

  async getMyDocuments(req, res) {
    try {
      const documents = await Document.find({ owner: req.user.userId }).sort(
        "-uploadedAt"
      );
      res.json(documents);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  }

  async deleteDocument(req, res) {
    try {
      const document = await Document.findOneAndDelete({
        _id: req.params.id,
        owner: req.user.userId,
      });

      if (!document) {
        return res.status(404).json({ message: "Document not found" });
      }

      res.json({ message: "Document deleted successfully" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  }

  async downloadDocument(req, res) {
    try {
      const document = await Document.findOne({
        _id: req.params.id,
        owner: req.user.userId,
      });

      if (!document) {
        return res.status(404).json({ message: "Document not found" });
      }

      res.download(
        path.join(__dirname, "../", document.filePath),
        document.title,
        (err) => {
          if (err) {
            console.error("Error while sending the file:", err);
            res.status(500).json({ message: "Error while downloading the document" });
          }
        }
      );
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  }
}

export default DocumentController;
