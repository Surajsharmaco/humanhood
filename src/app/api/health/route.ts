import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getRazorpayConfigStatus } from "@/lib/razorpay";

export async function GET() {
  try {
    const db = getDb();
    db.prepare("SELECT 1 as ok").get();
    const razorpay = getRazorpayConfigStatus();
    return NextResponse.json({
      status: "ok",
      database: "connected",
      paymentMode: razorpay.mode,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json(
      {
        status: "error",
        message: error instanceof Error ? error.message : "Health check failed",
      },
      { status: 500 }
    );
  }
}
