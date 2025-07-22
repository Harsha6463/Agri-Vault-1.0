
import mongoose from "mongoose";

const ContactMessageSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Name is required"],
    trim: true
  },
  email: {
    type: String,
    required: [true, "Email is required"],
    match: [/\S+@\S+\.\S+/, "Invalid email format"]
  },
  phone: {
    type: String,
    default: ""
  },
  subject: {
    type: String,
    required: [true, "Subject is required"]
  },
  message: {
    type: String,
    required: [true, "Message is required"],
    minlength: [10, "Message must be at least 10 characters"]
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model("ContactMessage", ContactMessageSchema);
