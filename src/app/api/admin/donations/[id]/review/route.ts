import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { sendDonationConfirmationEmail } from "@/lib/email";

const reviewSchema = z.object({
  action: z.enum(["approve", "reject"]),
  utr: z
    .string()
    .trim()
    .regex(/^[a-zA-Z0-9]{10,22}$/, "UTR must be 10–22 alphanumeric characters")
    .optional(),
});

interface DonationRow {
  id: number;
  reference: string;
  amount_inr: number;
  frequency: "one-time" | "monthly";
  donor_name: string;
  donor_email: string;
  status: string;
  gateway_mode: "test" | "simulation" | "live";
  utr_number: string | null;
  email_sent: number;
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const donationId = Number(id);
  if (!Number.isInteger(donationId) || donationId <= 0) {
    return NextResponse.json({ error: "Invalid donation ID" }, { status: 400 });
  }

  const body = await req.json();
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid review payload" },
      { status: 400 }
    );
  }

  const db = getDb();
  const donation = db
    .prepare("SELECT * FROM donations WHERE id = ?")
    .get(donationId) as DonationRow | undefined;

  if (!donation) {
    return NextResponse.json({ error: "Donation not found" }, { status: 404 });
  }

  if (parsed.data.action === "reject") {
    db.prepare(
      `UPDATE donations SET status = 'failed', updated_at = datetime('now') WHERE id = ?`
    ).run(donation.id);
    return NextResponse.json({ updated: true, status: "failed" });
  }

  const finalUtr = parsed.data.utr
    ? parsed.data.utr.toUpperCase()
    : donation.utr_number;

  if (finalUtr) {
    const dup = db
      .prepare("SELECT id FROM donations WHERE utr_number = ? AND id != ?")
      .get(finalUtr, donation.id) as { id: number } | undefined;
    if (dup) {
      return NextResponse.json(
        { error: "Another donation already uses this UTR number." },
        { status: 409 }
      );
    }
  }

  db.prepare(
    `UPDATE donations
     SET status = 'verified',
         utr_number = COALESCE(?, utr_number),
         payment_id = COALESCE(?, payment_id),
         updated_at = datetime('now')
     WHERE id = ?`
  ).run(finalUtr || null, finalUtr ? `UTR-${finalUtr}` : null, donation.id);

  let emailDispatched = Boolean(donation.email_sent);
  if (!emailDispatched) {
    emailDispatched = await sendDonationConfirmationEmail({
      donorName: donation.donor_name,
      donorEmail: donation.donor_email,
      amountInr: donation.amount_inr,
      frequency: donation.frequency,
      reference: donation.reference,
      gatewayMode: donation.gateway_mode,
    });
    if (emailDispatched) {
      db.prepare("UPDATE donations SET email_sent = 1 WHERE id = ?").run(
        donation.id
      );
    }
  }

  return NextResponse.json({
    updated: true,
    status: "verified",
    emailDispatched,
  });
}
