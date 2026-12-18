import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { verifyRazorpayPaymentSignature } from "@/lib/razorpay";
import { sendDonationConfirmationEmail } from "@/lib/email";

const verifySchema = z.object({
  orderId: z.string().trim().min(5),
  paymentId: z.string().trim().min(5),
  signature: z.string().trim().min(10),
  outcome: z.enum(["success", "pending", "failed"]).optional().default("success"),
});

interface DonationRow {
  id: number;
  reference: string;
  order_id: string;
  payment_id: string | null;
  amount_inr: number;
  frequency: "one-time" | "monthly";
  donor_name: string;
  donor_email: string;
  status: string;
  gateway_mode: "test" | "simulation" | "live";
  email_sent: number;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid payment verification payload." },
        { status: 400 }
      );
    }

    const { orderId, paymentId, signature, outcome } = parsed.data;
    const db = getDb();

    const donation = db
      .prepare("SELECT * FROM donations WHERE order_id = ?")
      .get(orderId) as DonationRow | undefined;

    if (!donation) {
      return NextResponse.json(
        { error: "Donation order record not found." },
        { status: 404 }
      );
    }

    // Prevent duplicate payment processing (idempotent return)
    if (donation.status === "verified") {
      return NextResponse.json({
        alreadyProcessed: true,
        reference: donation.reference,
        amountInr: donation.amount_inr,
        frequency: donation.frequency,
        status: donation.status,
        gatewayMode: donation.gateway_mode,
      });
    }

    if (outcome === "failed") {
      db.prepare(
        `UPDATE donations SET status = 'failed', updated_at = datetime('now') WHERE id = ?`
      ).run(donation.id);
      return NextResponse.json({
        reference: donation.reference,
        amountInr: donation.amount_inr,
        frequency: donation.frequency,
        status: "failed",
        gatewayMode: donation.gateway_mode,
      });
    }

    if (outcome === "pending") {
      db.prepare(
        `UPDATE donations SET status = 'pending', updated_at = datetime('now') WHERE id = ?`
      ).run(donation.id);
      return NextResponse.json({
        reference: donation.reference,
        amountInr: donation.amount_inr,
        frequency: donation.frequency,
        status: "pending",
        gatewayMode: donation.gateway_mode,
      });
    }

    const isSignatureValid = verifyRazorpayPaymentSignature({
      orderId,
      paymentId,
      signature,
      mode: donation.gateway_mode,
    });

    if (!isSignatureValid) {
      db.prepare(
        `UPDATE donations SET status = 'failed', updated_at = datetime('now') WHERE id = ?`
      ).run(donation.id);
      return NextResponse.json(
        { error: "Payment signature verification failed." },
        { status: 400 }
      );
    }

    // Prevent reusing the same payment_id across orders
    const existingPayment = db
      .prepare("SELECT id FROM donations WHERE payment_id = ? AND id != ?")
      .get(paymentId, donation.id) as { id: number } | undefined;

    if (existingPayment) {
      return NextResponse.json(
        { error: "Duplicate payment reference detected." },
        { status: 409 }
      );
    }

    db.prepare(
      `UPDATE donations
       SET payment_id = ?, status = 'verified', updated_at = datetime('now')
       WHERE id = ?`
    ).run(paymentId, donation.id);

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
        db.prepare(`UPDATE donations SET email_sent = 1 WHERE id = ?`).run(
          donation.id
        );
      }
    }

    return NextResponse.json({
      reference: donation.reference,
      amountInr: donation.amount_inr,
      frequency: donation.frequency,
      status: "verified",
      gatewayMode: donation.gateway_mode,
      emailDispatched,
    });
  } catch (error) {
    console.error("Verify donation error:", error);
    return NextResponse.json(
      { error: "Unable to verify donation status." },
      { status: 500 }
    );
  }
}
