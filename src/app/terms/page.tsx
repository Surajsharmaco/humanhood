import React from "react";
import type { Metadata } from "next";
import { ORGANISATION_CONFIG } from "@/config/organisation";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description: "Terms governing the use of the HUMANHOOD website, volunteer forms, and campaigns.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <article className="bg-white pb-20 pt-28 sm:pb-24 sm:pt-32">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <span className="rounded-full bg-[#F0E3FF] px-3.5 py-1 text-xs font-bold text-[#7500B8]">
          Legal & Trust
        </span>
        <h1 className="mt-4 font-[family-name:var(--font-heading)] text-4xl font-extrabold text-[#100D14]">
          Terms and Conditions
        </h1>
        <p className="mt-3 text-sm text-[#746B7B]">
          Entity: {ORGANISATION_CONFIG.legal.entityTypePlaceholder}
        </p>

        <div className="mt-10 space-y-8 text-[15.5px] leading-relaxed text-[#746B7B]">
          <section>
            <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold text-[#100D14]">
              1. Acceptance of Terms
            </h2>
            <p className="mt-2">
              By accessing or using the HUMANHOOD website, you agree to comply
              with these Terms and Conditions and applicable laws of India.
            </p>
          </section>

          <section>
            <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold text-[#100D14]">
              2. Demonstration & Configurable Content
            </h2>
            <p className="mt-2">
              Campaigns or placeholder fields explicitly marked as demonstration
              layouts or pending verification are illustrative previews and do
              not constitute active financial solicitations or verified impact
              claims until formally published by HUMANHOOD.
            </p>
          </section>

          <section>
            <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold text-[#100D14]">
              3. Volunteer Participation
            </h2>
            <p className="mt-2">
              Submitting a volunteer application places your submission in a
              coordinator review queue. Onboarding is subject to review, safety
              guidelines, and local operational suitability.
            </p>
          </section>

          <section>
            <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold text-[#100D14]">
              4. Intellectual Property
            </h2>
            <p className="mt-2">
              All HUMANHOOD brand marks, editorial illustrations, and written
              materials belong to HUMANHOOD and may not be misused or
              misrepresented for unauthorised fundraising.
            </p>
          </section>
        </div>
      </div>
    </article>
  );
}
