import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getPayflowUpiConfig } from "@/lib/payflow-upi";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDb();
  const donations = db
    .prepare("SELECT * FROM donations ORDER BY created_at DESC LIMIT 500")
    .all()
    .map((r) => ({ ...r }));
  const volunteers = db
    .prepare("SELECT * FROM volunteers ORDER BY created_at DESC LIMIT 500")
    .all()
    .map((r) => ({ ...r }));
  const campaigns = db
    .prepare("SELECT * FROM campaigns ORDER BY id ASC")
    .all()
    .map((r) => ({ ...r }));
  const contacts = db
    .prepare("SELECT * FROM contact_submissions ORDER BY created_at DESC LIMIT 500")
    .all()
    .map((r) => ({ ...r }));
  const newsletter = db
    .prepare("SELECT * FROM newsletter_subscribers ORDER BY created_at DESC LIMIT 500")
    .all()
    .map((r) => ({ ...r }));
  const metrics = db
    .prepare("SELECT * FROM impact_metrics ORDER BY display_order ASC")
    .all()
    .map((r) => ({ ...r }));
  const siteContent = db
    .prepare("SELECT * FROM site_content ORDER BY content_key ASC")
    .all()
    .map((r) => ({ ...r }));
  const emailLogs = db
    .prepare("SELECT * FROM email_logs ORDER BY created_at DESC LIMIT 100")
    .all()
    .map((r) => ({ ...r }));

  const paymentSummary = db
    .prepare(
      `SELECT
        COALESCE(SUM(CASE WHEN status = 'verified' THEN amount_inr ELSE 0 END), 0) as totalVerifiedAmountInr,
        COALESCE(SUM(CASE WHEN status = 'verified' AND gateway_mode = 'live' THEN amount_inr ELSE 0 END), 0) as verifiedLiveAmountInr,
        COALESCE(SUM(CASE WHEN status = 'verified' AND gateway_mode != 'live' THEN amount_inr ELSE 0 END), 0) as verifiedTestAmountInr,
        SUM(CASE WHEN status = 'verified' THEN 1 ELSE 0 END) as verifiedCount,
        SUM(CASE WHEN status IN ('created', 'pending') THEN 1 ELSE 0 END) as pendingCount,
        SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) as failedCount
      FROM donations`
    )
    .get() as Record<string, number | null>;

  const upiConfig = getPayflowUpiConfig();

  return NextResponse.json({
    admin: session.email,
    upiConfig,
    summary: {
      totalVerifiedAmountInr: Number(paymentSummary?.totalVerifiedAmountInr || 0),
      verifiedLiveAmountInr: Number(paymentSummary?.verifiedLiveAmountInr || 0),
      verifiedTestAmountInr: Number(paymentSummary?.verifiedTestAmountInr || 0),
      verifiedCount: Number(paymentSummary?.verifiedCount || 0),
      pendingCount: Number(paymentSummary?.pendingCount || 0),
      failedCount: Number(paymentSummary?.failedCount || 0),
    },
    donations,
    volunteers,
    campaigns,
    contacts,
    newsletter,
    metrics,
    siteContent,
    emailLogs,
  });
}
