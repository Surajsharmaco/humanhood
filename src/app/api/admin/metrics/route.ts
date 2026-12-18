import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { getDb } from "@/lib/db";

const metricSchema = z.object({
  metricKey: z.string().trim().min(2),
  valueText: z.string().trim().max(60),
  isVerified: z.boolean(),
  sourceNote: z.string().trim().max(240),
});

export async function PATCH(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = metricSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid metric payload" }, { status: 400 });
  }

  const db = getDb();
  const result = db
    .prepare(
      `UPDATE impact_metrics
       SET value_text = ?, is_verified = ?, source_note = ?, updated_at = datetime('now')
       WHERE metric_key = ?`
    )
    .run(
      parsed.data.valueText,
      parsed.data.isVerified ? 1 : 0,
      parsed.data.sourceNote,
      parsed.data.metricKey
    );

  if (result.changes === 0) {
    return NextResponse.json({ error: "Metric not found" }, { status: 404 });
  }

  return NextResponse.json({ updated: true });
}
