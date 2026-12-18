import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Heart } from "lucide-react";
import { CORE_VALUES, ORGANISATION_CONFIG } from "@/config/organisation";
import {
  Doodle,
  DoodleDivider,
  type DoodleKind,
} from "@/components/doodles/DoodleIllustrations";
import { AnimalDoodleBackdrop } from "@/components/doodles/AnimalDoodleBackdrop";
import { DonationCtaSection } from "@/components/sections/DonationCtaSection";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about HUMANHOOD's mission, vision, core values, and commitment to compassion for animals and communities.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  const db = getDb();
  const contentRows = db
    .prepare("SELECT content_key, title, value_text FROM site_content")
    .all() as Array<{ content_key: string; title: string; value_text: string }>;

  const contentMap = new Map(contentRows.map((r) => [r.content_key, r]));
  const ourStory = contentMap.get("about_our_story");
  const whyExists = contentMap.get("about_why_we_exist");

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-x-clip bg-[#F4EEF8] pt-28 sm:pt-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12">
            <div className="pb-16 sm:pb-20 lg:col-span-6">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#7500B8]">
                About HUMANHOOD
              </span>
              <h1 className="mt-4 font-[family-name:var(--font-heading)] text-4xl font-extrabold leading-[1.06] text-[#100D14] sm:text-5xl lg:text-[60px]">
                We Believe In A More Humane World.
              </h1>
              <p className="mt-5 text-[18px] leading-relaxed text-[#5B5263]">
                {ORGANISATION_CONFIG.secondaryStatement}
              </p>
              <div className="mt-6 flex items-center gap-3">
                <Doodle kind="paw" tone="purple" className="h-8 w-8 -rotate-6" />
                <span className="text-sm font-semibold text-[#7500B8]">
                  {ORGANISATION_CONFIG.tagline}
                </span>
              </div>
            </div>

            <div className="relative flex justify-center pb-12 lg:col-span-6 lg:justify-end">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-[#E9E1EF] shadow-xl">
                <Image
                  src="/images/real-puppy-mother.jpg"
                  alt="Indian mother street dog feeding her puppies in a rural brick courtyard"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
        <div className="h-[1px] w-full bg-[#E9E1EF]" />
      </section>

      {/* 1. Our Story & 2. Why HUMANHOOD Exists */}
      <section className="relative overflow-hidden bg-white py-20">
        <AnimalDoodleBackdrop variant="inner" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
            <div className="rounded-3xl border border-[#E9E1EF] bg-[#F8F5FA] p-8 sm:p-10">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-[#7500B8] ring-1 ring-[#E9E1EF]">
                  01 · Our Story
                </span>
                <Doodle kind="smile" tone="purple" className="h-9 w-9" />
              </div>
              <h2 className="mt-5 font-[family-name:var(--font-heading)] text-3xl font-extrabold text-[#100D14]">
                {ourStory?.title || "Our Story (Editable Placeholder)"}
              </h2>
              <p className="mt-4 text-justify text-[15.5px] leading-[1.7] text-[#746B7B] sm:text-[16.5px]">
                {ourStory?.value_text}
              </p>
              <p className="mt-4 rounded-xl border border-[#E9E1EF] bg-white p-3.5 text-xs text-[#746B7B]">
                Note: Founder history, milestones, and registration credentials
                remain editable placeholders until verified details are entered
                via the Admin Dashboard.
              </p>
            </div>

            <div className="rounded-3xl border border-[#E9E1EF] bg-white p-8 sm:p-10">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[#F0E3FF] px-3 py-1 text-xs font-bold text-[#7500B8]">
                  02 · Why We Exist
                </span>
                <Doodle kind="hands" tone="purple" className="h-9 w-9" />
              </div>
              <h2 className="mt-5 font-[family-name:var(--font-heading)] text-3xl font-extrabold text-[#100D14]">
                {whyExists?.title || "Why HUMANHOOD Exists"}
              </h2>
              <p className="mt-4 text-justify text-[15.5px] leading-[1.7] text-[#746B7B] sm:text-[16.5px]">
                {whyExists?.value_text}
              </p>
              <div className="mt-6 relative aspect-[16/9] overflow-hidden rounded-2xl">
                <Image
                  src="/images/real-feeding-strays.jpg"
                  alt="South Indian caregiver feeding street animals"
                  fill
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Our Mission & 4. Our Vision */}
      <section className="bg-[#100D14] py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <div className="rounded-3xl border border-white/10 bg-[#19131F] p-8 sm:p-10">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[#7500B8] px-3.5 py-1 text-xs font-bold text-white">
                  03 · Our Mission
                </span>
                <Doodle kind="heart" tone="white" className="h-9 w-9" />
              </div>
              <p className="mt-6 font-[family-name:var(--font-heading)] text-2xl font-bold leading-snug text-white sm:text-3xl">
                “{ORGANISATION_CONFIG.mission}”
              </p>
            </div>

            <div className="rounded-3xl border border-white/10 bg-[#19131F] p-8 sm:p-10">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold text-[#F0E3FF]">
                  04 · Our Vision
                </span>
                <Doodle kind="star" tone="white" className="h-9 w-9" />
              </div>
              <p className="mt-6 font-[family-name:var(--font-heading)] text-2xl font-bold leading-snug text-[#F0E3FF] sm:text-3xl">
                “{ORGANISATION_CONFIG.vision}”
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Our Values */}
      <section className="relative overflow-hidden bg-white py-20">
        <AnimalDoodleBackdrop variant="mission" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="rounded-full bg-[#F0E3FF] px-3.5 py-1 text-xs font-bold text-[#7500B8]">
              05 · Core Values
            </span>
            <h2 className="mt-4 font-[family-name:var(--font-heading)] text-4xl font-extrabold text-[#100D14]">
              Principles That Guide Every Decision.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {CORE_VALUES.map((val) => (
              <div
                key={val.title}
                className="rounded-3xl border border-[#E9E1EF] bg-[#F8F5FA] p-7"
              >
                <Doodle
                  kind={val.doodle as DoodleKind}
                  tone="purple"
                  className="h-11 w-11"
                />
                <h3 className="mt-4 font-[family-name:var(--font-heading)] text-2xl font-bold text-[#100D14]">
                  {val.title}
                </h3>
                <p className="mt-2.5 text-[15.5px] leading-relaxed text-[#746B7B]">
                  {val.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <DoodleDivider tone="purple" />

      {/* 6. What We Stand For & 7. Our Approach */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <span className="rounded-full bg-[#F0E3FF] px-3.5 py-1 text-xs font-bold text-[#7500B8]">
                06 · What We Stand For
              </span>
              <h2 className="mt-4 font-[family-name:var(--font-heading)] text-3xl font-extrabold text-[#100D14] sm:text-4xl">
                Compassion Across Species and Communities.
              </h2>
              <p className="mt-4 text-justify text-[15.5px] leading-[1.7] text-[#746B7B] sm:text-[16.5px]">
                Animals receive dedicated visual and operational priority at
                HUMANHOOD, yet our mission is deliberately broader: kindness
                cannot be selective. We work toward a society where stray
                animals are protected and neighbours facing hardship are
                supported with dignity.
              </p>
              <ul className="mt-6 space-y-3 text-[15.5px] font-medium text-[#100D14]">
                {[
                  "Humane, non-judgemental care for street dogs, cats, and urban birds",
                  "Dignified essentials and food assistance for underserved families",
                  "Honest reporting—zero inflated statistics or fabricated stories",
                  "Everyday community participation over passive charity",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[#A100E8]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-3xl border border-[#E9E1EF] bg-[#F0E3FF]/55 p-8 sm:p-10 lg:col-span-6">
              <span className="rounded-full bg-white px-3.5 py-1 text-xs font-bold text-[#7500B8]">
                07 · Our Approach
              </span>
              <h2 className="mt-4 font-[family-name:var(--font-heading)] text-3xl font-extrabold text-[#100D14]">
                Listen First. Act Locally. Document Honestly.
              </h2>
              <div className="mt-6 space-y-5">
                {[
                  {
                    step: "1. Grounded Identification",
                    body: "Working with local feeders, residents, and community volunteers to understand genuine immediate needs.",
                  },
                  {
                    step: "2. Gentle Execution",
                    body: "Prioritising safe nutrition, calm veterinary coordination, clean water access, and respectful aid delivery.",
                  },
                  {
                    step: "3. Open Accountability",
                    body: "Publishing metrics, reports, and fundraising progress strictly when verified and documented.",
                  },
                ].map((a) => (
                  <div
                    key={a.step}
                    className="rounded-2xl border border-[#E9E1EF] bg-white p-5"
                  >
                    <h3 className="font-[family-name:var(--font-heading)] text-lg font-bold text-[#100D14]">
                      {a.step}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#746B7B]">
                      {a.body}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Join Our Movement */}
      <section className="border-t border-[#E9E1EF] bg-[#F8F5FA] py-16">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-6 px-4 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#7500B8]">
              08 · Join Our Movement
            </span>
            <h2 className="mt-2 font-[family-name:var(--font-heading)] text-3xl font-extrabold text-[#100D14]">
              Ready to Turn Empathy Into Action?
            </h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/volunteer"
              className="inline-flex items-center gap-2 rounded-full bg-[#100D14] px-6 py-3 text-sm font-bold text-white hover:bg-[#7500B8]"
            >
              <span>Become a Volunteer</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/donate"
              className="inline-flex items-center gap-2 rounded-full bg-[#A100E8] px-6 py-3 text-sm font-bold text-white hover:bg-[#7500B8]"
            >
              <Heart className="h-4 w-4 fill-current" />
              <span>Support Our Work</span>
            </Link>
          </div>
        </div>
      </section>

      <DonationCtaSection />
    </>
  );
}
