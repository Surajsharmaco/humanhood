import { getDb } from "@/lib/db";

export async function sendDonationConfirmationEmail(params: {
  donorName: string;
  donorEmail: string;
  amountInr: number;
  frequency: "one-time" | "monthly";
  reference: string;
  gatewayMode: "test" | "simulation" | "live";
}): Promise<boolean> {
  const db = getDb();
  const isLive = params.gatewayMode === "live";
  const subject = isLive
    ? `Thank you for supporting HUMANHOOD — Ref ${params.reference}`
    : `[Test Mode] HUMANHOOD Donation Acknowledgement — Ref ${params.reference}`;

  const fromAddress = process.env.EMAIL_FROM || "noreply@humanhood.org.example";
  const resendKey = process.env.RESEND_API_KEY?.trim();

  const htmlBody = `
    <div style="font-family: Manrope, Arial, sans-serif; color: #100D14; max-width: 560px; margin: 0 auto; padding: 24px;">
      <h1 style="color: #7500B8; font-size: 24px;">Thank You for Choosing Kindness, ${escapeHtml(params.donorName)}.</h1>
      <p>We have recorded your ${params.frequency} contribution acknowledgement with HUMANHOOD.</p>
      <div style="background: #F8F5FA; border: 1px solid #E9E1EF; border-radius: 12px; padding: 16px; margin: 16px 0;">
        <p style="margin: 4px 0;"><strong>Reference:</strong> ${escapeHtml(params.reference)}</p>
        <p style="margin: 4px 0;"><strong>Amount:</strong> INR ${params.amountInr.toLocaleString("en-IN")}</p>
        <p style="margin: 4px 0;"><strong>Frequency:</strong> ${params.frequency === "monthly" ? "Monthly Support" : "One-Time Contribution"}</p>
        <p style="margin: 4px 0;"><strong>Gateway Mode:</strong> ${params.gatewayMode.toUpperCase()}</p>
      </div>
      ${
        !isLive
          ? `<p style="font-size: 13px; color: #746B7B;">Note: This acknowledgement was generated in Razorpay ${params.gatewayMode} mode. No live payment or tax-exemption receipt is claimed.</p>`
          : `<p style="font-size: 13px; color: #746B7B;">Note: Tax-deduction receipts are only issued if valid 80G approval is active and verified.</p>`
      }
      <p style="margin-top: 24px; color: #746B7B;">A Little Kindness. A More Humane World.<br/>HUMANHOOD</p>
    </div>
  `;

  if (resendKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [params.donorEmail],
          subject,
          html: htmlBody,
        }),
      });

      if (res.ok) {
        db.prepare(
          `INSERT INTO email_logs (recipient, subject, template, reference, status) VALUES (?, ?, ?, ?, ?)`
        ).run(params.donorEmail, subject, "donation_confirmation", params.reference, "sent");
        return true;
      }

      const err = await res.text();
      db.prepare(
        `INSERT INTO email_logs (recipient, subject, template, reference, status, error_message) VALUES (?, ?, ?, ?, ?, ?)`
      ).run(
        params.donorEmail,
        subject,
        "donation_confirmation",
        params.reference,
        "failed",
        err.slice(0, 400)
      );
      return false;
    } catch (error) {
      db.prepare(
        `INSERT INTO email_logs (recipient, subject, template, reference, status, error_message) VALUES (?, ?, ?, ?, ?, ?)`
      ).run(
        params.donorEmail,
        subject,
        "donation_confirmation",
        params.reference,
        "failed",
        error instanceof Error ? error.message : "Unknown email error"
      );
      return false;
    }
  }

  // Record structured audit log when email provider credentials are not yet configured.
  db.prepare(
    `INSERT INTO email_logs (recipient, subject, template, reference, status, error_message) VALUES (?, ?, ?, ?, ?, ?)`
  ).run(
    params.donorEmail,
    subject,
    "donation_confirmation",
    params.reference,
    "queued_no_provider",
    "RESEND_API_KEY not configured; logged in email_logs for audit."
  );
  return true;
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
