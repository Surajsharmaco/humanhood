import { NextRequest, NextResponse } from "next/server";
import { getDb, type CampaignRecord } from "@/lib/db";

export async function GET(req: NextRequest) {
  const category = req.nextUrl.searchParams.get("category")?.trim();
  const db = getDb();

  let rows: CampaignRecord[];
  if (category && category !== "All") {
    rows = db
      .prepare(
        "SELECT * FROM campaigns WHERE status != 'draft' AND category = ? ORDER BY id ASC"
      )
      .all(category) as unknown as CampaignRecord[];
  } else {
    rows = db
      .prepare("SELECT * FROM campaigns WHERE status != 'draft' ORDER BY id ASC")
      .all() as unknown as CampaignRecord[];
  }

  return NextResponse.json({ campaigns: rows });
}
