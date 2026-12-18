import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Heart, ShieldCheck } from "lucide-react";
import { getDb, type CampaignRecord } from "@/lib/db";
import { formatInr } from "@/lib/utils";
import { Doodle } from "@/components/doodles/DoodleIllustrations";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const db = getDb();
  const campaign = db
    .prepare("SELECT title, summary FROM campaigns WHERE slug = ?")
    .get(slug) as { title: string; summary: string } | undefined;

  if (!campaign) {
    return { title: "Campaign Not Found" };
  }

  return {
    title: campaign.title,
    description: campaign.summary,
    alternates: { canonical: `/campaigns/${slug}` },
  };
}

export default async function CampaignDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const db = getDb();
  const campaign = db
    .prepare("SELECT * FROM campaigns WHERE slug = ?")
    .get(slug) as unknown as CampaignRecord | undefined;

  if (!campaign || campaign.status === "draft") {
    notFound();
  }

  const gallery = safeParseJsonArray<string>(campaign.gallery_json, [
    campaign.image_path,
  ]);
  const updates = safeParseJsonArray<{
    date: string;
    title: string;
    body: string;
  }>(campaign.updates_json, []);

  const hasVerifiedRaised =
    Boolean(campaign.is_verified_raised) &&
    campaign.raised_amount_inr !== null &&
    campaign.target_amount_inr !== null &&
    campaign.target_amount_inr > 0;

  const progressPct = hasVerifiedRaised
    ? Math.min(
        100,
        Math.round(
          ((campaign.raised_amount_inr || 0) /
            (campaign.target_amount_inr || 1)) *
            100
        )
      )
    : 0;

  return (
    <article className="bg-white pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/campaigns"
          className="inline-flex items-center gap-2 rounded-full border border-[#E9E1EF] bg-[#F8F5FA] px-4 py-2 text-xs font-bold text-[#100D14] hover:border-[#A100E8]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to All Campaigns</span>
        </Link>

        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left: Story & Gallery */}
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-full bg-[#100D14] px-3.5 py-1 text-xs font-bold text-white">
                {campaign.category}
              </span>
              {Boolean(campaign.is_demonstration) && (
                <span className="rounded-full bg-[#F0E3FF] px-3.5 py-1 text-xs font-bold text-[#7500B8]">
                  Demonstration Campaign Layout
                </span>
              )}
            </div>

            <h1 className="mt-4 font-[family-name:var(--font-heading)] text-3xl font-extrabold leading-[1.1] text-[#100D14] sm:text-5xl">
              {campaign.title}
            </h1>

            <p className="mt-4 text-[18px] leading-relaxed text-[#746B7B]">
              {campaign.summary}
            </p>

            {/* Primary Photo */}
            <div className="relative mt-8 aspect-[16/10] overflow-hidden rounded-3xl border border-[#E9E1EF] bg-[#F0E3FF]">
              <Image
                src={campaign.image_path}
                alt={campaign.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover"
              />
            </div>

            {/* Gallery Strip */}
            {gallery.length > 1 && (
              <div className="mt-4 grid grid-cols-3 gap-3">
                {gallery.map((img, i) => (
                  <div
                    key={`${img}-${i}`}
                    className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#E9E1EF]"
                  >
                    <Image
                      src={img}
                      alt={`${campaign.title} gallery photo ${i + 1}`}
                      fill
                      sizes="(max-width: 1024px) 33vw, 20vw"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Campaign Story */}
            <section className="mt-10">
              <h2 className="font-[family-name:var(--font-heading)] text-2xl font-extrabold text-[#100D14]">
                Campaign Story
              </h2>
              <div className="mt-4 space-y-4 text-[16.5px] leading-relaxed text-[#746B7B]">
                {campaign.story.split("\n\n").map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </section>

            {/* Updates Timeline */}
            <section className="mt-12 rounded-3xl border border-[#E9E1EF] bg-[#F8F5FA] p-7">
              <div className="flex items-center justify-between">
                <h2 className="font-[family-name:var(--font-heading)] text-2xl font-extrabold text-[#100D14]">
                  Field Updates
                </h2>
                <Doodle kind="paw" tone="purple" className="h-8 w-8" />
              </div>
              {updates.length === 0 ? (
                <p className="mt-3 text-sm text-[#746B7B]">
                  No field updates have been logged yet. Verified milestones and
                  care logs will appear here once active work begins.
                </p>
              ) : (
                <div className="mt-5 space-y-4">
                  {updates.map((upd, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border border-[#E9E1EF] bg-white p-5"
                    >
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#7500B8]">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>{upd.date}</span>
                      </div>
                      <h3 className="mt-1.5 font-[family-name:var(--font-heading)] text-lg font-bold text-[#100D14]">
                        {upd.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-[#746B7B]">
                        {upd.body}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Right: Donation Sidebar & Transparency */}
          <aside className="lg:col-span-5">
            <div className="sticky top-28 space-y-6">
              <div className="rounded-3xl border border-[#E9E1EF] bg-[#F8F5FA] p-7 shadow-[0_18px_45px_rgba(16,13,20,0.06)]">
                <span className="text-xs font-bold uppercase tracking-wider text-[#7500B8]">
                  Contribution Progress
                </span>

                {hasVerifiedRaised ? (
                  <div className="mt-4">
                    <div className="flex items-baseline justify-between">
                      <span className="font-[family-name:var(--font-heading)] text-3xl font-extrabold text-[#100D14]">
                        {formatInr(campaign.raised_amount_inr || 0)}
                      </span>
                      <span className="text-sm font-semibold text-[#746B7B]">
                        of {formatInr(campaign.target_amount_inr || 0)}
                      </span>
                    </div>
                    <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-[#E9E1EF]">
                      <div
                        className="h-full rounded-full bg-[#A100E8]"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                    <p className="mt-2 text-xs font-semibold text-[#7500B8]">
                      {progressPct}% of goal verified
                    </p>
                  </div>
                ) : (
                  <div className="mt-4">
                    <div className="font-[family-name:var(--font-heading)] text-2xl font-extrabold text-[#100D14]">
                      {campaign.target_amount_inr
                        ? `Illustrative Goal: ${formatInr(campaign.target_amount_inr)}`
                        : "Open Support Goal"}
                    </div>
                    <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#E9E1EF]" />
                    <p className="mt-2.5 text-xs leading-relaxed text-[#746B7B]">
                      Verified raised amounts are only published once real
                      transactions and bank reconciliations are confirmed.
                    </p>
                  </div>
                )}

                <Link
                  href={`/donate?campaign=${encodeURIComponent(campaign.slug)}`}
                  className="mt-6 inline-flex h-13 w-full items-center justify-center gap-2 rounded-full bg-[#A100E8] px-6 text-[15px] font-bold text-white shadow-md transition-colors hover:bg-[#7500B8]"
                >
                  <Heart className="h-4 w-4 fill-current" />
                  <span>Support This Initiative</span>
                </Link>

                <Link
                  href="/volunteer"
                  className="mt-3 inline-flex h-12 w-full items-center justify-center rounded-full border border-[#E9E1EF] bg-white px-6 text-[14px] font-bold text-[#100D14] transition-colors hover:border-[#A100E8]"
                >
                  Volunteer for This Cause
                </Link>
              </div>

              <div className="rounded-3xl border border-[#E9E1EF] bg-white p-7">
                <div className="flex items-center gap-2 text-sm font-bold text-[#100D14]">
                  <ShieldCheck className="h-5 w-5 text-[#A100E8]" />
                  <span>Transparency Information</span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#746B7B]">
                  {campaign.transparency_note}
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </article>
  );
}

function safeParseJsonArray<T>(raw: string, fallback: T[]): T[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
}
