import QRCode from "qrcode";
import { getDb } from "@/lib/db";

export interface PayflowUpiConfig {
  upiId: string;
  merchantName: string;
  isConfigured: boolean;
  source: "env" | "admin_settings" | "unconfigured";
  remoteApiUrl: string;
  remoteApiEnabled: boolean;
}

export function isValidUpiVpa(upiId: string): boolean {
  return /^[a-zA-Z0-9._-]{2,80}@[a-zA-Z0-9.-]{2,40}$/.test(upiId.trim());
}

export function getPayflowUpiConfig(): PayflowUpiConfig {
  const envUpi = (process.env.PAYFLOW_UPI_ID || "").trim();
  const envName = (process.env.PAYFLOW_MERCHANT_NAME || "").trim();
  const remoteApiUrl = (process.env.PAYFLOW_API_URL || "").trim().replace(/\/+$/, "");
  const remoteApiKey = (process.env.PAYFLOW_API_KEY || "").trim();
  const remoteApiSecret = (process.env.PAYFLOW_API_SECRET || "").trim();

  let dbUpi = "";
  let dbName = "";
  try {
    const db = getDb();
    const rows = db
      .prepare(
        "SELECT content_key, value_text FROM site_content WHERE content_key IN ('payflow_upi_id', 'payflow_merchant_name')"
      )
      .all() as Array<{ content_key: string; value_text: string }>;

    for (const r of rows) {
      if (r.content_key === "payflow_upi_id") {
        dbUpi = (r.value_text || "").trim();
      } else if (r.content_key === "payflow_merchant_name") {
        dbName = (r.value_text || "").trim();
      }
    }
  } catch {
    // Fallback cleanly if DB is not initialized yet
  }

  const activeUpi = envUpi || dbUpi;
  const isConfigured = isValidUpiVpa(activeUpi);
  const merchantName = envName || dbName || "HUMANHOOD";

  return {
    upiId: isConfigured ? activeUpi : "",
    merchantName,
    isConfigured,
    source: envUpi && isValidUpiVpa(envUpi)
      ? "env"
      : dbUpi && isValidUpiVpa(dbUpi)
        ? "admin_settings"
        : "unconfigured",
    remoteApiUrl,
    remoteApiEnabled: Boolean(remoteApiUrl && remoteApiKey && remoteApiSecret),
  };
}

/**
 * Ported from pawan941394/payflow-upi-payment-gateway backend/api/services/qr.py
 */
export function buildUpiIntent(params: {
  upiId: string;
  merchantName: string;
  amountInr: number;
  reference: string;
}): string {
  const amount = params.amountInr.toFixed(2);
  return (
    `upi://pay?pa=${encodeURIComponent(params.upiId)}` +
    `&pn=${encodeURIComponent(params.merchantName)}` +
    `&am=${encodeURIComponent(amount)}` +
    `&tn=${encodeURIComponent(params.reference)}` +
    `&cu=INR`
  );
}

export async function generateUpiQrDataUrl(upiIntent: string): Promise<string> {
  return QRCode.toDataURL(upiIntent, {
    width: 320,
    margin: 2,
    errorCorrectionLevel: "M",
    color: {
      dark: "#100D14",
      light: "#FFFFFF",
    },
  });
}

export async function createRemotePayflowOrder(params: {
  amountInr: number;
  reference: string;
  donorName: string;
  donorEmail: string;
}): Promise<{
  order_no: string;
  upi_intent?: string | null;
  expires_at?: string | null;
} | null> {
  const apiUrl = (process.env.PAYFLOW_API_URL || "").trim().replace(/\/+$/, "");
  const apiKey = (process.env.PAYFLOW_API_KEY || "").trim();
  const apiSecret = (process.env.PAYFLOW_API_SECRET || "").trim();

  if (!apiUrl || !apiKey || !apiSecret) {
    return null;
  }

  // Reject unsafe protocols to prevent SSRF misconfiguration
  if (!apiUrl.startsWith("https://") && !apiUrl.startsWith("http://127.0.0.1")) {
    throw new Error("PAYFLOW_API_URL must use HTTPS in production.");
  }

  const res = await fetch(`${apiUrl}/v1/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Api-Key": apiKey,
      "X-Api-Secret": apiSecret,
    },
    body: JSON.stringify({
      amount: params.amountInr,
      note: `HUMANHOOD ${params.reference}`,
      customer_name: params.donorName,
      customer_email: params.donorEmail,
      expiry_minutes: 15,
    }),
    signal: AbortSignal.timeout(10000),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`PayFlow API order creation failed: ${errText}`);
  }

  return (await res.json()) as {
    order_no: string;
    upi_intent?: string | null;
    expires_at?: string | null;
  };
}
