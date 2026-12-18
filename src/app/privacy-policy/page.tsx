import React from "react";
import type { Metadata } from "next";
import { ORGANISATION_CONFIG } from "@/config/organisation";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How HUMANHOOD collects, protects, and handles personal information responsibly.",
  alternates: { canonical: "/privacy-policy" },
};

export default function PrivacyPolicyPage() {
  return (
    <article className="bg-white pb-20 pt-28 sm:pb-24 sm:pt-32">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <span className="rounded-full bg-[#F0E3FF] px-3.5 py-1 text-xs font-bold text-[#7500B8]">
          Legal & Trust
        </span>
        <h1 className="mt-4 font-[family-name:var(--font-heading)] text-4xl font-extrabold text-[#100D14]">
          Privacy Policy
        </h1>
        <p className="mt-3 text-sm text-[#746B7B]">
          Effective date: Configurable upon official launch · Entity:{" "}
          {ORGANISATION_CONFIG.legal.entityTypePlaceholder}
        </p>

        <div className="mt-10 space-y-8 text-[15.5px] leading-relaxed text-[#746B7B]">
          <section>
            <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold text-[#100D14]">
              1. Information We Collect
            </h2>
            <p className="mt-2">
              We collect only the information you voluntarily provide through
              our donation, volunteer application, contact, and newsletter forms
              (such as your name, email address, mobile number, city, and form
              responses). We do not sell, rent, or trade donor or volunteer data
              with third parties.
            </p>
          </section>

          <section>
            <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold text-[#100D14]">
              2. Payment Security
            </h2>
            <p className="mt-2">
              Online payments are architected for Razorpay with server-side
              order creation and cryptographic signature verification. Card,
              UPI, or banking credentials are never stored on HUMANHOOD servers.
            </p>
          </section>

          <section>
            <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold text-[#100D14]">
              3. How We Use Information
            </h2>
            <p className="mt-2">
              Your details are used solely to issue donation acknowledgements,
              review volunteer applications, respond to contact enquiries, and
              send opted-in community dispatches.
            </p>
          </section>

          <section>
            <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold text-[#100D14]">
              4. Your Rights & Contact
            </h2>
            <p className="mt-2">
              You may request access, correction, or deletion of your personal
              data at any time via our official contact channel:{" "}
              {ORGANISATION_CONFIG.contact.email.isConfigured
                ? ORGANISATION_CONFIG.contact.email.value
                : ORGANISATION_CONFIG.contact.email.placeholderLabel}
              .
            </p>
          </section>
        </div>
      </div>
    </article>
  );
}
