import { Resend } from "resend";

if (!process.env.RESEND_API_KEY) {
  throw new Error("RESEND_API_KEY is missing in .env");
}

const resend = new Resend(process.env.RESEND_API_KEY);

export const sendEmail = async (to, subject, htmlContent) => {
  try {
    const { data, error } = await resend.emails.send({
      from: "AgriVault <onboarding@resend.dev>",
      to,
      subject,
      html: htmlContent,
    });

    if (error) {
      console.error("Resend email error:", error);
      return null;
    }

    console.log("Email sent successfully:", data.id);
    return data;
  } catch (error) {
    console.error("Error sending email:", error);
    return null;
  }
};