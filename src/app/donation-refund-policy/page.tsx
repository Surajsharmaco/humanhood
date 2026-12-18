import React from "react";
import type { Metadata } from "next";
import { ORGANISATION_CONFIG } from "@/config/organisation";

export const metadata: Metadata = {
  title: "Donation and Refund Policy",
  description: "Transparent donation processing, tax disclosure, and refund/cancellation policy for HUMANHOOD.",
  alternates: { canonical: "/donation-refund-policy" },
};

export default function DonationRefundPolicyPage() {
  return (
    <article className="bg-white pb-20 pt-28 sm:pb-24 sm:pt-32">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <span className="rounded-full bg-[#F0E3FF] px-3.5 py-1 text-xs font-bold text-[#7500B8]">
          Donor Protection
        </span>
        <h1 className="mt-4 font-[family-name:var(--font-heading)] text-4xl font-extrabold text-[#100D14]">
          Donation and Refund Policy
        </h1>
        <p className="mt-3 text-sm text-[#746B7B]">
          Gateway status: {ORGANISATION_CONFIG.donationSettings.testModeNotice}
        </p>

        <div className="mt-10 space-y-8 text-[15.5px] leading-relaxed text-[#746B7B]">
          <section>
            <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold text-[#100D14]">
              1. Voluntary Contributions
            </h2>
            <p className="mt-2">
              All contributions made to HUMANHOOD are voluntary and dedicated
              toward animal welfare, feeding drives, veterinary assistance, and
              community support initiatives.
            </p>
          </section>

          <section>
            <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold text-[#100D14]">
              2. Erroneous or Duplicate Transactions
            </h2>
            <p className="mt-2">
              While nonprofit contributions are generally non-refundable once
              allocated to field care, HUMANHOOD will promptly review any
              accidental duplicate debit or technical error reported within 7
              calendar days of the transaction, along with your donation
              reference number and payment receipt.
            </p>
          </section>

          <section>
            <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold text-[#100D14]">
              3. Recurring Monthly Support Cancellations
            </h2>
            <p className="mt-2">
              Supporters who choose monthly contributions may pause or cancel
              future recurring mandates at any time prior to the next billing
              cycle by writing to our official contact address.
            </p>
          </section>

          <section>
            <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold text-[#100D14]">
              4. Tax Exemption Disclosure (80G)
            </h2>
            <p className="mt-2">
              {ORGANISATION_CONFIG.legal.eightyGStatus.notice}
            </p>
          </section>
        </div>
      </div>
    </article>
  );
}
