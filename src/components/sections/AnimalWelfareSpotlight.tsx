"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ANIMAL_WELFARE_PILLARS } from "@/config/organisation";
import { Doodle, type DoodleKind } from "@/components/doodles/DoodleIllustrations";
import { cn } from "@/lib/utils";

export function AnimalWelfareSpotlight() {
  const [selectedId, setSelectedId] = useState<string>(
    ANIMAL_WELFARE_PILLARS[0].id
  );

  const active =
    ANIMAL_WELFARE_PILLARS.find((p) => p.id === selectedId) ||
    ANIMAL_WELFARE_PILLARS[0];

  const mosaicItems = ANIMAL_WELFARE_PILLARS.filter((p) => p.id !== active.id);

  return (
    <section className="relative overflow-hidden bg-[#100D14] py-16 text-white sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#F0E3FF]/80">
              Animal Welfare Showcase
            </p>
            <h2 className="mt-3 font-[family-name:var(--font-heading)] text-[28px] font-extrabold leading-[1.1] sm:text-[40px] lg:text-[46px]">
              Because Every Life Matters.
            </h2>
            <p className="mt-4 text-justify text-[15.5px] leading-[1.7] text-white/75 sm:text-[17px]">
              From Indian street dogs and rescued puppies to community cows,
              cats, and birds. Every animal deserves safety, nourishment, and
              gentle care.
            </p>
          </div>
          <Link
            href="/animal-welfare"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 self-start rounded-full border border-white/25 px-6 py-2.5 text-[14.5px] font-bold text-white transition-colors hover:border-white hover:bg-white hover:text-[#100D14]"
          >
            <span>Explore Animal Welfare</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Responsive Tab Selector */}
        <div
          className="mt-8 flex flex-wrap gap-2"
          role="tablist"
          aria-label="Animal Welfare Pillars"
        >
          {ANIMAL_WELFARE_PILLARS.map((pillar) => {
            const isSelected = pillar.id === active.id;
            return (
              <button
                key={pillar.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedId(pillar.id)}
                className={cn(
                  "min-h-[40px] rounded-full px-4 py-2 text-xs font-bold transition-colors sm:text-sm",
                  isSelected
                    ? "bg-[#A100E8] text-white"
                    : "bg-[#19131F] text-white/75 hover:text-white"
                )}
              >
                {pillar.title}
              </button>
            );
          })}
        </div>

        {/* Editorial Split Stage */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
          <article className="flex flex-col overflow-hidden rounded-2xl bg-[#19131F] lg:col-span-6">
            <div className="relative aspect-[4/3] w-full overflow-hidden">
              <Image
                key={active.image}
                src={active.image}
                alt={active.imageAlt}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
              <div>
                <div className="flex items-center justify-between gap-4">
                  <h3 className="font-[family-name:var(--font-heading)] text-[22px] font-extrabold text-white sm:text-[26px]">
                    {active.title}
                  </h3>
                  <Doodle
                    kind={active.doodle as DoodleKind}
                    tone="white"
                    className="h-8 w-8 shrink-0"
                  />
                </div>
                <p className="mt-3 text-justify text-[15px] leading-[1.7] text-white/80 sm:text-[16px]">
                  {active.description}
                </p>
              </div>
              <div className="mt-6">
                <Link
                  href={active.ctaHref}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white px-6 py-2.5 text-sm font-bold text-[#100D14] transition-colors hover:bg-[#F0E3FF]"
                >
                  <span>{active.ctaLabel}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </article>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
            {mosaicItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className="group flex flex-col overflow-hidden rounded-2xl bg-[#19131F] text-left transition-colors hover:bg-[#231B2C]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <Image
                    src={item.image}
                    alt={item.imageAlt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-[family-name:var(--font-heading)] text-[17px] font-bold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-justify text-[13.5px] leading-relaxed text-white/65">
                    {item.description}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
