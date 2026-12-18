import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { getDb } from "@/lib/db";

const updateVolunteerSchema = z.object({
  status: z.enum(["submitted", "under_review", "contacted", "archived"]),
  adminNotes: z.string().trim().max(1000).optional().default(""),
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
    return NextResponse.json({ error: "Invalid volunteer ID" }, { status: 400 });
  }

  const body = await req.json();
  const parsed = updateVolunteerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status payload" }, { status: 400 });
  }

  const db = getDb();
  const result = db
    .prepare(
      `UPDATE volunteers SET status = ?, admin_notes = ?, updated_at = datetime('now') WHERE id = ?`
    )
    .run(parsed.data.status, parsed.data.adminNotes, numericId);

  if (result.changes === 0) {
    return NextResponse.json({ error: "Volunteer record not found" }, { status: 404 });
  }

  return NextResponse.json({ updated: true });
}
