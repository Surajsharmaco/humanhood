import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Doodle } from "@/components/doodles/DoodleIllustrations";

export default function NotFound() {
  return (
    <section className="bg-[#F8F5FA] py-24 sm:py-32">
      <div className="mx-auto max-w-xl px-4 text-center">
        <div className="mx-auto flex justify-center gap-3">
          <Doodle kind="dog" tone="purple" className="h-14 w-14 -rotate-6" />
          <Doodle kind="paw" tone="lavender" className="h-12 w-12 rotate-12" />
        </div>
        <span className="mt-6 inline-block rounded-full bg-[#F0E3FF] px-3.5 py-1 text-xs font-bold text-[#7500B8]">
          404 · Page Not Found
        </span>
        <h1 className="mt-4 font-[family-name:var(--font-heading)] text-4xl font-extrabold text-[#100D14]">
          This Path Wandered Off.
        </h1>
        <p className="mt-3 text-[16px] leading-relaxed text-[#746B7B]">
          The page you are looking for does not exist or may have moved. Let us
          guide you back to HUMANHOOD.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link
            href="/"
            className="inline-flex h-12 items-center gap-2 rounded-full bg-[#A100E8] px-6 text-sm font-bold text-white hover:bg-[#7500B8]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>
          <Link
            href="/donate"
            className="inline-flex h-12 items-center rounded-full border border-[#E9E1EF] bg-white px-6 text-sm font-bold text-[#100D14] hover:border-[#A100E8]"
          >
            Donate Now
          </Link>
        </div>
      </div>
    </section>
  );
}
