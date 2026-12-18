import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";

const newsletterSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address").max(160),
  consentAccepted: z.boolean().optional().default(true),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = newsletterSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Valid email required." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const db = getDb();

    const existing = db
      .prepare("SELECT id, status FROM newsletter_subscribers WHERE email = ?")
      .get(email) as { id: number; status: string } | undefined;

    if (existing) {
      if (existing.status === "unsubscribed") {
        db.prepare(
          "UPDATE newsletter_subscribers SET status = 'subscribed' WHERE id = ?"
        ).run(existing.id);
      }
      return NextResponse.json({
        alreadySubscribed: existing.status === "subscribed",
        message:
          existing.status === "subscribed"
            ? "You are already subscribed to HUMANHOOD updates."
            : "Welcome back — your subscription has been reactivated.",
      });
    }

    db.prepare(
      `INSERT INTO newsletter_subscribers (email, consent_accepted, status)
       VALUES (?, ?, 'subscribed')`
    ).run(email, parsed.data.consentAccepted ? 1 : 0);

    return NextResponse.json(
      {
        alreadySubscribed: false,
        message:
          "Thank you for joining the community. We will only send thoughtful updates.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Newsletter error:", error);
    return NextResponse.json(
      { error: "Unable to subscribe right now." },
      { status: 500 }
    );
  }
}
