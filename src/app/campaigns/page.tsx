import React from "react";
import type { Metadata } from "next";
import { CampaignsBrowser } from "@/components/campaigns/CampaignsBrowser";
import { DonationCtaSection } from "@/components/sections/DonationCtaSection";
import { getDb, type CampaignRecord } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Campaigns",
  description:
    "Browse HUMANHOOD campaigns across Animal Welfare, Medical Care, Food Support, and Community Initiatives.",
  alternates: { canonical: "/campaigns" },
};

export default function CampaignsPage() {
  const db = getDb();
  const campaigns = (
    db
      .prepare("SELECT * FROM campaigns WHERE status != 'draft' ORDER BY id ASC")
      .all() as unknown as CampaignRecord[]
  ).map((c) => ({ ...c }));

  return (
    <>
      <section className="bg-[#F8F5FA] pb-20 pt-28 sm:pt-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#F0E3FF] px-3.5 py-1 text-xs font-bold text-[#7500B8]">
              Campaign Directory
            </span>
            <h1 className="mt-4 font-[family-name:var(--font-heading)] text-4xl font-extrabold leading-[1.08] text-[#100D14] sm:text-5xl lg:text-[58px]">
              Kindness Is Better When We Act Together.
            </h1>
            <p className="mt-5 text-[18px] leading-relaxed text-[#746B7B]">
              Filter initiatives by focus area. Currently displayed entries use
              clearly labelled demonstration layouts until verified live
              campaigns are launched via the Admin Dashboard.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <CampaignsBrowser campaigns={campaigns} />
        </div>
      </section>

      <DonationCtaSection />
    </>
  );
}
