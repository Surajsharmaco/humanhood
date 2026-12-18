"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Loader2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export const VOLUNTEER_INTEREST_OPTIONS = [
  "Animal Care & Feeding",
  "Animal Rescue Assistance",
  "Community Support",
  "Food Distribution",
  "Fundraising & Outreach",
  "Social Media & Content",
  "Photography & Videography",
  "Event Management",
  "Operations & Administration",
] as const;

const AVAILABILITY_OPTIONS = [
  "Weekends (2–4 hours)",
  "Weekdays (Morning / Evening)",
  "Flexible / Project-Based",
  "Remote / Digital Support",
  "Emergency On-Call (Local)",
] as const;

export function VolunteerForm() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [city, setCity] = useState("");
  const [age, setAge] = useState("");
  const [occupation, setOccupation] = useState("");
  const [interests, setInterests] = useState<string[]>([
    "Animal Care & Feeding",
  ]);
  const [skills, setSkills] = useState("");
  const [availability, setAvailability] = useState<string>(
    AVAILABILITY_OPTIONS[0]
  );
  const [motivation, setMotivation] = useState("");
  const [consentAccepted, setConsentAccepted] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  function toggleInterest(item: string) {
    setInterests((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (interests.length === 0) {
      setError("Please select at least one area of interest.");
      return;
    }
    if (!consentAccepted) {
      setError("Please accept the privacy consent to submit your application.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/volunteers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          mobile: mobile.trim(),
          city: city.trim(),
          age: Number(age),
          occupation: occupation.trim(),
          interests,
          skills: skills.trim(),
          availability,
          motivation: motivation.trim(),
          consentAccepted,
        }),
      });

      const data = (await res.json()) as {
        applicationRef?: string;
        error?: string;
      };

      if (!res.ok) {
        setError(data.error || "Please review the highlighted fields.");
        return;
      }

      setSubmittedRef(data.applicationRef || "SUBMITTED");
    } catch {
      setError("Unable to submit right now. Please try again shortly.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedRef) {
    return (
      <div className="rounded-3xl border border-[#E9E1EF] bg-white p-8 text-center shadow-[0_24px_60px_rgba(16,13,20,0.06)] sm:p-12">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F0E3FF] text-[#7500B8]">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h3 className="mt-5 font-[family-name:var(--font-heading)] text-3xl font-extrabold text-[#100D14]">
          Application Received for Review
        </h3>
        <p className="mx-auto mt-3 max-w-lg text-[16px] leading-relaxed text-[#746B7B]">
          Thank you for stepping forward with HUMANHOOD. Your application has
          been recorded with reference{" "}
          <strong className="text-[#7500B8]">{submittedRef}</strong> and is
          now in our review queue.
        </p>
        <p className="mx-auto mt-3 max-w-lg text-sm text-[#746B7B]">
          Our volunteer coordinators carefully review every submission before
          onboarding or assigning field responsibilities. We will reach out
          when your interests align with active local needs.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmittedRef(null);
            setFullName("");
            setEmail("");
            setMobile("");
            setCity("");
            setAge("");
            setOccupation("");
            setSkills("");
            setMotivation("");
            setConsentAccepted(false);
          }}
          className="mt-7 inline-flex items-center justify-center rounded-full border border-[#E9E1EF] bg-[#F8F5FA] px-6 py-3 text-sm font-bold text-[#100D14] hover:border-[#A100E8]"
        >
          Submit Another Application
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-6 rounded-3xl border border-[#E9E1EF] bg-white p-6 shadow-[0_24px_60px_rgba(16,13,20,0.06)] sm:p-10"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="vol-name"
            className="block text-sm font-bold text-[#100D14]"
          >
            Full Name <span className="text-[#A100E8]">*</span>
          </label>
          <input
            id="vol-name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            className="mt-1.5 h-12 w-full rounded-xl border border-[#E9E1EF] bg-[#F8F5FA] px-4 text-[15px] focus:border-[#A100E8] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="vol-email"
            className="block text-sm font-bold text-[#100D14]"
          >
            Email <span className="text-[#A100E8]">*</span>
          </label>
          <input
            id="vol-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-1.5 h-12 w-full rounded-xl border border-[#E9E1EF] bg-[#F8F5FA] px-4 text-[15px] focus:border-[#A100E8] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="vol-mobile"
            className="block text-sm font-bold text-[#100D14]"
          >
            Mobile Number <span className="text-[#A100E8]">*</span>
          </label>
          <input
            id="vol-mobile"
            type="tel"
            required
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            placeholder="+91 98XXXXXXXX"
            className="mt-1.5 h-12 w-full rounded-xl border border-[#E9E1EF] bg-[#F8F5FA] px-4 text-[15px] focus:border-[#A100E8] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="vol-city"
            className="block text-sm font-bold text-[#100D14]"
          >
            City <span className="text-[#A100E8]">*</span>
          </label>
          <input
            id="vol-city"
            type="text"
            required
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="e.g. Bengaluru, Mumbai, Delhi"
            className="mt-1.5 h-12 w-full rounded-xl border border-[#E9E1EF] bg-[#F8F5FA] px-4 text-[15px] focus:border-[#A100E8] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="vol-age"
            className="block text-sm font-bold text-[#100D14]"
          >
            Age <span className="text-[#A100E8]">*</span>
          </label>
          <input
            id="vol-age"
            type="number"
            min={16}
            max={95}
            required
            value={age}
            onChange={(e) => setAge(e.target.value)}
            placeholder="18+"
            className="mt-1.5 h-12 w-full rounded-xl border border-[#E9E1EF] bg-[#F8F5FA] px-4 text-[15px] focus:border-[#A100E8] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="vol-occupation"
            className="block text-sm font-bold text-[#100D14]"
          >
            Occupation <span className="text-[#A100E8]">*</span>
          </label>
          <input
            id="vol-occupation"
            type="text"
            required
            value={occupation}
            onChange={(e) => setOccupation(e.target.value)}
            placeholder="Student, Designer, Veterinarian, etc."
            className="mt-1.5 h-12 w-full rounded-xl border border-[#E9E1EF] bg-[#F8F5FA] px-4 text-[15px] focus:border-[#A100E8] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Multi-select Areas of Interest */}
      <div>
        <span className="block text-sm font-bold text-[#100D14]">
          Areas of Interest (Select one or more){" "}
          <span className="text-[#A100E8]">*</span>
        </span>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {VOLUNTEER_INTEREST_OPTIONS.map((option) => {
            const selected = interests.includes(option);
            return (
              <button
                key={option}
                type="button"
                onClick={() => toggleInterest(option)}
                aria-pressed={selected}
                className={cn(
                  "rounded-full border px-4 py-2 text-xs font-bold transition-all sm:text-[13px]",
                  selected
                    ? "border-[#A100E8] bg-[#A100E8] text-white"
                    : "border-[#E9E1EF] bg-[#F8F5FA] text-[#100D14] hover:border-[#A100E8]/60"
                )}
              >
                {option}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="vol-skills"
            className="block text-sm font-bold text-[#100D14]"
          >
            Relevant Skills or Experience
          </label>
          <input
            id="vol-skills"
            type="text"
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
            placeholder="First aid, driving, video editing, coordination..."
            className="mt-1.5 h-12 w-full rounded-xl border border-[#E9E1EF] bg-[#F8F5FA] px-4 text-[15px] focus:border-[#A100E8] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="vol-availability"
            className="block text-sm font-bold text-[#100D14]"
          >
            Availability <span className="text-[#A100E8]">*</span>
          </label>
          <select
            id="vol-availability"
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            className="mt-1.5 h-12 w-full rounded-xl border border-[#E9E1EF] bg-[#F8F5FA] px-4 text-[15px] focus:border-[#A100E8] focus:bg-white focus:outline-none"
          >
            {AVAILABILITY_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="vol-motivation"
          className="block text-sm font-bold text-[#100D14]"
        >
          Why would you like to volunteer with HUMANHOOD?{" "}
          <span className="text-[#A100E8]">*</span>
        </label>
        <textarea
          id="vol-motivation"
          rows={4}
          required
          value={motivation}
          onChange={(e) => setMotivation(e.target.value)}
          placeholder="Tell us what inspires you and how you hope to contribute..."
          className="mt-1.5 w-full rounded-xl border border-[#E9E1EF] bg-[#F8F5FA] px-4 py-3 text-[15px] focus:border-[#A100E8] focus:bg-white focus:outline-none"
        />
      </div>

      <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-[#E9E1EF] bg-[#F8F5FA] p-4">
        <input
          type="checkbox"
          checked={consentAccepted}
          onChange={(e) => setConsentAccepted(e.target.checked)}
          className="mt-0.5 h-5 w-5 shrink-0 accent-[#A100E8]"
        />
        <span className="text-xs leading-relaxed text-[#746B7B]">
          I consent to HUMANHOOD storing and reviewing my application details
          in accordance with the{" "}
          <Link
            href="/privacy-policy"
            className="font-semibold text-[#7500B8] underline"
          >
            Privacy Policy
          </Link>
          . I understand submitting this form begins a review process and does
          not guarantee immediate onboarding.
        </span>
      </label>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[#A100E8] px-8 text-[16px] font-bold text-white shadow-[0_10px_28px_rgba(161,0,232,0.25)] transition-all hover:bg-[#7500B8] disabled:opacity-60"
      >
        {submitting ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Submitting Application...</span>
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            <span>Join the HUMANHOOD Community</span>
          </>
        )}
      </button>
    </form>
  );
}
