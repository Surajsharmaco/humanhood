import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDb();
  const donations = db
    .prepare("SELECT * FROM donations ORDER BY created_at DESC LIMIT 200")
    .all();
  const volunteers = db
    .prepare("SELECT * FROM volunteers ORDER BY created_at DESC LIMIT 200")
    .all();
  const campaigns = db
    .prepare("SELECT * FROM campaigns ORDER BY id ASC")
    .all();
  const contacts = db
    .prepare("SELECT * FROM contact_submissions ORDER BY created_at DESC LIMIT 200")
    .all();
  const newsletter = db
    .prepare("SELECT * FROM newsletter_subscribers ORDER BY created_at DESC LIMIT 200")
    .all();
  const metrics = db
    .prepare("SELECT * FROM impact_metrics ORDER BY display_order ASC")
    .all();
  const siteContent = db
    .prepare("SELECT * FROM site_content ORDER BY content_key ASC")
    .all();
  const emailLogs = db
    .prepare("SELECT * FROM email_logs ORDER BY created_at DESC LIMIT 100")
    .all();

  return NextResponse.json({
    admin: session.email,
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
