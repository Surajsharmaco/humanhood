import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { getDb } from "@/lib/db";

const campaignUpdateSchema = z.object({
  title: z.string().trim().min(4).max(160).optional(),
  status: z.enum(["draft", "active", "completed"]).optional(),
  raisedAmountInr: z.number().int().nonnegative().nullable().optional(),
  isVerifiedRaised: z.boolean().optional(),
  isDemonstration: z.boolean().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return NextResponse.json({ error: "Invalid campaign ID" }, { status: 400 });
  }

  const body = await req.json();
  const parsed = campaignUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid campaign update" }, { status: 400 });
  }

  const db = getDb();
  const existing = db
    .prepare("SELECT * FROM campaigns WHERE id = ?")
    .get(numericId) as
    | {
        title: string;
        status: string;
        raised_amount_inr: number | null;
        is_verified_raised: number;
        is_demonstration: number;
      }
    | undefined;

  if (!existing) {
    return NextResponse.json({ error: "Campaign not found" }, { status: 404 });
  }

  db.prepare(
    `UPDATE campaigns
     SET title = ?, status = ?, raised_amount_inr = ?, is_verified_raised = ?, is_demonstration = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    parsed.data.title ?? existing.title,
    parsed.data.status ?? existing.status,
    parsed.data.raisedAmountInr !== undefined
      ? parsed.data.raisedAmountInr
      : existing.raised_amount_inr,
    parsed.data.isVerifiedRaised !== undefined
      ? parsed.data.isVerifiedRaised
        ? 1
        : 0
      : existing.is_verified_raised,
    parsed.data.isDemonstration !== undefined
      ? parsed.data.isDemonstration
        ? 1
        : 0
      : existing.is_demonstration,
    numericId
  );

  return NextResponse.json({ updated: true });
}
