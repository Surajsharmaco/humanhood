"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, RotateCcw, Sparkles, X } from "lucide-react";
import { Doodle } from "@/components/doodles/DoodleIllustrations";

type AnswerState = "unanswered" | "yes" | "no";

/**
 * Framed dark editorial dialog card over a softly blurred background website:
 * 1. Displays after ~1.1s so the visitor sees the live site first.
 * 2. Presents a bold Title Card ("A Moment of Truth" + "Did you have your food yesterday?").
 * 3. On "Yes", reveals a real Indian street dog looking directly toward a dialogue bubble card.
 */
export function OpeningQuestionOverlay() {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [answer, setAnswer] = useState<AnswerState>("unanswered");

  useEffect(() => {
    const showTimer = setTimeout(() => {
      setMounted(true);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setVisible(true));
      });
    }, 1100);

    const onReplay = () => {
      setAnswer("unanswered");
      setMounted(true);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setVisible(true));
      });
    };

    window.addEventListener("humanhood:open-question", onReplay);
    return () => {
      clearTimeout(showTimer);
      window.removeEventListener("humanhood:open-question", onReplay);
    };
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        dismissOverlay();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mounted]);

  function dismissOverlay() {
    setVisible(false);
    setTimeout(() => {
      setMounted(false);
    }, 280);
  }

  if (!mounted) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="opening-food-question"
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#100D14]/78 p-4 backdrop-blur-md transition-opacity duration-300 sm:p-6 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      {/* Framed Editorial Dialog Card */}
      <div
        className={`relative my-auto w-full max-w-4xl overflow-hidden rounded-[28px] border border-white/15 bg-[#19131F] text-white shadow-[0_32px_90px_rgba(0,0,0,0.65)] transition-transform duration-300 sm:rounded-[34px] ${
          visible ? "scale-100 translate-y-0" : "scale-95 translate-y-4"
        }`}
      >
        {/* Subtle ambient purple radial glow inside card */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-56 w-[440px] -translate-x-1/2 rounded-full bg-[#A100E8]/20 blur-3xl"
        />

        {/* Card Header Bar */}
        <div className="relative z-10 flex items-center justify-between border-b border-white/10 bg-[#100D14]/55 px-5 py-3.5 sm:px-8">
          <div className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#B52AFF]" />
            <span className="font-[family-name:var(--font-heading)] text-xs font-extrabold uppercase tracking-[0.2em] text-white">
              HUMANHOOD
            </span>
          </div>
          <button
            type="button"
            onClick={dismissOverlay}
            aria-label="Skip to website"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 text-xs font-bold text-white/80 transition-colors hover:bg-white/15 hover:text-white"
          >
            <span>Enter website</span>
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Card Stage */}
        <div className="relative z-10 px-5 py-7 sm:px-10 sm:py-10">
          {/* Corner editorial doodles */}
          <div className="pointer-events-none absolute left-4 top-4 opacity-20">
            <Doodle kind="paw" tone="white" className="h-8 w-8 -rotate-12" />
          </div>
          <div className="pointer-events-none absolute right-5 top-5 opacity-20">
            <Doodle kind="heart" tone="lavender" className="h-7 w-7 rotate-12" />
          </div>

          {answer === "unanswered" ? (
            <div className="mx-auto max-w-2xl text-center">
              {/* Pill Eyebrow */}
              <span className="inline-flex items-center gap-2 rounded-full border border-[#B52AFF]/40 bg-[#A100E8]/20 px-4 py-1 text-xs font-bold tracking-wide text-[#F0E3FF]">
                <Sparkles className="h-3.5 w-3.5 text-[#B52AFF]" />
                <span>A Moment of Truth</span>
              </span>

              {/* Framed Title Card Box */}
              <div className="mt-5 rounded-2xl border border-white/12 bg-[#100D14]/80 px-5 py-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] sm:px-9 sm:py-9">
                <h2
                  id="opening-food-question"
                  className="font-[family-name:var(--font-heading)] text-[30px] font-extrabold leading-[1.12] tracking-[-0.03em] text-white sm:text-[46px] lg:text-[52px]"
                >
                  Did you have your{" "}
                  <span className="relative inline-block text-[#C97BFF]">
                    food
                    <svg
                      viewBox="0 0 180 14"
                      fill="none"
                      className="absolute -bottom-1 left-0 w-full"
                      aria-hidden="true"
                    >
                      <path
                        d="M3 10C48 3 125 3 177 9"
                        stroke="#B52AFF"
                        strokeWidth="4"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>{" "}
                  yesterday?
                </h2>

                <p className="mx-auto mt-4 max-w-md text-[14.5px] leading-relaxed text-white/70 sm:text-[15.5px]">
                  Pause for one honest second before stepping inside HUMANHOOD.
                </p>
              </div>

              {/* Action Pill Buttons */}
              <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
                <button
                  type="button"
                  onClick={() => setAnswer("yes")}
                  className="inline-flex h-12 w-full max-w-[240px] items-center justify-center rounded-full bg-[#A100E8] px-9 text-[15.5px] font-bold text-white shadow-[0_12px_32px_rgba(161,0,232,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#B52AFF] sm:w-auto sm:min-w-[165px]"
                >
                  Yes, I did
                </button>
                <button
                  type="button"
                  onClick={() => setAnswer("no")}
                  className="inline-flex h-12 w-full max-w-[240px] items-center justify-center rounded-full border border-white/25 bg-white/5 px-9 text-[15.5px] font-bold text-white transition-all duration-200 hover:-translate-y-0.5 hover:border-white hover:bg-white hover:text-[#100D14] sm:w-auto sm:min-w-[165px]"
                >
                  No, I didn&apos;t
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-8">
              {/* LEFT: Real Indian street dog looking directly right toward the dialogue box */}
              <div className="flex justify-center lg:col-span-5 lg:justify-end">
                <div className="dog-rise relative aspect-[4/3.6] w-full max-w-[250px] overflow-hidden rounded-2xl border-2 border-[#B52AFF]/50 shadow-[0_20px_50px_rgba(0,0,0,0.45)] sm:aspect-[4/4] sm:max-w-[300px]">
                  <Image
                    src="/images/real-street-dog.jpg"
                    alt="Indian pariah street dog looking toward the dialogue box"
                    fill
                    quality={75}
                    sizes="(max-width: 640px) 250px, 300px"
                    className="object-cover object-[56%_45%]"
                  />
                </div>
              </div>

              {/* RIGHT: Framed Dialogue Card originating from the dog's face */}
              <div className="lg:col-span-7">
                <div className="cloud-pop relative rounded-2xl border border-[#E9E1EF] bg-white p-5 text-[#100D14] shadow-2xl sm:rounded-3xl sm:p-7">
                  <div
                    className="absolute -top-3 left-1/2 h-5 w-5 -translate-x-1/2 rotate-45 rounded-tl-sm border-l border-t border-[#E9E1EF] bg-white lg:-left-3 lg:top-16 lg:h-6 lg:w-6 lg:translate-x-0 lg:rounded-bl-sm lg:rounded-tl-none lg:border-b lg:border-l lg:border-t-0"
                    aria-hidden="true"
                  />

                  <span className="inline-block rounded-full bg-[#F0E3FF] px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#7500B8]">
                    {answer === "yes" ? "A Voice From The Street" : "We Stand With You"}
                  </span>

                  {answer === "yes" ? (
                    <>
                      <p className="mt-2 font-[family-name:var(--font-heading)] text-3xl font-extrabold tracking-tight text-[#A100E8] sm:text-4xl">
                        “I didn’t.”
                      </p>
                      <p className="mt-2 text-justify font-[family-name:var(--font-heading)] text-[16px] font-bold leading-snug text-[#100D14] sm:text-[20px]">
                        “Be a human being and help us so that we can have food.”
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="mt-2 font-[family-name:var(--font-heading)] text-2xl font-extrabold tracking-tight text-[#7500B8] sm:text-3xl">
                        “No one should sleep hungry.”
                      </p>
                      <p className="mt-2 text-justify text-[15px] font-semibold leading-relaxed text-[#100D14] sm:text-[16.5px]">
                        You are not alone. Let&apos;s build a neighbourhood
                        where both people and street animals look out for one
                        another.
                      </p>
                    </>
                  )}
                </div>

                <div className="mt-6 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                  {answer === "yes" ? (
                    <Link
                      href="/donate?cause=feeding-strays"
                      onClick={dismissOverlay}
                      className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#A100E8] px-7 text-[15px] font-bold text-white shadow-lg transition-colors hover:bg-[#B52AFF]"
                    >
                      <span>Help Feed Them</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  ) : (
                    <Link
                      href="/contact"
                      onClick={dismissOverlay}
                      className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#A100E8] px-7 text-[15px] font-bold text-white shadow-lg transition-colors hover:bg-[#B52AFF]"
                    >
                      <span>Reach Out</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={dismissOverlay}
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 text-[15px] font-bold text-white transition-colors hover:bg-white hover:text-[#100D14]"
                  >
                    <span>Enter website</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setAnswer("unanswered")}
                    className="inline-flex h-11 items-center justify-center gap-1.5 px-2 text-xs font-bold uppercase tracking-wider text-white/65 hover:text-white"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Card Bottom Footer */}
        <div className="relative z-10 flex items-center justify-between gap-4 border-t border-white/10 bg-[#100D14]/45 px-5 py-3 text-xs font-medium text-white/60 sm:px-8">
          <span className="truncate">A Little Kindness. A More Humane World.</span>
          <button
            type="button"
            onClick={dismissOverlay}
            className="shrink-0 font-bold text-[#F0E3FF] underline underline-offset-4 hover:text-white"
          >
            Enter website
          </button>
        </div>
      </div>
    </div>
  );
}
