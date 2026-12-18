import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { z } from "zod";
import { getDb } from "@/lib/db";

const volunteerSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(120),
  email: z.string().trim().email("Valid email address is required").max(160),
  mobile: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s()]{8,18}$/, "Please enter a valid mobile number"),
  city: z.string().trim().min(2, "City is required").max(80),
  age: z.coerce
    .number()
    .int()
    .min(16, "Minimum volunteer age is 16")
    .max(95, "Please enter a valid age"),
  occupation: z.string().trim().min(2, "Occupation is required").max(100),
  interests: z
    .array(z.string().trim().min(2).max(80))
    .min(1, "Please select at least one area of interest"),
  skills: z.string().trim().max(400).optional().default(""),
  availability: z.string().trim().min(2, "Please select your availability").max(120),
  motivation: z
    .string()
    .trim()
    .min(15, "Please share a few words about why you would like to volunteer")
    .max(1500),
  consentAccepted: z.literal(true, {
    errorMap: () => ({
      message: "Please accept the privacy terms so we can review your application.",
    }),
  }),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = volunteerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid volunteer form data",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const applicationRef = `VOL-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${crypto
      .randomBytes(3)
      .toString("hex")
      .toUpperCase()}`;

    const db = getDb();
    db.prepare(
      `INSERT INTO volunteers (
        application_ref, full_name, email, mobile, city, age, occupation,
        interests_json, skills, availability, motivation, consent_accepted, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 'submitted')`
    ).run(
      applicationRef,
      d.fullName,
      d.email,
      d.mobile,
      d.city,
      d.age,
      d.occupation,
      JSON.stringify(d.interests),
      d.skills,
      d.availability,
      d.motivation
    );

    return NextResponse.json(
      {
        applicationRef,
        status: "submitted",
        message:
          "Thank you for submitting your volunteer application. Our team will review your details and get in touch when suitable local opportunities align.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Volunteer submission error:", error);
    return NextResponse.json(
      { error: "Unable to submit volunteer application right now." },
      { status: 500 }
    );
  }
}
