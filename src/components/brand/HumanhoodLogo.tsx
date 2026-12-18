import React from "react";
import { cn } from "@/lib/utils";

interface HumanhoodLogoProps {
  variant?: "light" | "dark" | "purple";
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
  className?: string;
}

/**
 * Primary HUMANHOOD brand wordmark in bold Sora typography.
 */
export function HumanhoodLogo({
  variant = "dark",
  size = "md",
  showTagline = false,
  className,
}: HumanhoodLogoProps) {
  const wordmarkClass =
    size === "sm"
      ? "text-[18px]"
      : size === "lg"
        ? "text-[24px]"
        : "text-[20px]";

  const textColor =
    variant === "light"
      ? "text-white"
      : variant === "purple"
        ? "text-[#A100E8]"
        : "text-[#100D14]";

  const subColor =
    variant === "light" ? "text-white/75" : "text-[#746B7B]";

  return (
    <span className={cn("inline-flex items-center select-none", className)}>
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
