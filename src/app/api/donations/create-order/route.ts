import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { z } from "zod";
import { getDb } from "@/lib/db";
import {
  createRazorpayOrder,
  createSimulationSignature,
  generateDonationReference,
} from "@/lib/razorpay";
import {
  buildUpiIntent,
  createRemotePayflowOrder,
  generateUpiQrDataUrl,
  getPayflowUpiConfig,
} from "@/lib/payflow-upi";
import { ORGANISATION_CONFIG } from "@/config/organisation";

const createOrderSchema = z.object({
  paymentMethod: z.enum(["upi", "razorpay"]).optional().default("razorpay"),
  amountInr: z
    .number()
    .int("Amount must be a whole number in INR")
    .min(
      ORGANISATION_CONFIG.donationSettings.minAmount,
      `Minimum donation is ₹${ORGANISATION_CONFIG.donationSettings.minAmount}`
    )
    .max(
      ORGANISATION_CONFIG.donationSettings.maxAmount,
      `Maximum single online donation is ₹${ORGANISATION_CONFIG.donationSettings.maxAmount.toLocaleString("en-IN")}`
    ),
  frequency: z.enum(["one-time", "monthly"]),
  donorName: z.string().trim().min(2, "Full name is required").max(120),
  donorEmail: z.string().trim().email("Valid email address is required").max(160),
  donorMobile: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s()]{8,18}$/, "Please enter a valid mobile number"),
  message: z.string().trim().max(500).optional().default(""),
  isAnonymous: z.boolean().optional().default(false),
  consentAccepted: z.literal(true, {
    errorMap: () => ({
      message: "Please accept the privacy and communication terms to proceed.",
    }),
  }),
  campaignSlug: z.string().trim().max(120).optional().default(""),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid donation details",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const reference = generateDonationReference();
    const db = getDb();

    if (data.paymentMethod === "upi") {
      const upiConfig = getPayflowUpiConfig();
      let remoteOrderNo: string | null = null;
      let remoteIntent: string | null = null;
      let expiresAtIso = new Date(Date.now() + 15 * 60 * 1000).toISOString();

      if (upiConfig.remoteApiEnabled) {
        const remote = await createRemotePayflowOrder({
          amountInr: data.amountInr,
          reference,
          donorName: data.donorName,
          donorEmail: data.donorEmail,
        });
        if (remote) {
          remoteOrderNo = remote.order_no;
          remoteIntent = remote.upi_intent || null;
          if (remote.expires_at) expiresAtIso = remote.expires_at;
        }
      }

      const activeUpiId = upiConfig.isConfigured
        ? upiConfig.upiId
        : "demo-upi-not-configured@upi";
      const orderId = remoteOrderNo || `PF-${reference}`;
      const mode: "live" | "simulation" =
        upiConfig.isConfigured || remoteOrderNo ? "live" : "simulation";

      const upiIntent =
        remoteIntent ||
        buildUpiIntent({
          upiId: activeUpiId,
          merchantName: upiConfig.merchantName,
          amountInr: data.amountInr,
          reference,
        });

      const qrDataUrl = await generateUpiQrDataUrl(upiIntent);

      db.prepare(
        `INSERT INTO donations (
          reference, order_id, amount_inr, frequency, donor_name, donor_email,
          donor_mobile, message, is_anonymous, consent_accepted, campaign_slug,
          status, gateway_mode, payment_method, upi_id_used, expires_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'created', ?, 'upi', ?, ?)`
      ).run(
        reference,
        orderId,
        data.amountInr,
        data.frequency,
        data.donorName,
        data.donorEmail,
        data.donorMobile,
        data.message,
        data.isAnonymous ? 1 : 0,
        1,
        data.campaignSlug,
        mode,
        activeUpiId,
        expiresAtIso
      );

      return NextResponse.json({
        paymentMethod: "upi",
        reference,
        orderId,
        amountInr: data.amountInr,
        currency: "INR",
        mode,
        upiConfigured: upiConfig.isConfigured || Boolean(remoteOrderNo),
        upiId: upiConfig.isConfigured ? upiConfig.upiId : null,
        merchantName: upiConfig.merchantName,
        upiIntent,
        qrDataUrl,
        expiresAt: expiresAtIso,
      });
    }

    const order = await createRazorpayOrder({
      amountInr: data.amountInr,
      receipt: reference,
      notes: {
        reference,
        frequency: data.frequency,
        campaignSlug: data.campaignSlug || "general",
        anonymous: data.isAnonymous ? "yes" : "no",
      },
    });

    db.prepare(
      `INSERT INTO donations (
        reference, order_id, amount_inr, frequency, donor_name, donor_email,
        donor_mobile, message, is_anonymous, consent_accepted, campaign_slug,
        status, gateway_mode, payment_method
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'created', ?, 'razorpay')`
    ).run(
      reference,
      order.orderId,
      data.amountInr,
      data.frequency,
      data.donorName,
      data.donorEmail,
      data.donorMobile,
      data.message,
      data.isAnonymous ? 1 : 0,
      1,
      data.campaignSlug,
      order.mode
    );

    if (order.mode === "simulation") {
      // Only for test simulation when Razorpay test merchant keys are not set yet.
      const simPaymentId = `pay_test_sim_${crypto.randomBytes(6).toString("hex")}`;
      const simSignature = createSimulationSignature(order.orderId, simPaymentId);
      return NextResponse.json({
        reference,
        orderId: order.orderId,
        amountPaise: order.amountPaise,
        currency: order.currency,
        mode: "simulation",
        keyId: null,
        simulationPayload: {
          paymentId: simPaymentId,
          signature: simSignature,
        },
      });
    }

    return NextResponse.json({
      reference,
      orderId: order.orderId,
      amountPaise: order.amountPaise,
      currency: order.currency,
      mode: order.mode,
      keyId: order.keyId,
    });
  } catch (error) {
    console.error("Create donation order error:", error);
    return NextResponse.json(
      { error: "Unable to create payment order right now. Please try again." },
      { status: 500 }
    );
  }
}
