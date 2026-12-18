import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, FileCheck, ShieldCheck } from "lucide-react";
import { ORGANISATION_CONFIG } from "@/config/organisation";
import { getPayflowUpiConfig } from "@/lib/payflow-upi";
import { DonationForm } from "@/components/forms/DonationForm";
import { Doodle } from "@/components/doodles/DoodleIllustrations";
import { AnimalDoodleBackdrop } from "@/components/doodles/AnimalDoodleBackdrop";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Donate",
  description:
    "Support HUMANHOOD's animal welfare and community compassion initiatives via 0% fee Direct UPI (PayFlow) or Razorpay.",
  alternates: { canonical: "/donate" },
};

export default async function DonatePage({
  searchParams,
}: {
  searchParams: Promise<{
    frequency?: string;
    campaign?: string;
    cause?: string;
    amount?: string;
  }>;
}) {
  const sp = await searchParams;
  const initialFrequency =
    sp.frequency === "monthly" ? "monthly" : "one-time";
  const parsedAmount = sp.amount ? Number(sp.amount) : undefined;
  const initialAmount =
    parsedAmount && Number.isInteger(parsedAmount) && parsedAmount >= 50
      ? parsedAmount
      : undefined;
  const upiConfig = getPayflowUpiConfig();

  return (
    <section className="relative overflow-hidden bg-[#F8F5FA] pb-20 pt-28 sm:pt-32">
      <AnimalDoodleBackdrop variant="inner" />
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          {/* Left Column: Hero Copy + Trust Commitments */}
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#F0E3FF] px-3.5 py-1 text-xs font-bold text-[#7500B8]">
                Contribute With Confidence
              </span>
              <Doodle kind="heart" tone="purple" className="h-8 w-8 -rotate-6" />
            </div>

            <h1 className="mt-4 font-[family-name:var(--font-heading)] text-4xl font-extrabold leading-[1.07] text-[#100D14] sm:text-5xl">
              Your Kindness Can Change a Life.
            </h1>
            <p className="mt-4 text-[18px] leading-relaxed text-[#746B7B]">
              Every contribution, big or small, helps us move towards a more
              compassionate world.
            </p>

            {/* How donations are used */}
            <div className="mt-8 space-y-4 rounded-3xl border border-[#E9E1EF] bg-white p-7">
              <div className="flex items-center gap-2 text-sm font-bold text-[#100D14]">
                <ShieldCheck className="h-5 w-5 text-[#A100E8]" />
                <span>How Contributions Are Used</span>
              </div>
              <ul className="space-y-3 text-sm leading-relaxed text-[#746B7B]">
                {[
                  "Nutritious meals and clean water stations for street dogs, cats, and birds",
                  "Emergency veterinary care, medicines, and safe recovery support",
                  "Essential dry rations and community dignity kits for vulnerable families",
                  "Public awareness materials and ethical volunteer coordination",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#A100E8]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Tax & Organisation Disclosure */}
            <div className="mt-5 space-y-3 rounded-3xl border border-[#E9E1EF] bg-[#F0E3FF]/50 p-7 text-sm">
              <div className="flex items-center gap-2 font-bold text-[#7500B8]">
                <FileCheck className="h-5 w-5" />
                <span>Organisation & Tax Disclosure</span>
              </div>
              <p className="leading-relaxed text-[#100D14]/85">
                {ORGANISATION_CONFIG.legal.eightyGStatus.notice}
              </p>
              <p className="text-xs text-[#746B7B]">
                <strong>Registration:</strong>{" "}
                {ORGANISATION_CONFIG.legal.entityTypePlaceholder}
              </p>
              <p className="text-xs text-[#746B7B]">
                <strong>Contact:</strong>{" "}
                {ORGANISATION_CONFIG.contact.email.isConfigured
                  ? ORGANISATION_CONFIG.contact.email.value
                  : ORGANISATION_CONFIG.contact.email.placeholderLabel}
              </p>
              <Link
                href="/donation-refund-policy"
                className="inline-block text-xs font-bold text-[#7500B8] underline"
              >
                Read our Donation & Refund Policy
              </Link>
            </div>
          </div>

          {/* Right Column: Interactive Donation Form */}
          <div className="lg:col-span-7">
            <DonationForm
              initialFrequency={initialFrequency}
              initialCampaignSlug={sp.campaign || ""}
              initialCauseLabel={sp.cause || ""}
              initialAmount={initialAmount}
              initialUpiConfigured={upiConfig.isConfigured || upiConfig.remoteApiEnabled}
              initialUpiMerchantName={upiConfig.merchantName}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
