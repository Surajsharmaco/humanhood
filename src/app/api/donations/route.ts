import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET(req: NextRequest) {
  const reference = req.nextUrl.searchParams.get("reference")?.trim();
  if (!reference) {
    return NextResponse.json(
      { error: "Donation reference is required." },
      { status: 400 }
    );
  }

  const db = getDb();
  const row = db
    .prepare(
      `SELECT reference, amount_inr, frequency, status, gateway_mode, campaign_slug, created_at
       FROM donations WHERE reference = ?`
    )
    .get(reference) as
    | {
        reference: string;
        amount_inr: number;
        frequency: string;
        status: string;
        gateway_mode: string;
        campaign_slug: string;
        created_at: string;
      }
    | undefined;

  if (!row) {
    return NextResponse.json(
      { error: "Donation reference not found." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    reference: row.reference,
    amountInr: row.amount_inr,
    frequency: row.frequency,
    status: row.status,
    gatewayMode: row.gateway_mode,
    campaignSlug: row.campaign_slug,
    createdAt: row.created_at,
  });
}
