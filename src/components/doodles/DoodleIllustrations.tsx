import React from "react";
import { cn } from "@/lib/utils";

export type DoodleTone = "purple" | "ink" | "white" | "lavender";

export type DoodleKind =
  | "dog"
  | "puppy"
  | "cat"
  | "paw"
  | "bird"
  | "butterfly"
  | "heart"
  | "hands"
  | "people"
  | "leaf"
  | "bowl"
  | "shelter"
  | "house"
  | "flower"
  | "smile"
  | "star";

interface DoodleProps {
  kind: DoodleKind;
  tone?: DoodleTone;
  className?: string;
  animate?: boolean;
  label?: string;
}

function getToneColors(tone: DoodleTone) {
  switch (tone) {
    case "white":
      return { stroke: "#FFFFFF", fill: "rgba(255,255,255,0.16)" };
    case "ink":
      return { stroke: "#100D14", fill: "#F0E3FF" };
    case "lavender":
      return { stroke: "#B52AFF", fill: "rgba(240,227,255,0.65)" };
    case "purple":
    default:
      return { stroke: "#A100E8", fill: "#F0E3FF" };
  }
}

export function Doodle({
  kind,
  tone = "purple",
  className,
  animate = false,
  label,
}: DoodleProps) {
  const { stroke, fill } = getToneColors(tone);

  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(
        "shrink-0",
        animate && "doodle-drift",
        className
      )}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? "img" : undefined}
    >
      {kind === "paw" && (
        <g stroke={stroke} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M40 39C31 39 25 46 26.5 54C27.5 59 32.5 61 40 60C47.5 61 52.5 59 53.5 54C55 46 49 39 40 39Z"
            fill={fill}
          />
          <ellipse cx="22.5" cy="34" rx="4.5" ry="6" transform="rotate(-16 22.5 34)" fill={fill} />
          <ellipse cx="33.5" cy="24.5" rx="4.5" ry="6.2" transform="rotate(-6 33.5 24.5)" fill={fill} />
          <ellipse cx="46.5" cy="24.5" rx="4.5" ry="6.2" transform="rotate(6 46.5 24.5)" fill={fill} />
          <ellipse cx="57.5" cy="34" rx="4.5" ry="6" transform="rotate(16 57.5 34)" fill={fill} />
        </g>
      )}

      {kind === "heart" && (
        <g stroke={stroke} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M40 64C40 64 15 49 15 30.5C15 22 21.5 16.5 28.8 16.5C33.8 16.5 37.8 19.3 40 23C42.2 19.3 46.2 16.5 51.2 16.5C58.5 16.5 65 22 65 30.5C65 49 40 64 40 64Z"
            fill={fill}
          />
          <path d="M24 27C25.5 24 28 22.5 30.5 22.5" strokeWidth="2.2" />
        </g>
      )}

      {kind === "dog" && (
        <g stroke={stroke} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M23 58V40C23 30 30 23 40 23C50 23 57 30 57 40V58"
            fill={fill}
          />
          <path d="M26 27C20 22 15 27 18 35C20 39 23 38 24 34" fill={fill} />
          <path d="M54 27C60 22 65 27 62 35C60 39 57 38 56 34" fill={fill} />
          <circle cx="34" cy="37" r="1.8" fill={stroke} />
          <circle cx="46" cy="37" r="1.8" fill={stroke} />
          <path d="M37 44C38.5 46 41.5 46 43 44" />
          <path d="M40 46V49C40 51 37 52 35 51M40 49C40 51 43 52 45 51" />
          <path d="M29 58H51" />
        </g>
      )}

      {kind === "puppy" && (
        <g stroke={stroke} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="40" cy="43" rx="16" ry="15" fill={fill} />
          <path d="M25 36C18 35 15 44 19 49C22 52 25 49 26 45" fill={fill} />
          <path d="M55 36C62 35 65 44 61 49C58 52 55 49 54 45" fill={fill} />
          <circle cx="34.5" cy="40" r="1.8" fill={stroke} />
          <circle cx="45.5" cy="40" r="1.8" fill={stroke} />
          <ellipse cx="40" cy="46" rx="2.6" ry="1.8" fill={stroke} />
          <path d="M36 51C38 53 42 53 44 51" />
          <path d="M34 25C36 22 44 22 46 25" />
        </g>
      )}

      {kind === "cat" && (
        <g stroke={stroke} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M24 31L26 17L35 25C38 24.3 42 24.3 45 25L54 17L56 31C59 35 60 41 59 47C57 56 49 61 40 61C31 61 23 56 21 47C20 41 21 35 24 31Z"
            fill={fill}
          />
          <circle cx="33.5" cy="40" r="1.8" fill={stroke} />
          <circle cx="46.5" cy="40" r="1.8" fill={stroke} />
          <path d="M38.5 45L40 47L41.5 45H38.5Z" fill={stroke} />
          <path d="M16 41H24M16 46H24M56 41H64M56 46H64" strokeWidth="2" />
        </g>
      )}

      {kind === "bird" && (
        <g stroke={stroke} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M19 49C22 36 33 28 45 30C51 31 56 35 58 41C58 49 50 56 38 56C29 56 22 53 19 49Z"
            fill={fill}
          />
          <path d="M58 37L66 39L58 42" fill={fill} />
          <path d="M29 37C35 33 43 36 45 43C38 45 32 43 29 37Z" />
          <circle cx="51" cy="37" r="1.7" fill={stroke} />
          <path d="M19 49L12 45L15 53L19 49Z" fill={fill} />
          <path d="M35 56V64M43 56V64" />
        </g>
      )}

      {kind === "butterfly" && (
        <g stroke={stroke} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M39 38C32 23 16 20 15 31C14 39 24 44 37 42C24 45 19 54 25 59C31 64 38 56 39 46"
            fill={fill}
          />
          <path
            d="M41 38C48 23 64 20 65 31C66 39 56 44 43 42C56 45 61 54 55 59C49 64 42 56 41 46"
            fill={fill}
          />
          <path d="M40 27V58" strokeWidth="2.8" />
          <path d="M40 27C37 21 33 19 30 20M40 27C43 21 47 19 50 20" strokeWidth="2" />
        </g>
      )}

      {kind === "hands" && (
        <g stroke={stroke} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M15 47C21 47 26 52 33 55C37 57 43 57 47 55C54 52 59 47 65 47C62 56 54 63 40 63C26 63 18 56 15 47Z"
            fill={fill}
          />
          <path
            d="M40 45C40 45 30 38 30 30.5C30 26.8 32.8 24 36.2 24C38.2 24 39.4 25.1 40 26.5C40.6 25.1 41.8 24 43.8 24C47.2 24 50 26.8 50 30.5C50 38 40 45 40 45Z"
            fill={fill}
          />
        </g>
      )}

      {kind === "people" && (
        <g stroke={stroke} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="26" cy="27" r="6" fill={fill} />
          <circle cx="54" cy="27" r="6" fill={fill} />
          <circle cx="40" cy="23" r="6.5" fill={fill} />
          <path d="M16 56C16 46 21 40 26 40C31 40 34 44 35 50" />
          <path d="M64 56C64 46 59 40 54 40C49 40 46 44 45 50" />
          <path d="M29 58C29 45 34 38 40 38C46 38 51 45 51 58" fill={fill} />
        </g>
      )}

      {kind === "leaf" && (
        <g stroke={stroke} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M22 57C22 34 37 21 59 20C58 43 46 57 22 57Z"
            fill={fill}
          />
          <path d="M17 62C26 52 38 40 52 27" />
          <path d="M35 45L46 44M39 38L40 29" strokeWidth="2" />
        </g>
      )}

      {kind === "bowl" && (
        <g stroke={stroke} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 42H64L59 58C58 60.5 55.5 62 52.5 62H27.5C24.5 62 22 60.5 21 58L16 42Z" fill={fill} />
          <path d="M23 42C24 35 31 32 40 32C49 32 56 35 57 42" fill={fill} />
          <circle cx="34" cy="37" r="1.6" fill={stroke} />
          <circle cx="41" cy="36" r="1.6" fill={stroke} />
          <circle cx="47" cy="38" r="1.6" fill={stroke} />
          <path d="M32 23C32 20 34 18 33 15M42 22C42 19 44 17 43 14" strokeWidth="2" />
        </g>
      )}

      {kind === "shelter" && (
        <g stroke={stroke} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 38L40 18L66 38" />
          <path d="M22 33V61H58V33" fill={fill} />
          <path d="M40 53C40 53 32 47.5 32 42C32 39 34.4 37 37 37C38.5 37 39.5 38 40 39.2C40.5 38 41.5 37 43 37C45.6 37 48 39 48 42C48 47.5 40 53 40 53Z" fill="#FFFFFF" />
        </g>
      )}

      {kind === "house" && (
        <g stroke={stroke} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 39L40 19L65 39" />
          <path d="M22 34V61H58V34" fill={fill} />
          <path d="M34 61V46C34 43.5 36.5 41.5 40 41.5C43.5 41.5 46 43.5 46 46V61" />
        </g>
      )}

      {kind === "flower" && (
        <g stroke={stroke} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="40" cy="23" r="6.5" fill={fill} />
          <circle cx="51" cy="34" r="6.5" fill={fill} />
          <circle cx="46" cy="48" r="6.5" fill={fill} />
          <circle cx="34" cy="48" r="6.5" fill={fill} />
          <circle cx="29" cy="34" r="6.5" fill={fill} />
          <circle cx="40" cy="37" r="6" fill="#FFFFFF" />
          <path d="M40 54V66" />
        </g>
      )}

      {kind === "smile" && (
        <g stroke={stroke} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="40" cy="40" r="23" fill={fill} />
          <circle cx="32.5" cy="34" r="2" fill={stroke} />
          <circle cx="47.5" cy="34" r="2" fill={stroke} />
          <path d="M30 44C33 50 47 50 50 44" />
        </g>
      )}

      {kind === "star" && (
        <g stroke={stroke} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M40 14L45.5 32.5L64 38L45.5 43.5L40 62L34.5 43.5L16 38L34.5 32.5L40 14Z"
            fill={fill}
          />
          <circle cx="60" cy="21" r="2.2" fill={stroke} />
          <circle cx="20" cy="56" r="2" fill={stroke} />
        </g>
      )}
    </svg>
  );
}

export function DoodleDivider({
  tone = "purple",
  className,
}: {
  tone?: DoodleTone;
  className?: string;
}) {
  const { stroke } = getToneColors(tone);
  return (
    <div
      className={cn("flex items-center justify-center gap-4 py-2", className)}
      aria-hidden="true"
    >
      <svg className="h-3 w-28" viewBox="0 0 120 12" fill="none">
        <path
          d="M2 7C20 2 38 11 58 6C78 1 98 10 118 5"
          stroke={stroke}
          strokeOpacity="0.35"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      <Doodle kind="paw" tone={tone} className="h-6 w-6 opacity-80" />
      <svg className="h-3 w-28" viewBox="0 0 120 12" fill="none">
        <path
          d="M2 5C22 10 42 1 62 6C82 11 100 2 118 7"
          stroke={stroke}
          strokeOpacity="0.35"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
