"use client";

import React, { useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reference, setReference] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          mobile: mobile.trim(),
          subject: subject.trim(),
          message: message.trim(),
        }),
      });

      const data = (await res.json()) as { reference?: string; error?: string };
      if (!res.ok) {
        setError(data.error || "Please check all required fields.");
        return;
      }

      setReference(data.reference || "RECEIVED");
      setName("");
      setEmail("");
      setMobile("");
      setSubject("");
      setMessage("");
    } catch {
      setError("Unable to send message right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (reference) {
    return (
      <div className="rounded-3xl border border-[#E9E1EF] bg-white p-8 text-center shadow-[0_20px_50px_rgba(16,13,20,0.06)] sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F0E3FF] text-[#7500B8]">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h3 className="mt-4 font-[family-name:var(--font-heading)] text-2xl font-extrabold text-[#100D14]">
          Message Received
        </h3>
        <p className="mt-2 text-[15px] text-[#746B7B]">
          Thank you for writing to HUMANHOOD. Your reference code is{" "}
          <strong className="text-[#7500B8]">{reference}</strong>.
        </p>
        <button
          type="button"
          onClick={() => setReference(null)}
          className="mt-6 rounded-full border border-[#E9E1EF] bg-[#F8F5FA] px-5 py-2.5 text-sm font-bold text-[#100D14] hover:border-[#A100E8]"
        >
          Send Another Message
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-5 rounded-3xl border border-[#E9E1EF] bg-white p-6 shadow-[0_20px_50px_rgba(16,13,20,0.06)] sm:p-10"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="block text-sm font-bold text-[#100D14]"
          >
            Your Name <span className="text-[#A100E8]">*</span>
          </label>
          <input
            id="contact-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full name"
            className="mt-1.5 h-12 w-full rounded-xl border border-[#E9E1EF] bg-[#F8F5FA] px-4 text-[15px] focus:border-[#A100E8] focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="contact-email"
            className="block text-sm font-bold text-[#100D14]"
          >
            Email Address <span className="text-[#A100E8]">*</span>
          </label>
          <input
            id="contact-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-1.5 h-12 w-full rounded-xl border border-[#E9E1EF] bg-[#F8F5FA] px-4 text-[15px] focus:border-[#A100E8] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-mobile"
            className="block text-sm font-bold text-[#100D14]"
          >
            Mobile Number (Optional)
          </label>
          <input
            id="contact-mobile"
            type="tel"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            placeholder="+91 98XXXXXXXX"
            className="mt-1.5 h-12 w-full rounded-xl border border-[#E9E1EF] bg-[#F8F5FA] px-4 text-[15px] focus:border-[#A100E8] focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="contact-subject"
            className="block text-sm font-bold text-[#100D14]"
          >
            Subject <span className="text-[#A100E8]">*</span>
          </label>
          <input
            id="contact-subject"
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Collaboration, animal care inquiry, media..."
            className="mt-1.5 h-12 w-full rounded-xl border border-[#E9E1EF] bg-[#F8F5FA] px-4 text-[15px] focus:border-[#A100E8] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="block text-sm font-bold text-[#100D14]"
        >
          Message <span className="text-[#A100E8]">*</span>
        </label>
        <textarea
          id="contact-message"
          rows={5}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="How can we collaborate or help?"
          className="mt-1.5 w-full rounded-xl border border-[#E9E1EF] bg-[#F8F5FA] px-4 py-3 text-[15px] focus:border-[#A100E8] focus:bg-white focus:outline-none"
        />
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm font-medium text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex h-13 w-full items-center justify-center gap-2 rounded-full bg-[#A100E8] px-7 text-[15px] font-bold text-white transition-all hover:bg-[#7500B8] disabled:opacity-60 sm:w-auto"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Sending...</span>
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            <span>Send Message</span>
          </>
        )}
      </button>
    </form>
  );
}
