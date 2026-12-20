"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { Doodle } from "@/components/doodles/DoodleIllustrations";
import { cn } from "@/lib/utils";

const FAQ_ITEMS = [
  {
    q: "What is HUMANHOOD?",
    a: "HUMANHOOD is a social-impact organisation committed to building a more compassionate world, combining dedicated care for street animals (dogs, cats, and urban birds) with practical support for underserved communities.",
  },
  {
    q: "Is HUMANHOOD only an animal rescue organisation?",
    a: "No. While animals receive prominent care and visual storytelling, HUMANHOOD represents kindness and dignity for all living beings, supporting both stray animals and people facing difficult circumstances.",
  },
  {
    q: "Are online donations live right now, and are 80G tax benefits available?",
    a: "The donation architecture is built for Razorpay with server-side order creation and signature verification, currently operating in Test Mode until verified live merchant credentials and webhooks are configured. 80G tax-deduction receipts are NOT claimed or issued unless valid 80G approval is legally active and configured.",
  },
  {
    q: "Why do some impact metrics or campaign totals show 'pending verification'?",
    a: "HUMANHOOD follows strict honesty standards: we never invent statistics, fake beneficiary numbers, or fabricate fundraising totals. Metrics and campaign amounts appear only once verified field records and financial reconciliations are completed.",
  },
  {
    q: "What happens after I submit the volunteer registration form?",
    a: "Your application is saved securely with a unique reference code for our coordinators to review. Submitting the form does not mean automatic acceptance, as we review skills, availability, and local needs before reaching out.",
  },
  {
    q: "Can I contribute without donating money?",
    a: "Yes. Keeping a clean clay or steel water bowl outside your home, feeding street animals responsibly, adopting indie dogs or cats, or volunteering your time and skills are all powerful ways to help.",
  },
] as const;

export default function FaqPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="bg-[#F8F5FA] pb-20 pt-28 sm:pt-32">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#F0E3FF] px-3.5 py-1 text-xs font-bold text-[#7500B8]">
            <span>Frequently Asked Questions</span>
          </div>
          <h1 className="mt-4 font-[family-name:var(--font-heading)] text-4xl font-extrabold text-[#100D14] sm:text-5xl">
            Honest Answers, Clearly Shared.
          </h1>
          <p className="mt-3 text-[17px] text-[#746B7B]">
            Everything you might want to know about HUMANHOOD, donations,
            volunteering, and our transparency standards.
          </p>
        </div>

        <div className="mt-12 space-y-3.5">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.q}
                className="overflow-hidden rounded-2xl border border-[#E9E1EF] bg-white"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left font-[family-name:var(--font-heading)] text-lg font-bold text-[#100D14] transition-colors hover:bg-[#F8F5FA]"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={cn(
                      "h-5 w-5 shrink-0 text-[#7500B8] transition-transform duration-200",
                      isOpen && "rotate-180"
                    )}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-[#E9E1EF] px-6 py-5 text-[15.5px] leading-relaxed text-[#746B7B]">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 rounded-3xl border border-[#E9E1EF] bg-white p-7 sm:flex-row">
          <div className="flex items-center gap-4">
            <Doodle kind="heart" tone="purple" className="h-10 w-10" />
            <div>
              <h2 className="font-[family-name:var(--font-heading)] text-lg font-bold text-[#100D14]">
                Still have a question?
              </h2>
              <p className="text-sm text-[#746B7B]">
                Reach out to our team directly via the contact page.
              </p>
            </div>
          </div>
          <Link
            href="/contact"
            className="rounded-full bg-[#A100E8] px-6 py-3 text-sm font-bold text-white hover:bg-[#7500B8]"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </section>
  );
}
