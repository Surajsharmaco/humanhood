"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, RotateCcw, Sparkles, X } from "lucide-react";
import { Doodle } from "@/components/doodles/DoodleIllustrations";

type AnswerState = "unanswered" | "yes" | "no";

/**
 * Light frosted-glass editorial overlay with a crisp framed white Title Card:
 * 1. Lets the visitor see the live website first (~1.4s).
 * 2. Softly blurs the background website, presenting a crisp framed question card.
 * 3. On "Yes", reveals a real Indian street dog looking directly right toward
 *    the dialogue speech card with the tail pointing from the dog's face.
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
    }, 1400);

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
    }, 300);
  }

  if (!mounted) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="opening-food-question"
      className={`fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-[#FAF8FB]/84 px-4 py-6 text-[#100D14] backdrop-blur-xl transition-opacity duration-300 sm:px-10 sm:py-8 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      {/* Top Bar */}
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4">
        <span className="font-[family-name:var(--font-heading)] text-xs font-extrabold uppercase tracking-[0.22em] text-[#7500B8]">
          HUMANHOOD
        </span>
        <button
          type="button"
          onClick={dismissOverlay}
          aria-label="Skip to website"
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#E9E1EF] bg-white/90 px-4 text-xs font-bold uppercase tracking-[0.14em] text-[#100D14]/80 shadow-xs transition-colors hover:border-[#A100E8] hover:text-[#100D14]"
        >
          <span>Enter website</span>
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Center Stage */}
      <div className="mx-auto my-auto w-full max-w-5xl py-6">
        {answer === "unanswered" ? (
          <div className="hero-fade-up relative mx-auto max-w-3xl overflow-hidden rounded-[28px] border border-[#E9E1EF] bg-white/95 p-7 text-center shadow-[0_24px_70px_rgba(16,13,20,0.12)] sm:rounded-[34px] sm:p-12">
            {/* Subtle corner editorial doodles */}
            <div className="pointer-events-none absolute -left-3 -top-3 opacity-35">
              <Doodle kind="paw" tone="lavender" className="h-14 w-14 -rotate-12" />
            </div>
            <div className="pointer-events-none absolute -bottom-3 -right-3 opacity-35">
              <Doodle kind="heart" tone="lavender" className="h-14 w-14 rotate-12" />
            </div>

            {/* Title Card Pill Badge */}
            <span className="relative z-10 inline-flex items-center gap-2 rounded-full border border-[#E9E1EF] bg-[#F8F5FA] px-4 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#7500B8]">
              <Sparkles className="h-3.5 w-3.5 text-[#A100E8]" />
              <span>A Moment of Kindness</span>
            </span>

            {/* Framed Inner Title Box */}
            <div className="relative z-10 mt-6 rounded-2xl border border-[#F0E3FF] bg-[#F8F5FA]/70 px-5 py-7 sm:px-9 sm:py-9">
              <h2
                id="opening-food-question"
                className="font-[family-name:var(--font-heading)] text-[30px] font-extrabold leading-[1.12] tracking-[-0.03em] text-[#100D14] sm:text-[48px] lg:text-[56px]"
              >
                Did you have your{" "}
                <span className="relative inline-block text-[#A100E8]">
                  food
                  <svg
                    viewBox="0 0 180 14"
                    fill="none"
                    className="absolute -bottom-1 left-0 w-full"
                    aria-hidden="true"
                  >
                    <path
                      d="M3 10C48 3 125 3 177 9"
                      stroke="#A100E8"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>{" "}
                yesterday?
              </h2>
              <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-[#746B7B] sm:text-[16px]">
                Take one quiet moment before entering HUMANHOOD.
              </p>
            </div>

            <div className="relative z-10 mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
              <button
                type="button"
                onClick={() => setAnswer("yes")}
                className="inline-flex h-12 w-full max-w-[240px] items-center justify-center rounded-full bg-[#100D14] px-8 text-[15.5px] font-bold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#A100E8] sm:h-13 sm:w-auto sm:min-w-[160px]"
              >
                Yes
              </button>
              <button
                type="button"
                onClick={() => setAnswer("no")}
                className="inline-flex h-12 w-full max-w-[240px] items-center justify-center rounded-full border-2 border-[#100D14] bg-white px-8 text-[15.5px] font-bold text-[#100D14] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#100D14] hover:text-white sm:h-13 sm:w-auto sm:min-w-[160px]"
              >
                No
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-8">
            {/* LEFT: Real Indian street dog looking right toward the dialogue box */}
            <div className="flex justify-center lg:col-span-5 lg:justify-end">
              <div className="dog-rise relative aspect-[4/3.6] w-full max-w-[250px] overflow-hidden rounded-[26px] border-4 border-white shadow-[0_20px_50px_rgba(16,13,20,0.16)] sm:aspect-[4/4.1] sm:max-w-[320px]">
                <Image
                  src="/images/real-street-dog.jpg"
                  alt="Indian pariah street dog looking toward the dialogue box"
                  fill
                  quality={75}
                  sizes="(max-width: 640px) 250px, 320px"
                  className="object-cover object-[56%_45%]"
                />
              </div>
            </div>

            {/* RIGHT: Dialogue box originating from the dog's face side */}
            <div className="lg:col-span-7">
              <div className="cloud-pop relative">
                <div className="relative rounded-[24px] border border-[#E9E1EF] bg-white/95 p-5 shadow-[0_20px_50px_rgba(16,13,20,0.12)] sm:rounded-[28px] sm:p-8">
                  <div
                    className="absolute -top-3 left-1/2 h-5 w-5 -translate-x-1/2 rotate-45 rounded-tl-sm border-l border-t border-[#E9E1EF] bg-white lg:-left-3 lg:top-16 lg:h-6 lg:w-6 lg:translate-x-0 lg:rounded-bl-sm lg:rounded-tl-none lg:border-b lg:border-l lg:border-t-0"
                    aria-hidden="true"
                  />

                  {answer === "yes" ? (
                    <>
                      <p className="font-[family-name:var(--font-heading)] text-3xl font-extrabold tracking-tight text-[#A100E8] sm:text-4xl">
                        “I didn’t.”
                      </p>
                      <p className="mt-2.5 text-justify font-[family-name:var(--font-heading)] text-[17px] font-bold leading-snug text-[#100D14] sm:text-[21px]">
                        “Be a human being and help us so that we can have food.”
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-[family-name:var(--font-heading)] text-2xl font-extrabold tracking-tight text-[#7500B8] sm:text-3xl">
                        “No one should sleep hungry.”
                      </p>
                      <p className="mt-2.5 text-justify text-[15.5px] font-semibold leading-relaxed text-[#100D14] sm:text-[17px]">
                        You are not alone. Let&apos;s build a neighbourhood
                        where both people and street animals look out for one
                        another.
                      </p>
                    </>
                  )}
                </div>
              </div>

              <div className="hero-fade-up mt-6 flex flex-col items-stretch gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center lg:justify-start">
                {answer === "yes" ? (
                  <Link
                    href="/donate?cause=feeding-strays"
                    onClick={dismissOverlay}
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#A100E8] px-7 text-[15px] font-bold text-white transition-colors hover:bg-[#7500B8]"
                  >
                    <span>Help Feed Them</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <Link
                    href="/contact"
                    onClick={dismissOverlay}
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#A100E8] px-7 text-[15px] font-bold text-white transition-colors hover:bg-[#7500B8]"
                  >
                    <span>Reach Out</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}

                <button
                  type="button"
                  onClick={dismissOverlay}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[#D9CEE2] bg-white px-6 text-[15px] font-bold text-[#100D14] transition-colors hover:border-[#100D14] hover:bg-[#100D14] hover:text-white"
                >
                  <span>Enter website</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setAnswer("unanswered")}
                  className="inline-flex h-11 items-center justify-center gap-1.5 px-2 text-xs font-bold uppercase tracking-wider text-[#746B7B] hover:text-[#100D14]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Bar */}
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 text-xs font-semibold text-[#746B7B]">
        <span className="truncate">A Little Kindness. A More Humane World.</span>
        <button
          type="button"
          onClick={dismissOverlay}
          className="shrink-0 underline underline-offset-4 hover:text-[#100D14]"
        >
          Enter website
        </button>
      </div>
    </div>
  );
}
