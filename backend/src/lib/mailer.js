import axios from "axios";

/**
 * Optional email delivery via Resend REST API when RESEND_API_KEY is configured.
 * Silently no-ops if no email service is configured so in-app invitations always succeed.
 */
export async function sendInvitationEmail({
  toEmail,
  inviterName,
  problemTitle,
  interviewType,
  inviteUrl,
}) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail = process.env.EMAIL_FROM?.trim();

  if (!apiKey || !fromEmail || !toEmail) {
    return { sent: false, reason: "Email service not configured" };
  }

  try {
    await axios.post(
      "https://api.resend.com/emails",
      {
        from: fromEmail,
        to: [toEmail],
        subject: `${inviterName} invited you to a NexInterview (${interviewType.toUpperCase()}) session`,
        html: `
          <div style="font-family: Inter, Arial, sans-serif; color: #11110F; line-height: 1.6;">
            <h2>Mock Interview Invitation</h2>
            <p><strong>${inviterName}</strong> invited you to a private <strong>${interviewType.toUpperCase()}</strong> interview session on NexInterview.</p>
            <p><strong>Topic / Focus:</strong> ${problemTitle}</p>
            <p><a href="${inviteUrl}" style="display:inline-block;padding:10px 18px;background:#9A87E8;color:#11110F;text-decoration:none;border-radius:6px;font-weight:600;">View & Accept Invitation</a></p>
            <p style="font-size:12px;color:#555;">You can also accept or decline this invitation from your Sessions inbox inside NexInterview.</p>
          </div>
        `,
      },
      {
        timeout: 8000,
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
      }
    );
    return { sent: true };
  } catch (err) {
    console.warn("Invitation email delivery skipped:", err.message);
    return { sent: false, reason: "Email delivery failed" };
  }
}
