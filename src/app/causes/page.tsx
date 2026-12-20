import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { CAUSE_FOCUS_AREAS } from "@/config/organisation";
import { Doodle, type DoodleKind } from "@/components/doodles/DoodleIllustrations";
import { AnimalDoodleBackdrop } from "@/components/doodles/AnimalDoodleBackdrop";
import { DonationCtaSection } from "@/components/sections/DonationCtaSection";

export const metadata: Metadata = {
  title: "Our Causes",
  description:
    "Explore HUMANHOOD's core focus areas: Animal Welfare, Feeding Stray Animals, Animal Medical Support, Community Assistance, Food & Essentials, and Education.",
  alternates: { canonical: "/causes" },
};

export default function CausesPage() {
  return (
    <>
      <section className="relative overflow-x-clip bg-[#F4EEF8] pt-28 sm:pt-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
            <div className="pb-16 lg:col-span-8">
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#7500B8]">
                Focus Areas & Proposed Initiatives
              </span>
              <h1 className="mt-3 font-[family-name:var(--font-heading)] text-4xl font-extrabold leading-[1.06] text-[#100D14] sm:text-5xl lg:text-[58px]">
                Different Causes. One Shared Humanity.
              </h1>
              <p className="mt-5 text-[18px] leading-relaxed text-[#5B5263]">
                From street dogs and community cows to underprivileged children
                and unhoused elders, every focus area below reflects compassionate
                everyday action.
              </p>

              {/* Quick anchor pills */}
              <div className="mt-7 flex flex-wrap gap-2">
                {CAUSE_FOCUS_AREAS.map((cause) => (
                  <a
                    key={cause.slug}
                    href={`#${cause.slug}`}
                    className="rounded-full border border-[#D9CEE2] bg-white px-4 py-2 text-xs font-bold text-[#100D14] transition-colors hover:border-[#A100E8] hover:text-[#7500B8]"
                  >
                    {cause.title}
                  </a>
                ))}
              </div>
            </div>
            <div className="flex justify-center lg:col-span-4 lg:justify-end">
              <div className="relative aspect-[4/3] w-full max-w-[360px] overflow-hidden rounded-3xl border border-[#E9E1EF] shadow-md">
                <Image
                  src="/images/real-cow-dog-delhi.jpg"
                  alt="Real Delhi street cow and stray dog searching for food"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 360px"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
        <div className="h-[1px] w-full bg-[#E9E1EF]" />
      </section>

      <section className="relative overflow-hidden bg-white py-16 sm:py-20">
        <AnimalDoodleBackdrop variant="causes" />
        <div className="relative z-10 mx-auto max-w-7xl space-y-14 px-4 sm:px-6 lg:px-8">
          {CAUSE_FOCUS_AREAS.map((cause, idx) => {
            const reversed = idx % 2 === 1;
            const isDark = cause.accentTone === "dark";

            return (
              <article
                id={cause.slug}
                key={cause.slug}
                className={`scroll-mt-24 overflow-hidden rounded-[32px] border p-6 sm:p-10 ${
                  isDark
                    ? "border-[#2A2034] bg-[#100D14] text-white"
                    : cause.accentTone === "lavender"
                      ? "border-[#E9E1EF] bg-[#F0E3FF]/45 text-[#100D14]"
                      : "border-[#E9E1EF] bg-[#F8F5FA] text-[#100D14]"
                }`}
              >
                <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
                  <div
                    className={`relative aspect-[4/3] overflow-hidden rounded-2xl lg:col-span-5 ${
                      reversed ? "lg:order-2" : ""
                    }`}
                  >
                    <Image
                      src={cause.image}
                      alt={cause.imageAlt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 42vw"
                      className="object-cover"
                    />
                  </div>

                  <div
                    className={`lg:col-span-7 ${reversed ? "lg:order-1" : ""}`}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <span
                        className={`rounded-full px-3.5 py-1 text-xs font-bold ${
                          isDark
                            ? "bg-[#7500B8] text-white"
                            : "bg-white text-[#7500B8] ring-1 ring-[#E9E1EF]"
                        }`}
                      >
                        {cause.tag}
                      </span>
                      <Doodle
                        kind={cause.doodle as DoodleKind}
                        tone={isDark ? "white" : "purple"}
                        className="h-10 w-10"
                      />
                    </div>

                    <h2 className="mt-4 font-[family-name:var(--font-heading)] text-3xl font-extrabold sm:text-4xl">
                      {cause.title}
                    </h2>
                    <p
                      className={`mt-3 text-justify text-[15.5px] leading-[1.7] sm:text-[17px] ${
                        isDark ? "text-white/85" : "text-[#100D14]/85"
                      }`}
                    >
                      {cause.shortDescription}
                    </p>

                    <div className="mt-5">
                      <h3
                        className={`text-xs font-bold uppercase tracking-wider ${
                          isDark ? "text-[#F0E3FF]" : "text-[#7500B8]"
                        }`}
                      >
                        Why It Matters
                      </h3>
                      <p
                        className={`mt-1.5 text-justify text-[15px] leading-[1.7] ${
                          isDark ? "text-white/75" : "text-[#746B7B]"
                        }`}
                      >
                        {cause.whyItMatters}
                      </p>
                    </div>

                    <div className="mt-5">
                      <h3
                        className={`text-xs font-bold uppercase tracking-wider ${
                          isDark ? "text-[#F0E3FF]" : "text-[#7500B8]"
                        }`}
                      >
                        How You Can Help
                      </h3>
                      <ul className="mt-2 space-y-2 text-[14.5px]">
                        {cause.howToHelp.map((step) => (
                          <li key={step} className="flex items-start gap-2">
                            <Check
                              className={`mt-1 h-4 w-4 shrink-0 ${
                                isDark ? "text-[#B52AFF]" : "text-[#A100E8]"
                              }`}
                            />
                            <span className={isDark ? "text-white/85" : "text-[#100D14]"}>
                              {step}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-7 flex flex-wrap gap-3">
                      <Link
                        href={cause.href}
                        className={`inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold transition-colors ${
                          isDark
                            ? "bg-white text-[#7500B8] hover:bg-[#F0E3FF]"
                            : "bg-[#A100E8] text-white hover:bg-[#7500B8]"
                        }`}
                      >
                        <span>Support This Cause</span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                      <Link
                        href="/volunteer"
                        className={`inline-flex items-center gap-2 rounded-full border px-5 py-3 text-sm font-bold transition-colors ${
                          isDark
                            ? "border-white/25 text-white hover:bg-white/10"
                            : "border-[#E9E1EF] bg-white text-[#100D14] hover:border-[#A100E8]"
                        }`}
                      >
                        <span>Volunteer</span>
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <DonationCtaSection />
    </>
  );
}
