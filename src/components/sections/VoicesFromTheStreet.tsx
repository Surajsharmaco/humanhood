import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AnimalDoodleBackdrop } from "@/components/doodles/AnimalDoodleBackdrop";
import { Reveal } from "@/components/ui/Reveal";

interface VoiceCallout {
  id: string;
  speaker: string;
  quote: string;
  ctaLabel: string;
  ctaHref: string;
  image: string;
  imageAlt: string;
  imagePos?: string;
}

const STREET_VOICES: VoiceCallout[] = [
  {
    id: "cow-accident",
    speaker: "Street Cow · Highway Injury",
    quote:
      "“I had an accident. I lost the strength in my legs. Please stop, help me.”",
    ctaLabel: "Help Injured Cows",
    ctaHref: "/donate?cause=cow-care",
    image: "/images/real-cow-street.jpg",
    imageAlt: "Thin white Indian street cow standing beside passing traffic on a Delhi road",
  },
  {
    id: "hungry-dog",
    speaker: "Indie Street Dog · Hunger",
    quote:
      "“I haven't eaten for days. My stomach hurts. Just one bowl of food can save today.”",
    ctaLabel: "Feed a Hungry Dog",
    ctaHref: "/donate?cause=feeding-strays",
    image: "/images/real-cow-dog-delhi.jpg",
    imageAlt: "Stray dog searching for food scraps beside a cow on an Indian city road",
    imagePos: "object-[50%_70%]",
  },
  {
    id: "freezing-puppies",
    speaker: "Mother & Puppies · Winter Cold",
    quote:
      "“My babies are freezing. Two died in the cold, and only two are left. Please save them.”",
    ctaLabel: "Protect Vulnerable Lives",
    ctaHref: "/donate?cause=animal-welfare",
    image: "/images/real-puppy-mother.jpg",
    imageAlt: "Thin Indian mother street dog feeding two young puppies in a courtyard",
  },
  {
    id: "homeless-elder",
    speaker: "Elderly Neighbour · Hardship",
    quote:
      "“Sleeping hungry on bare pavement breaks the body. One warm meal and a blanket mean survival.”",
    ctaLabel: "Share Meals & Warmth",
    ctaHref: "/donate?cause=community-assistance",
    image: "/images/real-elder-india.jpg",
    imageAlt: "Elderly rural Indian man holding a walking stick",
    imagePos: "object-top",
  },
];

export function VoicesFromTheStreet() {
  return (
    <section className="relative overflow-hidden bg-white py-16 sm:py-24">
      <AnimalDoodleBackdrop variant="mission" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#7500B8]">
              Voices From The Street
            </p>
            <h2 className="mt-3 font-[family-name:var(--font-heading)] text-[28px] font-extrabold leading-[1.12] text-[#100D14] sm:text-[40px] lg:text-[46px]">
              If They Could Speak, This Is What They Would Tell Us.
            </h2>
          </div>
        </Reveal>

        {/* Responsive 1 -> 2 -> 4 Column Grid with Justified Speech Copy */}
        <div className="mt-10 grid grid-cols-1 gap-6 sm:mt-14 sm:grid-cols-2 lg:grid-cols-4">
          {STREET_VOICES.map((voice, idx) => (
            <Reveal key={voice.id} delayMs={idx * 70}>
              <article className="group flex h-full flex-col justify-between rounded-[26px] border border-[#E9E1EF] bg-[#F8F5FA]/75 p-3.5 transition-all duration-300 hover:-translate-y-1 hover:border-[#A100E8]/35 hover:bg-white hover:shadow-[0_20px_46px_rgba(16,13,20,0.08)]">
                <div>
                  <div className="relative aspect-[4/3.6] w-full overflow-hidden rounded-[20px] bg-[#EAE2F0] sm:aspect-[4/4.1]">
                    <Image
                      src={voice.image}
                      alt={voice.imageAlt}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className={`object-cover transition-transform duration-700 ease-out group-hover:scale-105 ${
                        voice.imagePos || "object-center"
                      }`}
                    />
                  </div>

                  <div className="relative z-10 mx-1.5 -mt-8 rounded-2xl border border-white/80 bg-white/95 p-4 shadow-[0_12px_30px_rgba(16,13,20,0.08)] backdrop-blur-md">
                    <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#7500B8]">
                      {voice.speaker}
                    </p>
                    <blockquote className="mt-2 text-justify font-[family-name:var(--font-heading)] text-[15px] font-bold leading-snug text-[#100D14]">
                      {voice.quote}
                    </blockquote>
                  </div>
                </div>

                <Link
                  href={voice.ctaHref}
                  className="mx-2.5 mb-1.5 mt-4 inline-flex min-h-[36px] items-center gap-1.5 text-sm font-extrabold text-[#100D14] transition-colors hover:text-[#A100E8]"
                >
                  <span>{voice.ctaLabel}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </article>
            </Reveal>
          ))}
        </div>

        {/* Motivating Human Callout Banner */}
        <Reveal delayMs={100}>
          <div className="mt-12 overflow-hidden rounded-[28px] border border-[#E9E1EF] bg-gradient-to-br from-[#F8F5FA] via-white to-[#F0E3FF]/60 p-6 shadow-[0_18px_44px_rgba(16,13,20,0.05)] sm:mt-16 sm:rounded-[32px] sm:p-10 lg:p-12">
            <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-8">
              <div className="lg:col-span-8">
                <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#7500B8]">
                  A Message To Humanity
                </p>
                <h3 className="mt-2 font-[family-name:var(--font-heading)] text-[22px] font-extrabold leading-tight text-[#100D14] sm:text-[32px] lg:text-[36px]">
                  Humans Were Gifted With Strength, Voice, and Conscience. Be
                  The Kindness They Pray For.
                </h3>
                <p className="mt-3 text-justify text-[15px] leading-[1.7] text-[#5B5263] sm:text-[16px]">
                  Animals and struggling neighbours cannot earn a meal, dial an
                  ambulance, or buy a blanket. True human superiority is shown
                  not by power, but by compassion. Donate, volunteer, and save a
                  life today.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row lg:col-span-4 lg:flex-col lg:items-end">
                <Link
                  href="/donate"
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#A100E8] px-7 text-[15px] font-bold text-white transition-colors hover:bg-[#7500B8] sm:w-auto lg:w-full xl:w-auto"
                >
                  <span>Donate & Show Kindness</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/volunteer"
                  className="inline-flex h-12 w-full items-center justify-center rounded-full border border-[#D9CEE2] bg-white px-7 text-sm font-bold text-[#100D14] transition-colors hover:border-[#A100E8] hover:text-[#7500B8] sm:w-auto lg:w-full xl:w-auto"
                >
                  Become a Volunteer
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
