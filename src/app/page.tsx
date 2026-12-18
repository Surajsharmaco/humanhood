import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles, Users } from "lucide-react";
import { ORGANISATION_CONFIG } from "@/config/organisation";
import {
  Doodle,
  type DoodleKind,
} from "@/components/doodles/DoodleIllustrations";
import { AnimalDoodleBackdrop } from "@/components/doodles/AnimalDoodleBackdrop";
import { Reveal } from "@/components/ui/Reveal";
import { OpeningQuestionOverlay } from "@/components/sections/OpeningQuestionOverlay";
import { HeroShowcase } from "@/components/sections/HeroShowcase";
import { KindnessMarquee } from "@/components/sections/KindnessMarquee";
import { VoicesFromTheStreet } from "@/components/sections/VoicesFromTheStreet";
import { AnimalWelfareSpotlight } from "@/components/sections/AnimalWelfareSpotlight";
import { CausesInteractiveGrid } from "@/components/sections/CausesInteractiveGrid";
import { ImpactMetricsSection } from "@/components/sections/ImpactMetricsSection";
import { CampaignCard } from "@/components/campaigns/CampaignCard";
import { DonationCtaSection } from "@/components/sections/DonationCtaSection";
import { NewsletterSection } from "@/components/sections/NewsletterSection";
import { getDb, type CampaignRecord, type ImpactMetricRecord } from "@/lib/db";

export const dynamic = "force-dynamic";

const MISSION_PILLARS: Array<{
  title: string;
  description: string;
  doodle: DoodleKind;
}> = [
  {
    title: "Care for Animals",
    description:
      "Nourishing meals, clean water, and emergency medical relief for street dogs, injured cows, cats, and birds.",
    doodle: "dog",
  },
  {
    title: "Lift Communities",
    description:
      "Standing beside underprivileged children and unhoused elders with warm meals, notebooks, and winter protection.",
    doodle: "hands",
  },
  {
    title: "Awaken Humanity",
    description:
      "Reminding every citizen that our strength means nothing unless we use it to protect the vulnerable.",
    doodle: "flower",
  },
];

export default function HomePage() {
  const db = getDb();
  const metrics = db
    .prepare("SELECT * FROM impact_metrics ORDER BY display_order ASC")
    .all() as unknown as ImpactMetricRecord[];

  const campaigns = db
    .prepare("SELECT * FROM campaigns WHERE status = 'active' ORDER BY id ASC LIMIT 3")
    .all() as unknown as CampaignRecord[];

  return (
    <>
      {/* FROSTED-GLASS OPENING QUESTION OVERLAY OVER BLURRED WEBSITE */}
      <OpeningQuestionOverlay />

      {/* SECTION 2: HERO VIDEO / DOCUMENTARY CINEMA REEL */}
      <HeroShowcase />

      {/* KINETIC BRAND MARQUEE RIBBON */}
      <KindnessMarquee />

      {/* PAIN-POINT VOICES & HUMAN MOTIVATION CALLOUTS */}
      <VoicesFromTheStreet />

      {/* SECTION 3: MISSION INTRODUCTION WITH LOW-OPACITY ANIMAL DOODLE BACKDROP */}
      <section
        id="mission-section"
        className="relative scroll-mt-20 overflow-hidden border-t border-[#E9E1EF] bg-[#F8F5FA] py-20 sm:py-24"
      >
        <AnimalDoodleBackdrop variant="mission" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#7500B8]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Our Philosophy</span>
              </span>
              <h2 className="mt-3 font-[family-name:var(--font-heading)] text-[28px] font-extrabold leading-[1.12] text-[#100D14] sm:text-[40px] lg:text-[46px]">
                Compassion Should Have No Boundaries.
              </h2>
              <p className="mt-4 text-justify text-[15.5px] leading-[1.7] text-[#5B5263] sm:text-center sm:text-[17px]">
                {ORGANISATION_CONFIG.secondaryStatement} When we share food,
                tend a wound, or protect a freezing puppy, we prove what
                humanity was truly meant to be.
              </p>
            </div>
          </Reveal>

          <div className="relative mt-16 grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-12">
            <div
              className="pointer-events-none absolute left-[16%] right-[16%] top-9 hidden h-[1px] bg-[#E9E1EF] md:block"
              aria-hidden="true"
            />
            {MISSION_PILLARS.map((pillar, idx) => (
              <Reveal key={pillar.title} variant="scale-in" delayMs={idx * 90}>
                <div className="group relative text-center">
                  <div className="mx-auto inline-flex h-18 w-18 items-center justify-center rounded-full border border-[#E9E1EF] bg-white shadow-xs transition-all duration-300 group-hover:scale-110 group-hover:border-[#A100E8]">
                    <Doodle
                      kind={pillar.doodle}
                      tone="purple"
                      className="h-10 w-10 transition-transform duration-300 group-hover:rotate-6"
                    />
                  </div>
                  <h3 className="mt-5 font-[family-name:var(--font-heading)] text-[20px] font-extrabold text-[#100D14] sm:text-[22px]">
                    {pillar.title}
                  </h3>
                  <p className="mx-auto mt-2.5 max-w-xs text-justify text-[15px] leading-[1.7] text-[#5B5263] sm:text-center">
                    {pillar.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: ANIMAL WELFARE SHOWCASE + PEEKING DESI COW CUTOUT ON PARTITION */}
      <AnimalWelfareSpotlight />

      {/* SECTION 5: WHO WE HELP — WITH LOW-OPACITY ANIMAL DOODLE BACKDROP */}
      <section className="relative overflow-hidden bg-white py-20 sm:py-24">
        <AnimalDoodleBackdrop variant="causes" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#7500B8]">
                  Animals &amp; Communities Together
                </p>
                <h2 className="mt-3 font-[family-name:var(--font-heading)] text-[28px] font-extrabold leading-[1.12] text-[#100D14] sm:text-[40px] lg:text-[46px]">
                  Different Causes. One Shared Humanity.
                </h2>
                <p className="mt-4 text-justify text-[15.5px] leading-[1.7] text-[#5B5263] sm:text-[17px]">
                  From street dogs and injured cows to underprivileged children
                  and unhoused elders—every life we reach depends on humans
                  choosing kindness over indifference.
                </p>
              </div>
              <Link
                href="/causes"
                className="inline-flex items-center gap-2 self-start rounded-full border border-[#D9CEE2] bg-[#F8F5FA] px-6 py-3 text-[15px] font-bold text-[#100D14] transition-all hover:-translate-y-0.5 hover:border-[#A100E8] hover:text-[#7500B8]"
              >
                <span>Explore All Causes</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>

          <CausesInteractiveGrid />
        </div>
      </section>

      {/* SECTION 6: IMPACT & TRANSPARENCY */}
      <ImpactMetricsSection metrics={metrics} dark />

      {/* SECTION 7: CAMPAIGN SHOWCASE WITH LOW-OPACITY DOODLES */}
      <section className="relative overflow-hidden bg-white py-20 sm:py-24">
        <AnimalDoodleBackdrop variant="campaigns" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#7500B8]">
                  Campaign Layouts
                </p>
                <h2 className="mt-3 font-[family-name:var(--font-heading)] text-[28px] font-extrabold leading-[1.12] text-[#100D14] sm:text-[40px] lg:text-[46px]">
                  Kindness Is Better When We Act Together.
                </h2>
                <p className="mt-4 text-justify text-[15.5px] leading-[1.7] text-[#5B5263] sm:text-[17px]">
                  Sample campaign layouts below show how focused relief drives
                  are structured transparently until live campaigns launch.
                </p>
              </div>
              <Link
                href="/campaigns"
                className="inline-flex items-center gap-2 self-start rounded-full border border-[#E9E1EF] bg-[#F8F5FA] px-6 py-3 text-[15px] font-bold text-[#100D14] transition-colors hover:border-[#A100E8] hover:text-[#7500B8]"
              >
                <span>Browse Campaigns</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {campaigns.map((campaign, idx) => (
              <Reveal key={campaign.slug} delayMs={idx * 90}>
                <CampaignCard campaign={campaign} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 8: VOLUNTEER CTA (Framed Deep-Purple Editorial Bento) */}
      <section className="bg-[#F8F5FA] px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[32px] bg-gradient-to-br from-[#7500B8] via-[#8900D1] to-[#520085] p-7 text-white shadow-[0_28px_70px_rgba(117,0,184,0.24)] sm:rounded-[40px] sm:p-12 lg:p-16">
          {/* Subtle low-opacity white editorial doodles */}
          <div className="pointer-events-none absolute -left-6 -top-6 opacity-15">
            <Doodle kind="hands" tone="white" className="h-28 w-28 -rotate-12" />
          </div>
          <div className="pointer-events-none absolute -bottom-8 right-10 opacity-15">
            <Doodle kind="paw" tone="white" className="h-28 w-28 rotate-12" />
          </div>

          <div className="relative z-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left: Storytelling, Concrete Roles & CTA */}
            <div className="lg:col-span-6">
              <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.2em] text-[#F0E3FF]">
                <Users className="h-3.5 w-3.5" />
                <span>Volunteer With Us</span>
              </p>

              <h2 className="mt-4 font-[family-name:var(--font-heading)] text-[30px] font-extrabold leading-[1.08] tracking-[-0.025em] sm:text-[42px] lg:text-[48px]">
                Your Time Can Save a Life Tonight.
              </h2>

              <p className="mt-4 text-justify text-[15.5px] leading-[1.7] text-white/90 sm:text-[17px]">
                You don&apos;t need to fix the whole world alone. Spare two
                hours on a weekend—feed a hungry street dog, assist an injured
                cow, deliver warm meals, or brighten a child&apos;s afternoon.
              </p>

              {/* Compact Frosted Role Highlights */}
              <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {[
                  { title: "Street Feeding", detail: "Dogs, cows & cats" },
                  { title: "Rescue & Vet Aid", detail: "Local coordination" },
                  { title: "Human Outreach", detail: "Meals, kids & elders" },
                ].map((role) => (
                  <div
                    key={role.title}
                    className="rounded-2xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur-md"
                  >
                    <p className="font-[family-name:var(--font-heading)] text-[14px] font-bold text-white">
                      {role.title}
                    </p>
                    <p className="mt-0.5 text-[12px] text-[#F0E3FF]/85">
                      {role.detail}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-4">
                <Link
                  href="/volunteer"
                  className="inline-flex h-13 items-center justify-center gap-2 rounded-full bg-white px-8 text-[15.5px] font-bold text-[#7500B8] shadow-lg transition-all hover:-translate-y-0.5 hover:bg-[#F0E3FF]"
                >
                  <span>Become a Volunteer</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/volunteer#register"
                  className="inline-flex h-13 items-center justify-center rounded-full border border-white/35 bg-white/10 px-6 text-[14.5px] font-bold text-white backdrop-blur-md transition-colors hover:bg-white/20"
                >
                  Apply in 2 Minutes
                </Link>
              </div>
            </div>

            {/* Right: Asymmetrical 3-Photo Editorial Collage */}
            <div className="grid grid-cols-12 gap-3.5 sm:gap-4 lg:col-span-6">
              <div className="col-span-7 flex flex-col gap-3.5 sm:gap-4">
                <div className="group relative aspect-[4/3.3] overflow-hidden rounded-3xl border border-white/25 shadow-xl">
                  <Image
                    src="/images/real-feeding-strays.jpg"
                    alt="Caregiver feeding street animals in India"
                    fill
                    sizes="(max-width: 1024px) 60vw, 28vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="group relative aspect-[16/9.5] overflow-hidden rounded-3xl border border-white/25 shadow-xl">
                  <Image
                    src="/images/real-children.jpg"
                    alt="Smiling rural Indian school children waving"
                    fill
                    sizes="(max-width: 1024px) 60vw, 28vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
              </div>

              <div className="col-span-5 flex flex-col justify-between gap-3.5 sm:gap-4">
                <div className="group relative flex-1 min-h-[210px] overflow-hidden rounded-3xl border border-white/25 shadow-xl">
                  <Image
                    src="/images/real-elder-india.jpg"
                    alt="Elderly rural Indian man holding a walking stick"
                    fill
                    sizes="(max-width: 1024px) 40vw, 20vw"
                    className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
                  />
                </div>

                <div className="rounded-2xl border border-white/25 bg-[#100D14]/45 p-4 backdrop-blur-md">
                  <div className="flex items-center gap-2">
                    <Doodle kind="heart" tone="white" className="h-5 w-5 shrink-0" />
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#F0E3FF]">
                      9 Ways to Help
                    </span>
                  </div>
                  <p className="mt-1.5 text-[12.5px] leading-snug text-white/90">
                    {ORGANISATION_CONFIG.secondaryStatement}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 9: DONATION CTA */}
      <DonationCtaSection />

      {/* SECTION 10: NEWSLETTER */}
      <NewsletterSection />
    </>
  );
}
