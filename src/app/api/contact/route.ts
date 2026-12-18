import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { z } from "zod";
import { getDb } from "@/lib/db";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Your name is required").max(120),
  email: z.string().trim().email("Please enter a valid email address").max(160),
  mobile: z.string().trim().max(24).optional().default(""),
  subject: z.string().trim().min(3, "Subject is required").max(160),
  message: z
    .string()
    .trim()
    .min(10, "Please include a brief message (at least 10 characters)")
    .max(2500),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = contactSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid contact form input",
        },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const reference = `MSG-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const db = getDb();

    db.prepare(
      `INSERT INTO contact_submissions (reference, name, email, mobile, subject, message)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(reference, d.name, d.email, d.mobile, d.subject, d.message);

    return NextResponse.json(
      {
        reference,
        message:
          "Your message has been recorded safely. Thank you for reaching out to HUMANHOOD.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Contact submission error:", error);
    return NextResponse.json(
      { error: "Unable to send your message right now." },
      { status: 500 }
    );
  }
}
