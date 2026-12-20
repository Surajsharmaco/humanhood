import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Heart, ShieldAlert } from "lucide-react";
import { ANIMAL_WELFARE_PILLARS } from "@/config/organisation";
import { Doodle, type DoodleKind } from "@/components/doodles/DoodleIllustrations";
import { AnimalDoodleBackdrop } from "@/components/doodles/AnimalDoodleBackdrop";
import { DonationCtaSection } from "@/components/sections/DonationCtaSection";

export const metadata: Metadata = {
  title: "Animal Welfare",
  description:
    "How HUMANHOOD champions street animal welfare: feeding strays, rescue & rehabilitation, medical care, shelter protection, and indie adoption awareness.",
  alternates: { canonical: "/animal-welfare" },
};

export default function AnimalWelfarePage() {
  return (
    <>
      <section className="relative overflow-x-clip bg-[#100D14] pb-24 pt-28 text-white sm:pb-28 sm:pt-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#F0E3FF]/80">
                Animal Welfare Priority
              </span>
              <h1 className="mt-4 font-[family-name:var(--font-heading)] text-4xl font-extrabold leading-[1.06] sm:text-5xl lg:text-[60px]">
                Because Every Life Matters.
              </h1>
              <p className="mt-5 text-[18px] leading-relaxed text-white/80">
                Indian street dogs, gentle community cows, cats, and urban birds
                share our neighbourhoods every day. HUMANHOOD stands for
                nutritious feeding, veterinary aid, and humane coexistence.
              </p>
              <div className="mt-8 flex flex-wrap gap-3.5">
                <Link
                  href="/donate?cause=animal-welfare"
                  className="inline-flex h-13 items-center gap-2 rounded-full bg-[#A100E8] px-7 text-[15px] font-bold text-white hover:bg-[#B52AFF]"
                >
                  <Heart className="h-4 w-4 fill-current" />
                  <span>Donate for Animal Welfare</span>
                </Link>
                <Link
                  href="/volunteer"
                  className="inline-flex h-13 items-center gap-2 rounded-full border border-white/25 px-7 text-[15px] font-bold text-white hover:bg-white/10"
                >
                  <span>Volunteer for Care Drives</span>
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-6">
              <div className="relative aspect-[4/4.6] overflow-hidden rounded-2xl">
                <Image
                  src="/images/real-street-dog.jpg"
                  alt="Indian pariah street dog standing on neighbourhood ground"
                  fill
                  priority
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  className="object-cover"
                />
              </div>
              <div className="relative mt-6 aspect-[4/4.6] overflow-hidden rounded-2xl">
                <Image
                  src="/images/real-cow-street.jpg"
                  alt="Thin Indian street cow standing beside a Delhi road divider"
                  fill
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Five Animal Welfare Pillars */}
      <section className="relative overflow-hidden bg-white py-20">
        <AnimalDoodleBackdrop variant="causes" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-[family-name:var(--font-heading)] text-4xl font-extrabold text-[#100D14]">
              Five Pillars of Compassionate Animal Care
            </h2>
            <p className="mt-3 text-[17px] text-[#746B7B]">
              Every animal deserves safety, care, and a chance to live without
              suffering.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {ANIMAL_WELFARE_PILLARS.map((pillar) => (
              <article
                key={pillar.id}
                className="flex flex-col overflow-hidden rounded-3xl border border-[#E9E1EF] bg-[#F8F5FA]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <Image
                    src={pillar.image}
                    alt={pillar.imageAlt}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-[#100D14]">
                        {pillar.title}
                      </h3>
                      <Doodle
                        kind={pillar.doodle as DoodleKind}
                        tone="purple"
                        className="h-9 w-9"
                      />
                    </div>
                    <p className="mt-3 text-justify text-[15px] leading-[1.68] text-[#746B7B]">
                      {pillar.description}
                    </p>
                  </div>
                  <Link
                    href={pillar.ctaHref}
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-[#7500B8] hover:text-[#A100E8]"
                  >
                    <span>{pillar.ctaLabel}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Practical Everyday Kindness Guide */}
      <section className="border-t border-[#E9E1EF] bg-[#F0E3FF]/45 py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-[#E9E1EF] bg-white p-8 sm:p-12">
            <div className="flex items-start gap-3">
              <ShieldAlert className="mt-1 h-6 w-6 shrink-0 text-[#A100E8]" />
              <div>
                <h2 className="font-[family-name:var(--font-heading)] text-3xl font-extrabold text-[#100D14]">
                  Everyday Ways Anyone Can Protect Street Animals
                </h2>
                <p className="mt-2 text-[16px] text-[#746B7B]">
                  Small, consistent habits save lives across every season.
                </p>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[
                {
                  title: "Keep Fresh Water Outside",
                  body: "Place a clean earthen or steel water bowl in a shaded corner, especially for dogs, cats, and birds during summer.",
                },
                {
                  title: "Check Under Parked Vehicles",
                  body: "During monsoons and winter mornings, kittens and puppies often seek warmth near tyres and engines.",
                },
                {
                  title: "Feed Responsibly & Cleanly",
                  body: "Use designated feeding spots away from busy traffic and clean up bowls or wrappers afterwards.",
                },
                {
                  title: "Choose Indie Adoption",
                  body: "Indian pariah dogs and local cats are hardy, intelligent, and deeply affectionate companions.",
                },
              ].map((tip) => (
                <div
                  key={tip.title}
                  className="rounded-2xl border border-[#E9E1EF] bg-[#F8F5FA] p-5"
                >
                  <h3 className="font-[family-name:var(--font-heading)] text-lg font-bold text-[#100D14]">
                    {tip.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#746B7B]">
                    {tip.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <DonationCtaSection />
    </>
  );
}
