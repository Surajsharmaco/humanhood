import React from "react";
import { cn } from "@/lib/utils";

interface HumanhoodLogoProps {
  variant?: "light" | "dark" | "purple";
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
  className?: string;
}

/**
 * Primary HUMANHOOD brand mark: white typography set inside a vibrant purple
 * circular badge (#A100E8), paired with a bold Sora wordmark.
 */
export function HumanhoodLogo({
  variant = "dark",
  size = "md",
  showTagline = false,
  className,
}: HumanhoodLogoProps) {
  const badgeDims =
    size === "sm" ? "h-9 w-9" : size === "lg" ? "h-12 w-12" : "h-10 w-10";

  const wordmarkClass =
    size === "sm"
      ? "text-[17px]"
      : size === "lg"
        ? "text-[22px]"
        : "text-[19px]";

  const textColor =
    variant === "light" ? "text-white" : "text-[#100D14]";

  const subColor =
    variant === "light" ? "text-white/75" : "text-[#746B7B]";

  return (
    <span className={cn("inline-flex items-center gap-3 select-none", className)}>
      <span
        className={cn(
          "relative inline-flex shrink-0 items-center justify-center rounded-full shadow-sm",
          badgeDims,
          variant === "purple" ? "bg-white text-[#A100E8]" : "bg-[#A100E8] text-white"
        )}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 64 64"
          className="h-full w-full p-1.5"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <text
            x="32"
            y="25.5"
            textAnchor="middle"
            fill="currentColor"
            fontFamily="var(--font-sora), Sora, sans-serif"
            fontWeight="800"
            fontSize="10.2"
            letterSpacing="0.8"
          >
            HUMAN
          </text>
          <text
            x="32"
            y="38.5"
            textAnchor="middle"
            fill="currentColor"
            fontFamily="var(--font-sora), Sora, sans-serif"
            fontWeight="800"
            fontSize="10.2"
            letterSpacing="1.2"
          >
            HOOD
          </text>
          <path
            d="M21 45.5C25 49.5 39 49.5 43 45.5"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.9"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-[family-name:var(--font-heading)] font-extrabold tracking-[-0.03em]",
            wordmarkClass,
            textColor
          )}
        >
          HUMANHOOD
        </span>
        {showTagline && (
          <span
            className={cn(
              "mt-1 text-[11px] font-medium tracking-normal",
              subColor
            )}
          >
            A Little Kindness. A More Humane World.
          </span>
        )}
      </span>
    </span>
  );
}
