import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { verifyRazorpayWebhookSignature } from "@/lib/razorpay";

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-razorpay-signature");

  if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
    return NextResponse.json(
      { error: "Invalid or unconfigured webhook signature" },
      { status: 401 }
    );
  }

  try {
    const event = JSON.parse(rawBody) as {
      event?: string;
      payload?: {
        payment?: {
          entity?: {
            id?: string;
            order_id?: string;
            status?: string;
          };
        };
      };
    };

    const paymentEntity = event.payload?.payment?.entity;
    const orderId = paymentEntity?.order_id;
    const paymentId = paymentEntity?.id;

    if (!orderId) {
      return NextResponse.json({ received: true, ignored: true });
    }

    const db = getDb();
    if (event.event === "payment.captured" && paymentId) {
      db.prepare(
        `UPDATE donations
         SET payment_id = COALESCE(payment_id, ?),
             status = 'verified',
             webhook_verified = 1,
             updated_at = datetime('now')
         WHERE order_id = ? AND status != 'verified'`
      ).run(paymentId, orderId);
    } else if (event.event === "payment.failed") {
      db.prepare(
        `UPDATE donations
         SET status = CASE WHEN status = 'verified' THEN 'verified' ELSE 'failed' END,
             webhook_verified = 1,
             updated_at = datetime('now')
         WHERE order_id = ?`
      ).run(orderId);
    }

    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json({ error: "Malformed webhook payload" }, { status: 400 });
  }
}
