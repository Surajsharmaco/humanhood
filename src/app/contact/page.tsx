import React from "react";
import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { ORGANISATION_CONFIG } from "@/config/organisation";
import { ContactForm } from "@/components/forms/ContactForm";
import { Doodle } from "@/components/doodles/DoodleIllustrations";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Reach out to HUMANHOOD for collaborations, volunteering, animal welfare guidance, or general enquiries at help.humanhood@gmail.com.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const email = ORGANISATION_CONFIG.contact.email.value;

  return (
    <section className="bg-[#F8F5FA] pb-20 pt-28 sm:pb-24 sm:pt-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#7500B8]">
                Contact HUMANHOOD
              </span>
              <Doodle kind="smile" tone="purple" className="h-7 w-7" />
            </div>

            <h1 className="mt-3 font-[family-name:var(--font-heading)] text-[32px] font-extrabold leading-[1.1] text-[#100D14] sm:text-[44px] lg:text-[48px]">
              Let&apos;s Make Something Good Happen.
            </h1>

            <p className="mt-4 text-justify text-[15.5px] leading-[1.7] text-[#5B5263] sm:text-[17px]">
              Whether you have a question about volunteering, animal care, or
              collaborating with HUMANHOOD, send us a message using the form or
              write directly to our official email.
            </p>

            {/* Official Email Only */}
            <div className="mt-8 rounded-3xl border border-[#E9E1EF] bg-white p-6 shadow-xs sm:p-7">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F0E3FF] text-[#7500B8]">
                  <Mail className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#746B7B]">
                    Official Email
                  </p>
                  <a
                    href={`mailto:${email}`}
                    className="mt-0.5 block truncate font-[family-name:var(--font-heading)] text-[17px] font-extrabold text-[#100D14] transition-colors hover:text-[#A100E8] sm:text-[19px]"
                  >
                    {email}
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}
