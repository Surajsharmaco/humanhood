import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FileCheck2, FileText, ShieldCheck } from "lucide-react";
import { ImpactMetricsSection } from "@/components/sections/ImpactMetricsSection";
import { Doodle } from "@/components/doodles/DoodleIllustrations";
import { DonationCtaSection } from "@/components/sections/DonationCtaSection";
import { getDb, type CampaignRecord, type ImpactMetricRecord } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Our Impact",
  description:
    "HUMANHOOD's transparency commitment, verified impact metrics, initiative documentation standards, and financial accountability framework.",
  alternates: { canonical: "/impact" },
};

export default function ImpactPage() {
  const db = getDb();
  const metrics = db
    .prepare("SELECT * FROM impact_metrics ORDER BY display_order ASC")
    .all() as unknown as ImpactMetricRecord[];

  const campaigns = db
    .prepare("SELECT * FROM campaigns WHERE status != 'draft' ORDER BY id ASC")
    .all() as unknown as CampaignRecord[];

  const statement = db
    .prepare("SELECT value_text FROM site_content WHERE content_key = 'impact_transparency_statement'")
    .get() as { value_text: string } | undefined;

  return (
    <>
      <section className="bg-[#F8F5FA] pb-20 pt-28 sm:pt-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#F0E3FF] px-3.5 py-1 text-xs font-bold text-[#7500B8]">
              Transparency & Accountability
            </span>
            <h1 className="mt-4 font-[family-name:var(--font-heading)] text-4xl font-extrabold leading-[1.08] text-[#100D14] sm:text-5xl lg:text-[58px]">
              Your Support. Real Stories. Meaningful Impact.
            </h1>
            <p className="mt-5 text-[18px] leading-relaxed text-[#746B7B]">
              {statement?.value_text ||
                "Every contribution helps create a more compassionate world. Verified impact numbers, initiative documentation, and annual financial reports will only be published here once independently confirmed."}
            </p>
          </div>
        </div>
      </section>

      {/* Live DB-backed Metrics Section */}
      <ImpactMetricsSection metrics={metrics} dark />

      {/* Initiative Documentation & Timeline Framework */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="rounded-full bg-[#F0E3FF] px-3.5 py-1 text-xs font-bold text-[#7500B8]">
                Initiative Timeline
              </span>
              <h2 className="mt-4 font-[family-name:var(--font-heading)] text-3xl font-extrabold text-[#100D14] sm:text-4xl">
                How We Document Progress Without Exaggeration.
              </h2>
              <p className="mt-4 text-[16px] leading-relaxed text-[#746B7B]">
                Trust is built when an organisation refuses to invent numbers.
                As initiatives are executed and verified, every phase appears in
                this chronological documentation ledger.
              </p>
              <div className="mt-6 relative aspect-[4/3] overflow-hidden rounded-3xl border border-[#E9E1EF]">
                <Image
                  src="/images/real-children.jpg"
                  alt="Smiling rural Indian school children waving on their way to school"
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              <ol className="relative space-y-6 border-l-2 border-[#E9E1EF] pl-7">
                {[
                  {
                    phase: "Stage 01 · Need Assessment & Baseline",
                    title: "Mapping Neighbourhood & Animal Care Needs",
                    body: "Logging verified local feeding points, veterinary clinic access, and community relief priorities before launching any drive.",
                  },
                  {
                    phase: "Stage 02 · Field Execution & Photo Documentation",
                    title: "Careful, Dignified Delivery",
                    body: "Capturing authentic, respectful photo documentation and attendance logs without exploiting animals or families for clicks.",
                  },
                  {
                    phase: "Stage 03 · Financial Reconciliation",
                    title: "Receipts & Campaign Outcomes",
                    body: "Reconciling donations received against supplier bills, veterinary invoices, and community kit receipts.",
                  },
                  {
                    phase: "Stage 04 · Public Publication",
                    title: "Verified Impact Metrics & Annual Reports",
                    body: "Updating verified metric counters and publishing downloadable audited reports once finalised.",
                  },
                ].map((item) => (
                  <li key={item.phase} className="relative">
                    <span className="absolute -left-[37px] top-1.5 flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#A100E8] bg-white" />
                    <div className="rounded-2xl border border-[#E9E1EF] bg-[#F8F5FA] p-6">
                      <span className="text-xs font-bold uppercase tracking-wide text-[#7500B8]">
                        {item.phase}
                      </span>
                      <h3 className="mt-1.5 font-[family-name:var(--font-heading)] text-xl font-bold text-[#100D14]">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-[15px] leading-relaxed text-[#746B7B]">
                        {item.body}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* Campaign Outcomes & Reports Readiness */}
      <section className="border-t border-[#E9E1EF] bg-[#F8F5FA] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {/* Annual Reports */}
            <div className="rounded-3xl border border-[#E9E1EF] bg-white p-8">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#F0E3FF] px-3.5 py-1 text-xs font-bold text-[#7500B8]">
                  <FileText className="h-3.5 w-3.5" />
                  <span>Annual Reports</span>
                </span>
                <Doodle kind="star" tone="purple" className="h-8 w-8" />
              </div>
              <h2 className="mt-5 font-[family-name:var(--font-heading)] text-2xl font-extrabold text-[#100D14]">
                Downloadable Annual Reports
              </h2>
              <p className="mt-3 text-[15.5px] leading-relaxed text-[#746B7B]">
                No annual report is currently published—we do not generate
                placeholder PDFs with fabricated financial figures. Once our
                first verified annual review is completed, downloadable PDFs will
                appear directly here.
              </p>
              <div className="mt-6 rounded-2xl border border-dashed border-[#E9E1EF] bg-[#F8F5FA] p-5 text-sm text-[#746B7B]">
                Status: <strong className="text-[#100D14]">Awaiting first verified annual cycle</strong>
              </div>
            </div>

            {/* Financial Transparency */}
            <div className="rounded-3xl border border-[#E9E1EF] bg-white p-8">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#F0E3FF] px-3.5 py-1 text-xs font-bold text-[#7500B8]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Financial Transparency</span>
                </span>
                <Doodle kind="heart" tone="purple" className="h-8 w-8" />
              </div>
              <h2 className="mt-5 font-[family-name:var(--font-heading)] text-2xl font-extrabold text-[#100D14]">
                How Funds & Records Are Governed
              </h2>
              <p className="mt-3 text-[15.5px] leading-relaxed text-[#746B7B]">
                Every online contribution generates a unique reference ID and is
                verified server-side. Campaign totals and financial breakdowns
                remain marked as unverified until reconciled against real bank
                statements and receipts.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/donation-refund-policy"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E9E1EF] bg-[#F8F5FA] px-4 py-2 text-xs font-bold text-[#100D14] hover:border-[#A100E8]"
                >
                  <FileCheck2 className="h-3.5 w-3.5 text-[#7500B8]" />
                  <span>Donation & Refund Policy</span>
                </Link>
                <Link
                  href="/campaigns"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#F0E3FF] px-4 py-2 text-xs font-bold text-[#7500B8]"
                >
                  <span>{campaigns.length} Demonstration Campaign Layouts</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <DonationCtaSection />
    </>
  );
}
