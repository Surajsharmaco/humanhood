import React from "react";
import Link from "next/link";
import { Heart, Repeat } from "lucide-react";
import { Doodle } from "@/components/doodles/DoodleIllustrations";

const PRESETS = [100, 250, 500, 1000, 2500] as const;

export function DonationCtaSection() {
  return (
    <section className="relative overflow-hidden bg-[#7500B8] py-20 text-white sm:py-28">
      <div className="pointer-events-none absolute -left-8 top-10 opacity-20">
        <Doodle kind="heart" tone="white" className="h-28 w-28 -rotate-12" />
      </div>
      <div className="pointer-events-none absolute -right-6 bottom-8 opacity-20">
        <Doodle kind="paw" tone="white" className="h-32 w-32 rotate-12" />
      </div>

      <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-xs font-bold tracking-wide text-[#F0E3FF]">
          Lead With Compassion
        </span>
        <h2 className="mt-5 font-[family-name:var(--font-heading)] text-4xl font-extrabold leading-[1.06] sm:text-5xl lg:text-[56px]">
          Be The Kindness They Need.
        </h2>
        <p className="mx-auto mt-5 max-w-2xl text-[18px] leading-relaxed text-white/90">
          Humanity holds the power to heal what is broken. Your contribution, even
          ₹100, helps deliver food, urgent veterinary aid, and warmth to lives
          fighting to survive on our streets.
        </p>

        {/* Quick Amount Pills */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
          {PRESETS.map((amt) => (
            <Link
              key={amt}
              href={`/donate?amount=${amt}`}
              className="rounded-full border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-bold text-white backdrop-blur-xs transition-all hover:border-white hover:bg-white hover:text-[#7500B8]"
            >
              ₹{amt.toLocaleString("en-IN")}
            </Link>
          ))}
        </div>

        <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            href="/donate?frequency=one-time"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-8 py-4 text-[16px] font-bold text-[#7500B8] shadow-xl transition-all hover:-translate-y-0.5 hover:bg-[#F0E3FF] sm:w-auto"
          >
            <Heart className="h-4 w-4 fill-current" />
            <span>Donate Once</span>
          </Link>
          <Link
            href="/donate?frequency=monthly"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border-2 border-white/80 bg-transparent px-8 py-4 text-[16px] font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-white/15 sm:w-auto"
          >
            <Repeat className="h-4 w-4" />
            <span>Support Monthly</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
