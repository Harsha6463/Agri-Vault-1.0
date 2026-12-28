
import mongoose from "mongoose";

const loanSchema = new mongoose.Schema({
  farm: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Farm",
    required: true,
  },

  amount: {
    type: Number,
    required: true,
    min: 1,
  },

  interestRate: {
    type: Number,
    required: true,
    min: 0,
  },

  duration: {
    type: Number, // Duration in months
    required: true,
    min: 1,
  },

  status: {
    type: String,
    enum: [
      "pending",
      "approved",
      "rejected",
      "active",
      "completed",
      "defaulted",
      "verified",
      "credited",
      "debited",
    ],
    default: "pending",
  },

  rejectionReason: {
    type: String,
    required: function () {
      return this.status === "rejected";
    },
    trim: true,
    default: undefined,
  },

  repaymentSchedule: [
    {
      dueDate: {
        type: Date,
        required: true,
      },

      amount: {
        type: Number,
        required: true,
        min: 0,
      },

      status: {
        type: String,
        enum: ["pending", "paid", "overdue"],
        default: "pending",
      },

      paidDate: {
        type: Date,
        default: null,
      },

      overdueAmount: {
        type: Number,
        default: 0,
        min: 0,
      },
    },
  ],

  investors: [
    {
      investor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },

      amount: {
        type: Number,
        required: true,
        min: 0,
      },

      date: {
        type: Date,
        default: Date.now,
      },
    },
  ],

  createdAt: {
    type: Date,
    default: Date.now,
  },

  disbursedAt: {
    type: Date,
    default: null,
  },
});

const Loan = mongoose.model("Loan", loanSchema);

export default Loan;
