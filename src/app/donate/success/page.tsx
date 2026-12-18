import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Heart, Info } from "lucide-react";
import { getDb } from "@/lib/db";
import { formatInr } from "@/lib/utils";
import { Doodle } from "@/components/doodles/DoodleIllustrations";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Thank You for Choosing Kindness",
  description: "Donation acknowledgement and verification status from HUMANHOOD.",
  robots: { index: false, follow: false },
};

export default async function DonateSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const { ref } = await searchParams;
  const reference = ref?.trim() || "";

  let donation:
    | {
        reference: string;
        amount_inr: number;
        frequency: string;
        status: string;
        gateway_mode: string;
        payment_method: string;
        utr_number: string | null;
        created_at: string;
      }
    | undefined;

  if (reference) {
    const db = getDb();
    donation = db
      .prepare(
        `SELECT reference, amount_inr, frequency, status, gateway_mode, payment_method, utr_number, created_at
         FROM donations WHERE reference = ?`
      )
      .get(reference) as typeof donation;
  }

  return (
    <section className="bg-[#F8F5FA] pb-24 pt-28 sm:pt-36">
      <div className="mx-auto max-w-2xl px-4 sm:px-6">
        <div className="relative rounded-3xl border border-[#E9E1EF] bg-white p-8 text-center shadow-[0_24px_60px_rgba(16,13,20,0.06)] sm:p-12">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F0E3FF] text-[#7500B8]">
            {donation?.status === "verified" ? (
              <CheckCircle2 className="h-8 w-8" />
            ) : (
              <Heart className="h-8 w-8 fill-current" />
            )}
          </div>

          <div className="mt-4 flex justify-center gap-3">
            <Doodle kind="paw" tone="purple" className="h-7 w-7 -rotate-6" />
            <Doodle kind="heart" tone="lavender" className="h-7 w-7 rotate-6" />
          </div>

          <h1 className="mt-4 font-[family-name:var(--font-heading)] text-3xl font-extrabold text-[#100D14] sm:text-4xl">
            {donation?.status === "pending"
              ? "UTR Received — Under Verification."
              : donation?.status === "failed"
                ? "Payment Not Confirmed."
                : "Thank You for Choosing Kindness."}
          </h1>

          {donation ? (
            <>
              <p className="mt-3 text-[16px] leading-relaxed text-[#746B7B]">
                {donation.status === "pending"
                  ? "Your UPI transaction reference (UTR) has been submitted. Our coordinator will match it against the HUMANHOOD bank/UPI statement and send your confirmation email."
                  : donation.status === "failed"
                    ? "This donation record could not be confirmed or was rejected during verification."
                    : "Your contribution record has been verified and logged safely. An acknowledgement email has been queued for your records."}
              </p>

              <div className="mt-8 rounded-2xl border border-[#E9E1EF] bg-[#F8F5FA] p-6 text-left">
                <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-wider text-[#746B7B]">
                      Donation Reference
                    </dt>
                    <dd className="mt-1 font-[family-name:var(--font-heading)] text-lg font-extrabold text-[#7500B8]">
                      {donation.reference}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-wider text-[#746B7B]">
                      Amount
                    </dt>
                    <dd className="mt-1 font-[family-name:var(--font-heading)] text-lg font-extrabold text-[#100D14]">
                      {formatInr(donation.amount_inr)} (
                      {donation.frequency === "monthly" ? "Monthly" : "One-Time"})
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-wider text-[#746B7B]">
                      Payment Status
                    </dt>
                    <dd className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-[#F0E3FF] px-3 py-0.5 text-xs font-bold uppercase text-[#7500B8]">
                      {donation.status}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-wider text-[#746B7B]">
                      Payment Method
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-[#100D14]">
                      {donation.payment_method === "upi"
                        ? "DIRECT UPI (PAYFLOW)"
                        : `RAZORPAY (${donation.gateway_mode.toUpperCase()})`}
                    </dd>
                  </div>
                  {donation.utr_number && (
                    <div className="sm:col-span-2">
                      <dt className="text-xs font-bold uppercase tracking-wider text-[#746B7B]">
                        Submitted UTR Reference
                      </dt>
                      <dd className="mt-1 font-mono text-sm font-bold text-[#100D14]">
                        {donation.utr_number}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>

              {donation.gateway_mode !== "live" && (
                <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#E9E1EF] bg-[#F0E3FF]/45 p-4 text-left text-xs text-[#746B7B]">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#7500B8]" />
                  <span>
                    This confirmation reflects a{" "}
                    <strong>{donation.gateway_mode}</strong> mode transaction for
                    verification testing. No real funds were captured and no
                    tax-exemption receipt is issued.
                  </span>
                </div>
              )}
            </>
          ) : (
            <p className="mt-4 text-[16px] leading-relaxed text-[#746B7B]">
              We could not locate a verified donation reference in this URL. If
              you completed a payment recently, please check your email
              acknowledgement or reach out via our Contact page.
            </p>
          )}

          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#A100E8] px-7 text-sm font-bold text-white hover:bg-[#7500B8]"
            >
              <span>Return to Homepage</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/campaigns"
              className="inline-flex h-12 items-center justify-center rounded-full border border-[#E9E1EF] bg-white px-7 text-sm font-bold text-[#100D14] hover:border-[#A100E8]"
            >
              Explore Campaigns
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
