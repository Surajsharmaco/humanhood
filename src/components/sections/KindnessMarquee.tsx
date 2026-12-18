import React from "react";
import { Doodle, type DoodleKind } from "@/components/doodles/DoodleIllustrations";

const RIBBON_ITEMS: Array<{ text: string; doodle: DoodleKind }> = [
  { text: "A Little Kindness. A More Humane World.", doodle: "paw" },
  { text: "Because Every Life Matters", doodle: "heart" },
  { text: "Humanity Is What We Do", doodle: "hands" },
  { text: "Feed a Stray. Share Clean Water", doodle: "bowl" },
  { text: "Compassion Without Boundaries", doodle: "butterfly" },
];

export function KindnessMarquee() {
  return (
    <div
      className="overflow-hidden border-y border-[#271F31] bg-[#100D14] py-4 text-white"
      aria-label="HUMANHOOD Brand Statements"
    >
      <div className="marquee-track">
        {[0, 1].map((dup) => (
          <div
            key={dup}
            className="flex shrink-0 items-center gap-8 pr-8"
            aria-hidden={dup === 1}
          >
            {RIBBON_ITEMS.map((item, idx) => (
              <div
                key={`${dup}-${idx}`}
                className="flex items-center gap-4 text-sm font-bold tracking-wide text-[#F0E3FF]"
              >
                <Doodle
                  kind={item.doodle}
                  tone="white"
                  className="h-6 w-6 opacity-90"
                />
                <span>{item.text}</span>
                <span className="h-1.5 w-1.5 rounded-full bg-[#A100E8]" />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
