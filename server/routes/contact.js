import express from "express";
import ContactController from "../controllers/contact.js";

const router = express.Router();
const contactController = new ContactController();

router.post("/contact", (req, res) => contactController.submitContactForm(req, res));
router.get("/contact", (req, res) => contactController.getAllMessages(req, res));
router.delete("/contact/:id", (req, res) => contactController.deleteMessage(req, res));

export default router;
