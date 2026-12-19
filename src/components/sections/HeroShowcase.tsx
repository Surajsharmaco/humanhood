"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Heart, Pause, Play } from "lucide-react";
import { ORGANISATION_CONFIG } from "@/config/organisation";
import { cn } from "@/lib/utils";

interface HeroMediaSlide {
  id: string;
  label: string;
  image: string;
  alt: string;
  videoSrc?: string;
}

const HERO_SLIDES: HeroMediaSlide[] = [
  {
    id: "dogs",
    label: "Street Dogs",
    image: "/images/real-street-dog.jpg",
    alt: "Real Indian pariah street dog standing on sandy ground",
  },
  {
    id: "cows",
    label: "Delhi Street Cow",
    image: "/images/real-cow-dog-delhi.jpg",
    alt: "Real street cow and stray dog searching for food beside Delhi traffic",
  },
  {
    id: "elders",
    label: "Elders in Need",
    image: "/images/real-elder-india.jpg",
    alt: "Real rural Indian elderly man holding his walking stick",
  },
  {
    id: "children",
    label: "Children",
    image: "/images/real-children.jpg",
    alt: "Real rural Indian school children waving joyfully on their way to school",
  },
  {
    id: "puppies",
    label: "Mother & Puppies",
    image: "/images/real-puppy-mother.jpg",
    alt: "Real Indian street mother dog feeding her young puppies",
  },
];

export function HeroShowcase() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [prevIdx, setPrevIdx] = useState<number | null>(null);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setActiveIdx((current) => {
        setPrevIdx(current);
        return (current + 1) % HERO_SLIDES.length;
      });
    }, 5200);
    return () => clearInterval(timer);
  }, [playing]);

  function selectSlide(idx: number) {
    if (idx === activeIdx) return;
    setPrevIdx(activeIdx);
    setActiveIdx(idx);
  }

  function openQuestion() {
    window.dispatchEvent(new CustomEvent("humanhood:open-question"));
  }

  return (
    <section className="relative flex min-h-[600px] flex-col justify-between overflow-hidden bg-[#100D14] pt-22 text-white sm:min-h-[680px] sm:pt-24 lg:min-h-[88vh]">
      {/* Fast GPU crossfade backdrop (mounts active + leaving + next preloaded slide only) */}
      <div className="absolute inset-0 z-0">
        {HERO_SLIDES.map((slide, idx) => {
          const isCurrent = idx === activeIdx;
          const isLeaving = idx === prevIdx && !isCurrent;
          const isNext = idx === (activeIdx + 1) % HERO_SLIDES.length;
          if (!isCurrent && !isLeaving && !isNext) {
            return null;
          }

          return (
            <div
              key={slide.id}
              aria-hidden={!isCurrent}
              style={{
                zIndex: isCurrent ? 2 : isLeaving ? 1 : 0,
                transition:
                  "opacity 1200ms cubic-bezier(0.4, 0, 0.2, 1), transform 6000ms cubic-bezier(0.22, 1, 0.36, 1)",
                transform: isCurrent
                  ? playing
                    ? "scale(1.06)"
                    : "scale(1.02)"
                  : isLeaving
                    ? "scale(1.06)"
                    : "scale(1)",
              }}
              className={cn(
                "absolute inset-0",
                isCurrent ? "opacity-100" : "opacity-0"
              )}
            >
              {slide.videoSrc ? (
                <video
                  src={slide.videoSrc}
                  poster={slide.image}
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="h-full w-full object-cover"
                />
              ) : (
                <Image
                  src={slide.image}
                  alt={slide.alt}
                  fill
                  quality={75}
                  priority={idx === 0}
                  sizes="100vw"
                  className="object-cover object-center"
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Gradient & Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background:
            "linear-gradient(180deg, rgba(16,13,20,0.74) 0%, rgba(16,13,20,0.54) 45%, rgba(16,13,20,0.92) 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background:
            "radial-gradient(ellipse at 50% 45%, rgba(117,0,184,0.20) 0%, rgba(16,13,20,0.18) 45%, rgba(16,13,20,0.84) 100%)",
        }}
      />

      <div className="relative z-20 h-2 sm:h-6" />

      {/* Center-Aligned Standard Responsive Copy */}
      <div className="relative z-20 mx-auto w-full max-w-4xl px-4 py-8 text-center sm:px-6 sm:py-12 lg:px-8">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#F0E3FF]/90 sm:text-[13px]">
          {ORGANISATION_CONFIG.tagline}
        </p>

        <h1 className="mt-4 font-[family-name:var(--font-heading)] text-[34px] font-extrabold leading-[1.08] tracking-[-0.03em] text-white sm:mt-5 sm:text-[52px] lg:text-[68px]">
          Make The World
          <br />A Little More{" "}
          <span className="text-[#E2B6FF]">Human.</span>
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-[15.5px] leading-[1.7] text-white/85 sm:mt-6 sm:text-[18px]">
          From starving street dogs and injured cows to underprivileged children
          and unhoused elders—humanity is not just who we are. It is what we
          do.
        </p>

        <p className="mt-3.5 font-[family-name:var(--font-hand)] text-[24px] font-bold text-[#F0E3FF] sm:text-[28px]">
          {ORGANISATION_CONFIG.heroQuote}
        </p>

        <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:mt-9 sm:flex-row sm:items-center sm:gap-4">
          <Link
            href="/donate"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#A100E8] px-7 text-[15px] font-bold text-white transition-colors hover:bg-[#7500B8] sm:h-13 sm:px-8 sm:text-[15.5px]"
          >
            <Heart className="h-4 w-4 fill-current" />
            <span>Donate Now</span>
          </Link>
          <Link
            href="/volunteer"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/40 bg-white/10 px-7 text-[15px] font-bold text-white backdrop-blur-md transition-colors hover:bg-white hover:text-[#100D14] sm:h-13 sm:text-[15.5px]"
          >
            <span>Become a Volunteer</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-5">
          <button
            type="button"
            onClick={openQuestion}
            className="min-h-[36px] text-xs font-bold uppercase tracking-[0.16em] text-white/70 underline underline-offset-4 transition-colors hover:text-white"
          >
            Replay Opening Question
          </button>
        </div>
      </div>

      {/* Bottom Slide Controls */}
      <div className="relative z-20 mx-auto flex w-full max-w-5xl flex-wrap items-center justify-center gap-1.5 px-4 pb-6 sm:gap-2.5 sm:pb-8">
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? "Pause background slideshow" : "Play background slideshow"}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white/90 backdrop-blur-md transition-colors hover:border-white hover:bg-white/20"
        >
          {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
        </button>

        {HERO_SLIDES.map((slide, idx) => {
          const isCurrent = idx === activeIdx;
          return (
            <button
              key={slide.id}
              type="button"
              onClick={() => selectSlide(idx)}
              className={cn(
                "min-h-[36px] rounded-full border px-3 py-1.5 text-[11.5px] font-bold backdrop-blur-md transition-all duration-300 sm:px-4 sm:text-xs",
                isCurrent
                  ? "border-white/80 bg-white text-[#100D14]"
                  : "border-white/20 bg-white/10 text-white/80 hover:border-white/50 hover:text-white"
              )}
            >
              {slide.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}
