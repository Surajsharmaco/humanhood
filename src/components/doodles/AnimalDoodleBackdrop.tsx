import React from "react";
import { Doodle, type DoodleKind } from "@/components/doodles/DoodleIllustrations";
import { cn } from "@/lib/utils";

interface DoodlePlacement {
  kind: DoodleKind;
  className: string;
  tone?: "purple" | "ink";
  slow?: boolean;
}

const PRESETS: Record<"mission" | "causes" | "campaigns" | "inner", DoodlePlacement[]> = {
  mission: [
    { kind: "paw", className: "left-[4%] top-8 h-16 w-16 -rotate-12", tone: "purple" },
    { kind: "dog", className: "right-[5%] top-10 h-20 w-20 rotate-12", tone: "ink", slow: true },
    { kind: "bowl", className: "left-[9%] bottom-10 h-16 w-16 rotate-6", tone: "ink", slow: true },
    { kind: "heart", className: "right-[12%] bottom-12 h-14 w-14 -rotate-12", tone: "purple" },
    { kind: "bird", className: "left-[48%] top-6 h-14 w-14 rotate-6", tone: "purple", slow: true },
  ],
  causes: [
    { kind: "puppy", className: "left-[3%] top-14 h-20 w-20 -rotate-12", tone: "purple" },
    { kind: "cat", className: "right-[4%] top-16 h-20 w-20 rotate-12", tone: "ink", slow: true },
    { kind: "paw", className: "left-[6%] bottom-16 h-16 w-16 rotate-12", tone: "ink" },
    { kind: "butterfly", className: "right-[7%] bottom-16 h-16 w-16 -rotate-12", tone: "purple", slow: true },
    { kind: "leaf", className: "left-[46%] bottom-8 h-16 w-16 rotate-6", tone: "purple" },
  ],
  campaigns: [
    { kind: "shelter", className: "left-[4%] top-12 h-20 w-20 -rotate-6", tone: "purple" },
    { kind: "paw", className: "right-[6%] top-14 h-16 w-16 rotate-12", tone: "ink", slow: true },
    { kind: "bird", className: "left-[8%] bottom-24 h-16 w-16 rotate-12", tone: "ink" },
    { kind: "flower", className: "right-[9%] bottom-28 h-16 w-16 -rotate-12", tone: "purple", slow: true },
  ],
  inner: [
    { kind: "paw", className: "left-[4%] top-10 h-16 w-16 -rotate-12", tone: "purple" },
    { kind: "cat", className: "right-[5%] top-12 h-16 w-16 rotate-12", tone: "ink", slow: true },
    { kind: "heart", className: "left-[7%] bottom-10 h-14 w-14 rotate-6", tone: "purple", slow: true },
    { kind: "bird", className: "right-[8%] bottom-10 h-14 w-14 -rotate-6", tone: "ink" },
  ],
};

/**
 * Low-opacity, delicately drifting animal and kindness doodles placed behind
 * white and off-white sections so whitespace feels warm, editorial, and alive
 * without competing with foreground typography.
 */
export function AnimalDoodleBackdrop({
  variant = "mission",
  className,
}: {
  variant?: "mission" | "causes" | "campaigns" | "inner";
  className?: string;
}) {
  const items = PRESETS[variant];

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden select-none",
        className
      )}
    >
      {items.map((item, idx) => (
        <div
          key={`${item.kind}-${idx}`}
          className={cn(
            "absolute opacity-[0.08] sm:opacity-[0.10]",
            item.slow ? "doodle-drift-slow" : "doodle-drift",
            item.className
          )}
        >
          <Doodle
            kind={item.kind}
            tone={item.tone || "purple"}
            className="h-full w-full"
          />
        </div>
      ))}
    </div>
  );
}
