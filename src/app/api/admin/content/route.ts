import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { getDb } from "@/lib/db";

const contentSchema = z.object({
  contentKey: z.string().trim().min(2),
  title: z.string().trim().min(2).max(160),
  valueText: z.string().trim().min(2).max(4000),
});

export async function PATCH(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = contentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid content payload" }, { status: 400 });
  }

  const db = getDb();
  db.prepare(
    `INSERT INTO site_content (content_key, title, value_text, updated_at)
     VALUES (?, ?, ?, datetime('now'))
     ON CONFLICT(content_key) DO UPDATE SET
       title = excluded.title,
       value_text = excluded.value_text,
       updated_at = datetime('now')`
  ).run(parsed.data.contentKey, parsed.data.title, parsed.data.valueText);

  return NextResponse.json({ updated: true });
}
