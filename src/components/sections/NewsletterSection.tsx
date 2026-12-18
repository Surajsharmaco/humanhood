"use client";

import React, { useState } from "react";
import { ArrowRight, CheckCircle2, Lock, Loader2 } from "lucide-react";
import { Doodle } from "@/components/doodles/DoodleIllustrations";

export function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
    "idle"
  );
  const [feedback, setFeedback] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;

    setStatus("loading");
    setFeedback("");

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), consentAccepted: true }),
      });

      const data = (await res.json()) as {
        message?: string;
        error?: string;
        alreadySubscribed?: boolean;
      };

      if (!res.ok) {
        setStatus("error");
        setFeedback(data.error || "Please enter a valid email address.");
        return;
      }

      setStatus("success");
      setFeedback(
        data.message ||
          "Thank you for subscribing to thoughtful HUMANHOOD updates."
      );
      if (!data.alreadySubscribed) {
        setEmail("");
      }
    } catch {
      setStatus("error");
      setFeedback("Unable to connect right now. Please try again shortly.");
    }
  }

  return (
    <section className="relative overflow-hidden border-t border-[#E9E1EF] bg-[#F8F5FA] py-20 sm:py-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl border border-[#E9E1EF] bg-white p-8 shadow-[0_20px_50px_rgba(16,13,20,0.05)] sm:p-12 lg:p-14">
          <div className="pointer-events-none absolute -right-5 -top-6 hidden rotate-12 sm:block">
            <Doodle kind="heart" tone="purple" className="h-14 w-14" animate />
          </div>
          <div className="pointer-events-none absolute -bottom-5 left-8 hidden -rotate-12 sm:block">
            <Doodle kind="paw" tone="lavender" className="h-12 w-12" />
          </div>

          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#7500B8]">
              Community Dispatch
            </p>
            <h2 className="mt-4 font-[family-name:var(--font-heading)] text-3xl font-extrabold text-[#100D14] sm:text-4xl lg:text-[44px] lg:leading-[1.12]">
              Stay Close to the Good.
            </h2>
            <p className="mt-4 text-[17px] leading-relaxed text-[#746B7B]">
              Get stories, updates, and opportunities to make a difference.
            </p>

            <form
              onSubmit={handleSubmit}
              className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
              noValidate
            >
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                disabled={status === "loading"}
                className="h-13 flex-1 rounded-full border border-[#E9E1EF] bg-[#F8F5FA] px-5 text-[15px] text-[#100D14] placeholder:text-[#746B7B]/70 focus:border-[#A100E8] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={status === "loading"}
                className="inline-flex h-13 items-center justify-center gap-2 rounded-full bg-[#A100E8] px-7 text-[15px] font-bold text-white transition-all hover:bg-[#7500B8] disabled:opacity-60"
              >
                {status === "loading" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Subscribing...</span>
                  </>
                ) : (
                  <>
                    <span>Subscribe</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            {status === "success" && (
              <div
                role="status"
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#F0E3FF] px-4 py-2 text-sm font-semibold text-[#7500B8]"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{feedback}</span>
              </div>
            )}

            {status === "error" && (
              <p role="alert" className="mt-3 text-sm font-medium text-red-600">
                {feedback}
              </p>
            )}

            <p className="mt-4 inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#746B7B]">
              <Lock className="h-3.5 w-3.5 text-[#7500B8]" />
              <span>
                No spam, ever. We respect your inbox and you can unsubscribe at
                any time.
              </span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
