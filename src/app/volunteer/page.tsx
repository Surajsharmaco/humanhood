import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { VolunteerForm } from "@/components/forms/VolunteerForm";
import { Doodle, type DoodleKind } from "@/components/doodles/DoodleIllustrations";
import { AnimalDoodleBackdrop } from "@/components/doodles/AnimalDoodleBackdrop";

export const metadata: Metadata = {
  title: "Volunteer",
  description:
    "Join the HUMANHOOD community as a volunteer across animal care, rescue assistance, community support, food distribution, and creative storytelling.",
  alternates: { canonical: "/volunteer" },
};

const OPPORTUNITIES: Array<{
  title: string;
  description: string;
  doodle: DoodleKind;
}> = [
  {
    title: "Animal Care & Feeding",
    description:
      "Maintain clean, consistent feeding and water points for community dogs, cats, and urban birds.",
    doodle: "bowl",
  },
  {
    title: "Animal Rescue Assistance",
    description:
      "Support calm on-ground coordination, safe transport to veterinary clinics, and post-care monitoring.",
    doodle: "paw",
  },
  {
    title: "Community Support",
    description:
      "Listen, coordinate, and assist underserved households with dignity-first neighbourhood outreach.",
    doodle: "hands",
  },
  {
    title: "Food Distribution",
    description:
      "Pack and distribute staple dry rations, clean drinking water, and seasonal essentials responsibly.",
    doodle: "house",
  },
  {
    title: "Fundraising & Outreach",
    description:
      "Engage local circles, campuses, and workplaces to support verified community initiatives.",
    doodle: "heart",
  },
  {
    title: "Social Media & Content",
    description:
      "Craft empathetic awareness stories, educational posts, and truthful campaign updates.",
    doodle: "smile",
  },
  {
    title: "Photography & Videography",
    description:
      "Document animals, volunteers, and community moments respectfully with natural storytelling.",
    doodle: "bird",
  },
  {
    title: "Event Management",
    description:
      "Help organise adoption awareness sessions, neighbourhood feeding drives, and workshops.",
    doodle: "flower",
  },
  {
    title: "Operations & Administration",
    description:
      "Keep volunteer rosters, supply inventories, and transparency documentation smoothly organised.",
    doodle: "star",
  },
];

export default function VolunteerPage() {
  return (
    <>
      <section className="relative overflow-hidden bg-[#A100E8] pb-20 pt-28 text-white sm:pt-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold text-[#F0E3FF]">
                Join Our Community
              </span>
              <h1 className="mt-4 font-[family-name:var(--font-heading)] text-4xl font-extrabold leading-[1.06] sm:text-5xl lg:text-[58px]">
                Be The Reason Someone Smiles Today.
              </h1>
              <p className="mt-5 text-[18px] leading-relaxed text-white/90">
                Change begins when people choose to care. Join HUMANHOOD and
                become part of a community that believes in doing good.
              </p>
              <div className="mt-6 flex items-center gap-3">
                <Doodle kind="hands" tone="white" className="h-9 w-9" />
                <Doodle kind="paw" tone="white" className="h-8 w-8 rotate-12" />
              </div>
            </div>

            <div className="relative aspect-[16/10] overflow-hidden rounded-3xl border-2 border-white/25 shadow-2xl lg:col-span-6">
              <Image
                src="/images/real-feeding-strays.jpg"
                alt="South Indian caregiver feeding street animals"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 9 Volunteer Opportunities */}
      <section className="relative overflow-hidden bg-white py-20">
        <AnimalDoodleBackdrop variant="inner" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="rounded-full bg-[#F0E3FF] px-3.5 py-1 text-xs font-bold text-[#7500B8]">
              Ways to Participate
            </span>
            <h2 className="mt-4 font-[family-name:var(--font-heading)] text-4xl font-extrabold text-[#100D14]">
              Volunteer Opportunities
            </h2>
            <p className="mt-3 text-[17px] text-[#746B7B]">
              Whether you can offer two weekend hours on the street or remote
              creative skills from home, there is a meaningful place for you.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {OPPORTUNITIES.map((opp) => (
              <div
                key={opp.title}
                className="flex flex-col justify-between rounded-3xl border border-[#E9E1EF] bg-[#F8F5FA] p-6 transition-all hover:border-[#A100E8]/45 hover:bg-white hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-4">
                  <h3 className="font-[family-name:var(--font-heading)] text-[20px] font-bold text-[#100D14]">
                    {opp.title}
                  </h3>
                  <Doodle
                    kind={opp.doodle}
                    tone="purple"
                    className="h-9 w-9 shrink-0"
                  />
                </div>
                <p className="mt-3 text-[14.5px] leading-relaxed text-[#746B7B]">
                  {opp.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Volunteer Registration Form */}
      <section
        id="register"
        className="border-t border-[#E9E1EF] bg-[#F8F5FA] py-20"
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <span className="rounded-full bg-[#F0E3FF] px-3.5 py-1 text-xs font-bold text-[#7500B8]">
              Volunteer Registration
            </span>
            <h2 className="mt-4 font-[family-name:var(--font-heading)] text-4xl font-extrabold text-[#100D14]">
              Apply to Volunteer With HUMANHOOD
            </h2>
            <p className="mt-3 text-[16px] text-[#746B7B]">
              Tell us a little about yourself. Every application is reviewed
              thoughtfully by our team before onboarding.
            </p>
          </div>

          <VolunteerForm />
        </div>
      </section>
    </>
  );
}
