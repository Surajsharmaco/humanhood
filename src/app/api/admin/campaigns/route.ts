import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { getDb } from "@/lib/db";

const campaignCreateSchema = z.object({
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens")
    .min(3)
    .max(100),
  title: z.string().trim().min(4).max(160),
  category: z.enum([
    "Animal Welfare",
    "Medical Care",
    "Food Support",
    "Community Initiatives",
  ]),
  summary: z.string().trim().min(10).max(500),
  story: z.string().trim().min(20).max(6000),
  imagePath: z.string().trim().min(1).default("/images/real-feeding-strays.jpg"),
  targetAmountInr: z.number().int().positive().nullable().optional(),
  raisedAmountInr: z.number().int().nonnegative().nullable().optional(),
  isVerifiedRaised: z.boolean().optional().default(false),
  isDemonstration: z.boolean().optional().default(false),
  status: z.enum(["draft", "active", "completed"]).optional().default("active"),
  transparencyNote: z.string().trim().min(10).max(1000),
});

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = campaignCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid campaign payload" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const db = getDb();

  try {
    db.prepare(
      `INSERT INTO campaigns (
        slug, title, category, summary, story, image_path, gallery_json,
        target_amount_inr, raised_amount_inr, is_verified_raised, is_demonstration,
        status, updates_json, transparency_note
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '[]', ?)`
    ).run(
      d.slug,
      d.title,
      d.category,
      d.summary,
      d.story,
      d.imagePath,
      JSON.stringify([d.imagePath]),
      d.targetAmountInr ?? null,
      d.raisedAmountInr ?? null,
      d.isVerifiedRaised ? 1 : 0,
      d.isDemonstration ? 1 : 0,
      d.status,
      d.transparencyNote
    );

    return NextResponse.json({ created: true, slug: d.slug }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error && err.message.includes("UNIQUE")
            ? "A campaign with this slug already exists."
            : "Could not create campaign.",
      },
      { status: 409 }
    );
  }
}
