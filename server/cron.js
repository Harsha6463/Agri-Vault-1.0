import cron from "node-cron";
import Loan from "./models/Loan.js";
import Farm from "./models/Farm.js";
import User from "./models/User.js";
import { sendEmail } from "./services/emailService.js";

cron.schedule("0 10 * * *", async () => {
  console.log("📧 Sending loan repayment reminders to all users...");

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  try {
    const users = await User.find().select("_id email firstName lastName");

    for (const user of users) {
      const farms = await Farm.find({ farmer: user._id }).select("_id");
      if (!farms.length) continue;

      const farmIds = farms.map(f => f._id);
      const loans = await Loan.find({ farm: { $in: farmIds } });

      const reminders = [];

      for (const loan of loans) {
        for (const payment of loan.repaymentSchedule) {
          const dueDate = new Date(payment.dueDate);
          dueDate.setHours(0, 0, 0, 0);

          const daysUntilDue = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
          const isPending = payment.status === "pending";

          if (isPending && (
              dueDate < today ||                     // overdue
              daysUntilDue <= 5 ||                   // within 5 days
              dueDate.getMonth() >= today.getMonth() // future months
          )) {
            reminders.push({
              dueDateStr: dueDate.toLocaleDateString(),
              amountDue: payment.amount.toLocaleString(),
              isOverdue: dueDate < today,
              isDueSoon: daysUntilDue <= 5 && dueDate >= today
            });
          }
        }
      }

      if (reminders.length > 0) {
        const paymentList = reminders.map(p => {
          let tag = p.isOverdue
            ? "⚠️ <span style='color:red;'>Overdue</span>"
            : p.isDueSoon
              ? "⏰ <span style='color:orange;'>Due Soon</span>"
              : "📅 Upcoming";

          return `<li>${tag} - <strong>₹${p.amountDue}</strong> due on <strong>${p.dueDateStr}</strong></li>`;
        }).join("");

        const emailHTML = `
          <div style="font-family: Arial; background: #fffbe6; padding: 20px; border-radius: 8px;">
            <h2 style="color: #e67e22;">🔔 Loan Repayment Reminder</h2>
            <p>Dear <strong>${user.firstName} ${user.lastName}</strong>,</p>
            <p>You have the following loan repayments due or overdue:</p>
            <ul style="padding-left: 20px;">${paymentList}</ul>
            <p>Please ensure repayments are made to avoid penalties and maintain good credit standing.</p>
            <br>
            <p>Thank you,<br><strong>Farm IT Team</strong></p>
          </div>
        `;

        try {
          await sendEmail(user.email, "Farm IT - Loan Repayment Reminder", emailHTML);
          console.log(`✅ Sent reminder to ${user.email}`);
        } catch (err) {
          console.error(`❌ Failed to send email to ${user.email}:`, err);
        }
      } else {
        console.log(`ℹ️ No reminders to send for ${user.email}`);
      }
    }

  } catch (err) {
    console.error("❌ Cron job error:", err);
  }
}, {
  timezone: "Asia/Kolkata"
});
