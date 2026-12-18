import crypto from "node:crypto";

export interface RazorpayConfigStatus {
  hasKeys: boolean;
  keyId: string | null;
  mode: "test" | "simulation" | "live";
}

export function getRazorpayConfigStatus(): RazorpayConfigStatus {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim() || "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || "";

  if (!keyId || !keySecret) {
    return {
      hasKeys: false,
      keyId: null,
      mode: "simulation",
    };
  }

  const isLive = keyId.startsWith("rzp_live_");
  return {
    hasKeys: true,
    keyId,
    mode: isLive ? "live" : "test",
  };
}

export function generateDonationReference(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randomPart = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `HH-${datePart}-${randomPart}`;
}

export async function createRazorpayOrder(params: {
  amountInr: number;
  receipt: string;
  notes: Record<string, string>;
}): Promise<{
  orderId: string;
  amountPaise: number;
  currency: string;
  mode: "test" | "simulation" | "live";
  keyId: string | null;
}> {
  const config = getRazorpayConfigStatus();
  const amountPaise = Math.round(params.amountInr * 100);

  if (!config.hasKeys || !config.keyId) {
    // Clean sandbox simulation order when Razorpay test merchant keys are not yet supplied.
    const simulatedOrderId = `order_test_sim_${crypto.randomBytes(6).toString("hex")}`;
    return {
      orderId: simulatedOrderId,
      amountPaise,
      currency: "INR",
      mode: "simulation",
      keyId: null,
    };
  }

  const keySecret = process.env.RAZORPAY_KEY_SECRET!.trim();
  const authHeader = Buffer.from(`${config.keyId}:${keySecret}`).toString(
    "base64"
  );

  const response = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${authHeader}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency: "INR",
      receipt: params.receipt,
      notes: params.notes,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Razorpay order creation failed: ${errorText}`);
  }

  const data = (await response.json()) as {
    id: string;
    amount: number;
    currency: string;
  };

  return {
    orderId: data.id,
    amountPaise: data.amount,
    currency: data.currency,
    mode: config.mode,
    keyId: config.keyId,
  };
}

export function verifyRazorpayPaymentSignature(params: {
  orderId: string;
  paymentId: string;
  signature: string;
  mode: "test" | "simulation" | "live";
}): boolean {
  if (params.mode === "simulation") {
    // Simulation mode uses a server-issued HMAC challenge signed with ADMIN_SESSION_SECRET
    const simSecret =
      process.env.ADMIN_SESSION_SECRET ||
      "dev-humanhood-local-session-secret-change-in-production";
    const expected = crypto
      .createHmac("sha256", simSecret)
      .update(`${params.orderId}|${params.paymentId}`)
      .digest("hex");
    const a = Buffer.from(params.signature, "utf8");
    const b = Buffer.from(expected, "utf8");
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }

  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keySecret) {
    return false;
  }

  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(`${params.orderId}|${params.paymentId}`)
    .digest("hex");

  const sigBuf = Buffer.from(params.signature, "utf8");
  const expectedBuf = Buffer.from(expected, "utf8");
  return (
    sigBuf.length === expectedBuf.length &&
    crypto.timingSafeEqual(sigBuf, expectedBuf)
  );
}

export function createSimulationSignature(
  orderId: string,
  paymentId: string
): string {
  const simSecret =
    process.env.ADMIN_SESSION_SECRET ||
    "dev-humanhood-local-session-secret-change-in-production";
  return crypto
    .createHmac("sha256", simSecret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
}

export function verifyRazorpayWebhookSignature(
  rawBody: string,
  receivedSignature: string | null
): boolean {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
  if (!webhookSecret || !receivedSignature) {
    return false;
  }
  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");
  const a = Buffer.from(receivedSignature, "utf8");
  const b = Buffer.from(expected, "utf8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
