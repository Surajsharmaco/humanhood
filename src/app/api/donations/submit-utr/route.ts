import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { sendDonationConfirmationEmail } from "@/lib/email";

const utrSchema = z.object({
  reference: z.string().trim().min(5).max(40),
  utr: z
    .string()
    .trim()
    .regex(
      /^[a-zA-Z0-9]{10,22}$/,
      "UTR / UPI Transaction ID must be 10–22 letters or numbers."
    )
    .optional(),
  action: z.enum(["submit", "simulate_paid"]).optional().default("submit"),
});

interface DonationRow {
  id: number;
  reference: string;
  order_id: string;
  amount_inr: number;
  frequency: "one-time" | "monthly";
  donor_name: string;
  donor_email: string;
  status: string;
  gateway_mode: "test" | "simulation" | "live";
  payment_method: string;
  utr_number: string | null;
  upi_id_used: string;
  expires_at: string | null;
  email_sent: number;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = utrSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Please enter a valid 10–22 character UTR reference.",
        },
        { status: 400 }
      );
    }

    const { reference, utr, action } = parsed.data;
    const db = getDb();

    const donation = db
      .prepare("SELECT * FROM donations WHERE reference = ?")
      .get(reference) as DonationRow | undefined;

    if (!donation) {
      return NextResponse.json(
        { error: "Donation order record not found." },
        { status: 404 }
      );
    }

    if (donation.payment_method !== "upi") {
      return NextResponse.json(
        { error: "UTR submission is only supported for Direct UPI orders." },
        { status: 400 }
      );
    }

    if (donation.status === "verified") {
      return NextResponse.json({
        alreadyProcessed: true,
        reference: donation.reference,
        amountInr: donation.amount_inr,
        frequency: donation.frequency,
        status: donation.status,
        utr: donation.utr_number,
        gatewayMode: donation.gateway_mode,
      });
    }

    if (donation.status === "failed") {
      return NextResponse.json(
        { error: "This donation order was marked failed. Please start a fresh contribution." },
        { status: 400 }
      );
    }

    if (action === "simulate_paid") {
      if (donation.gateway_mode !== "simulation") {
        return NextResponse.json(
          { error: "Simulation is disabled when a live UPI ID is active." },
          { status: 403 }
        );
      }

      const simUtr = `SIM${Date.now().toString().slice(-11)}`;
      db.prepare(
        `UPDATE donations
         SET utr_number = ?, payment_id = ?, status = 'verified', updated_at = datetime('now')
         WHERE id = ?`
      ).run(simUtr, `UTR-${simUtr}`, donation.id);

      const emailSent = await sendDonationConfirmationEmail({
        donorName: donation.donor_name,
        donorEmail: donation.donor_email,
        amountInr: donation.amount_inr,
        frequency: donation.frequency,
        reference: donation.reference,
        gatewayMode: donation.gateway_mode,
      });
      if (emailSent) {
        db.prepare("UPDATE donations SET email_sent = 1 WHERE id = ?").run(donation.id);
      }

      return NextResponse.json({
        reference: donation.reference,
        amountInr: donation.amount_inr,
        frequency: donation.frequency,
        status: "verified",
        utr: simUtr,
        gatewayMode: donation.gateway_mode,
      });
    }

    if (!utr) {
      return NextResponse.json(
        { error: "UTR / UPI Reference number is required." },
        { status: 400 }
      );
    }

    const normalizedUtr = utr.toUpperCase();

    // Prevent reusing the same UTR across different donation orders
    const duplicate = db
      .prepare("SELECT id FROM donations WHERE utr_number = ? AND id != ?")
      .get(normalizedUtr, donation.id) as { id: number } | undefined;

    if (duplicate) {
      return NextResponse.json(
        {
          error:
            "This UTR reference has already been submitted for another order. Please check your UPI app or contact help.humanhood@gmail.com.",
        },
        { status: 409 }
      );
    }

    db.prepare(
      `UPDATE donations
       SET utr_number = ?, payment_id = ?, status = 'pending', updated_at = datetime('now')
       WHERE id = ?`
    ).run(normalizedUtr, `UTR-${normalizedUtr}`, donation.id);

    return NextResponse.json({
      reference: donation.reference,
      amountInr: donation.amount_inr,
      frequency: donation.frequency,
      status: "pending",
      utr: normalizedUtr,
      gatewayMode: donation.gateway_mode,
    });
  } catch (error) {
    console.error("Submit UTR error:", error);
    return NextResponse.json(
      { error: "Unable to submit UTR right now. Please try again." },
      { status: 500 }
    );
  }
}
