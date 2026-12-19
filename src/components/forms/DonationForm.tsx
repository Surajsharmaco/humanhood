"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Heart,
  Info,
  Loader2,
  Lock,
  Repeat,
  ShieldCheck,
} from "lucide-react";
import { ORGANISATION_CONFIG } from "@/config/organisation";
import { cn, formatInr } from "@/lib/utils";

interface DonationFormProps {
  initialFrequency?: "one-time" | "monthly";
  initialCampaignSlug?: string;
  initialCauseLabel?: string;
  initialAmount?: number;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (res: unknown) => void) => void;
    };
  }
}

interface SimulationModalState {
  reference: string;
  orderId: string;
  amountInr: number;
  paymentId: string;
  signature: string;
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window !== "undefined" && window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function DonationForm({
  initialFrequency = "one-time",
  initialCampaignSlug = "",
  initialCauseLabel = "",
  initialAmount,
}: DonationFormProps) {
  const router = useRouter();
  const presets = ORGANISATION_CONFIG.donationSettings.presetAmounts;

  const isPresetMatch =
    initialAmount !== undefined &&
    (presets as readonly number[]).includes(initialAmount);

  const [frequency, setFrequency] = useState<"one-time" | "monthly">(
    initialFrequency
  );
  const [selectedPreset, setSelectedPreset] = useState<number | "custom">(
    initialAmount !== undefined
      ? isPresetMatch
        ? initialAmount
        : "custom"
      : 500
  );
  const [customAmount, setCustomAmount] = useState<string>(
    initialAmount !== undefined && !isPresetMatch ? String(initialAmount) : ""
  );
  const [donorName, setDonorName] = useState("");
  const [donorEmail, setDonorEmail] = useState("");
  const [donorMobile, setDonorMobile] = useState("");
  const [message, setMessage] = useState(
    initialCauseLabel ? `Intended support area: ${initialCauseLabel}` : ""
  );
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [consentAccepted, setConsentAccepted] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingNotice, setPendingNotice] = useState<string | null>(null);
  const [simulationModal, setSimulationModal] =
    useState<SimulationModalState | null>(null);

  const resolvedAmount =
    selectedPreset === "custom" ? Number(customAmount || 0) : selectedPreset;

  async function verifyAndRedirect(payload: {
    orderId: string;
    paymentId: string;
    signature: string;
    outcome?: "success" | "pending" | "failed";
  }) {
    setVerifying(true);
    setError(null);
    setPendingNotice(null);

    try {
      const res = await fetch("/api/donations/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        reference?: string;
        status?: string;
        error?: string;
      };

      if (!res.ok) {
        setError(data.error || "Payment verification failed.");
        setSimulationModal(null);
        return;
      }

      if (data.status === "failed") {
        setSimulationModal(null);
        setError(
          `Payment was marked as failed (Ref: ${data.reference}). No funds were captured.`
        );
        return;
      }

      if (data.status === "pending") {
        setSimulationModal(null);
        setPendingNotice(
          `Your donation reference ${data.reference} is currently marked pending verification. We will update the record once gateway confirmation arrives.`
        );
        return;
      }

      router.push(`/donate/success?ref=${encodeURIComponent(data.reference || "")}`);
    } catch {
      setError("Network error while verifying payment status.");
    } finally {
      setVerifying(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setPendingNotice(null);

    if (
      !Number.isInteger(resolvedAmount) ||
      resolvedAmount < ORGANISATION_CONFIG.donationSettings.minAmount
    ) {
      setError(
        `Please enter a whole amount of at least ₹${ORGANISATION_CONFIG.donationSettings.minAmount}.`
      );
      return;
    }

    if (!donorName.trim() || !donorEmail.trim() || !donorMobile.trim()) {
      setError("Please fill in your full name, email address, and mobile number.");
      return;
    }

    if (!consentAccepted) {
      setError("Please confirm the privacy and donation communication terms.");
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch("/api/donations/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amountInr: resolvedAmount,
          frequency,
          donorName: donorName.trim(),
          donorEmail: donorEmail.trim(),
          donorMobile: donorMobile.trim(),
          message: message.trim(),
          isAnonymous,
          consentAccepted,
          campaignSlug: initialCampaignSlug,
        }),
      });

      const orderData = (await res.json()) as {
        reference?: string;
        orderId?: string;
        amountPaise?: number;
        currency?: string;
        mode?: "test" | "simulation" | "live";
        keyId?: string | null;
        simulationPayload?: { paymentId: string; signature: string };
        error?: string;
      };

      if (!res.ok || !orderData.orderId || !orderData.reference) {
        setError(orderData.error || "Could not initiate payment order.");
        return;
      }

      if (orderData.mode === "simulation" && orderData.simulationPayload) {
        setSimulationModal({
          reference: orderData.reference,
          orderId: orderData.orderId,
          amountInr: resolvedAmount,
          paymentId: orderData.simulationPayload.paymentId,
          signature: orderData.simulationPayload.signature,
        });
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay || !orderData.keyId) {
        setError("Could not load Razorpay Checkout. Please check your connection.");
        return;
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amountPaise,
        currency: orderData.currency || "INR",
        name: "HUMANHOOD",
        description:
          frequency === "monthly"
            ? "Monthly Compassion Support"
            : "One-Time Contribution",
        order_id: orderData.orderId,
        prefill: {
          name: donorName.trim(),
          email: donorEmail.trim(),
          contact: donorMobile.trim(),
        },
        notes: {
          reference: orderData.reference,
        },
        theme: {
          color: "#A100E8",
        },
        handler: async (response: Record<string, string>) => {
          await verifyAndRedirect({
            orderId: response.razorpay_order_id,
            paymentId: response.razorpay_payment_id,
            signature: response.razorpay_signature,
            outcome: "success",
          });
        },
        modal: {
          ondismiss: () => {
            setPendingNotice(
              `Checkout closed before completion (Order Ref: ${orderData.reference}). You may retry whenever ready.`
            );
          },
        },
      });

      rzp.on("payment.failed", async () => {
        await verifyAndRedirect({
          orderId: orderData.orderId!,
          paymentId: "failed_attempt",
          signature: "failed_attempt",
          outcome: "failed",
        });
      });

      rzp.open();
    } catch {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-3xl border border-[#E9E1EF] bg-white p-6 shadow-[0_24px_60px_rgba(16,13,20,0.06)] sm:p-10">
      {/* Test-mode notice */}
      <div className="mb-7 flex items-start gap-3 rounded-2xl border border-[#E9E1EF] bg-[#F8F5FA] p-4 text-xs leading-relaxed text-[#746B7B]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#7500B8]" />
        <div>
          <span className="font-bold text-[#100D14]">
            Razorpay Test-Mode Architecture:
          </span>{" "}
          {ORGANISATION_CONFIG.donationSettings.testModeNotice}
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* Frequency Toggle */}
        <div>
          <span className="block text-sm font-bold text-[#100D14]">
            Donation Frequency
          </span>
          <div className="mt-2.5 grid grid-cols-2 gap-3 rounded-2xl bg-[#F8F5FA] p-1.5">
            <button
              type="button"
              onClick={() => setFrequency("one-time")}
              className={cn(
                "flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition-all",
                frequency === "one-time"
                  ? "bg-[#A100E8] text-white shadow-sm"
                  : "text-[#746B7B] hover:text-[#100D14]"
              )}
            >
              <Heart className="h-4 w-4" />
              <span>One-Time Donation</span>
            </button>
            <button
              type="button"
              onClick={() => setFrequency("monthly")}
              className={cn(
                "flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition-all",
                frequency === "monthly"
                  ? "bg-[#A100E8] text-white shadow-sm"
                  : "text-[#746B7B] hover:text-[#100D14]"
              )}
            >
              <Repeat className="h-4 w-4" />
              <span>Monthly Donation</span>
            </button>
          </div>
        </div>

        {/* Amount Selector */}
        <div>
          <span className="block text-sm font-bold text-[#100D14]">
            Select Contribution Amount (INR)
          </span>
          <div className="mt-2.5 grid grid-cols-3 gap-2.5 sm:grid-cols-6">
            {presets.map((amt) => {
              const active = selectedPreset === amt;
              return (
                <button
                  key={amt}
                  type="button"
                  onClick={() => {
                    setSelectedPreset(amt);
                    setCustomAmount("");
                  }}
                  className={cn(
                    "rounded-xl border py-3 text-sm font-bold transition-all",
                    active
                      ? "border-[#A100E8] bg-[#F0E3FF] text-[#7500B8] ring-2 ring-[#A100E8]/25"
                      : "border-[#E9E1EF] bg-white text-[#100D14] hover:border-[#A100E8]/50"
                  )}
                >
                  {formatInr(amt)}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setSelectedPreset("custom")}
              className={cn(
                "rounded-xl border py-3 text-sm font-bold transition-all",
                selectedPreset === "custom"
                  ? "border-[#A100E8] bg-[#F0E3FF] text-[#7500B8] ring-2 ring-[#A100E8]/25"
                  : "border-[#E9E1EF] bg-white text-[#100D14] hover:border-[#A100E8]/50"
              )}
            >
              Custom
            </button>
          </div>

          {selectedPreset === "custom" && (
            <div className="mt-3">
              <label htmlFor="custom-amount" className="sr-only">
                Custom amount in INR
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-bold text-[#746B7B]">
                  ₹
                </span>
                <input
                  id="custom-amount"
                  type="number"
                  min={ORGANISATION_CONFIG.donationSettings.minAmount}
                  max={ORGANISATION_CONFIG.donationSettings.maxAmount}
                  step={1}
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  placeholder="Enter custom amount (min ₹50)"
                  className="h-12 w-full rounded-xl border border-[#E9E1EF] bg-[#F8F5FA] pl-9 pr-4 text-[15px] font-semibold text-[#100D14] focus:border-[#A100E8] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          )}
        </div>

        {/* Donor fields */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="donor-name"
              className="block text-sm font-bold text-[#100D14]"
            >
              Full Name <span className="text-[#A100E8]">*</span>
            </label>
            <input
              id="donor-name"
              type="text"
              required
              value={donorName}
              onChange={(e) => setDonorName(e.target.value)}
              placeholder="Your full name"
              className="mt-1.5 h-12 w-full rounded-xl border border-[#E9E1EF] bg-[#F8F5FA] px-4 text-[15px] text-[#100D14] focus:border-[#A100E8] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="donor-email"
              className="block text-sm font-bold text-[#100D14]"
            >
              Email Address <span className="text-[#A100E8]">*</span>
            </label>
            <input
              id="donor-email"
              type="email"
              required
              value={donorEmail}
              onChange={(e) => setDonorEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 h-12 w-full rounded-xl border border-[#E9E1EF] bg-[#F8F5FA] px-4 text-[15px] text-[#100D14] focus:border-[#A100E8] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="donor-mobile"
              className="block text-sm font-bold text-[#100D14]"
            >
              Mobile Number <span className="text-[#A100E8]">*</span>
            </label>
            <input
              id="donor-mobile"
              type="tel"
              required
              value={donorMobile}
              onChange={(e) => setDonorMobile(e.target.value)}
              placeholder="+91 98XXXXXXXX"
              className="mt-1.5 h-12 w-full rounded-xl border border-[#E9E1EF] bg-[#F8F5FA] px-4 text-[15px] text-[#100D14] focus:border-[#A100E8] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="donor-message"
              className="block text-sm font-bold text-[#100D14]"
            >
              Optional Message or Dedication
            </label>
            <textarea
              id="donor-message"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Leave a note of encouragement or indicate a focus area..."
              className="mt-1.5 w-full rounded-xl border border-[#E9E1EF] bg-[#F8F5FA] px-4 py-3 text-[15px] text-[#100D14] focus:border-[#A100E8] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Toggles */}
        <div className="space-y-3 rounded-2xl border border-[#E9E1EF] bg-[#F8F5FA] p-4">
          <label className="flex cursor-pointer items-center justify-between gap-4">
            <div>
              <span className="block text-sm font-bold text-[#100D14]">
                Make my contribution anonymous
              </span>
              <span className="block text-xs text-[#746B7B]">
                Your name will not be displayed publicly while remaining in secure
                accounting records.
              </span>
            </div>
            <input
              type="checkbox"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="h-5 w-5 rounded border-[#E9E1EF] accent-[#A100E8]"
            />
          </label>

          <hr className="border-[#E9E1EF]" />

          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={consentAccepted}
              onChange={(e) => setConsentAccepted(e.target.checked)}
              className="mt-0.5 h-5 w-5 shrink-0 rounded border-[#E9E1EF] accent-[#A100E8]"
            />
            <span className="text-xs leading-relaxed text-[#746B7B]">
              I agree to HUMANHOOD&apos;s{" "}
              <Link
                href="/privacy-policy"
                className="font-semibold text-[#7500B8] underline"
              >
                Privacy Policy
              </Link>{" "}
              and{" "}
              <Link
                href="/donation-refund-policy"
                className="font-semibold text-[#7500B8] underline"
              >
                Donation & Refund Policy
              </Link>
              , and consent to receive a donation acknowledgement via email.
            </span>
          </label>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {pendingNotice && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm font-medium text-amber-800"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{pendingNotice}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting || verifying}
          className="inline-flex h-14 w-full items-center justify-center gap-2.5 rounded-full bg-[#A100E8] px-8 text-[16px] font-bold text-white shadow-[0_10px_28px_rgba(161,0,232,0.28)] transition-all hover:bg-[#7500B8] disabled:opacity-60"
        >
          {submitting || verifying ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>
                {verifying ? "Verifying Donation..." : "Preparing Secure Order..."}
              </span>
            </>
          ) : (
            <>
              <Lock className="h-4 w-4" />
              <span>
                Proceed to{" "}
                {resolvedAmount >= 50 ? formatInr(resolvedAmount) : "Contribute"}{" "}
                {frequency === "monthly" ? "Monthly" : "Once"}
              </span>
            </>
          )}
        </button>

        <p className="flex items-center justify-center gap-2 text-center text-xs font-medium text-[#746B7B]">
          <ShieldCheck className="h-4 w-4 text-[#7500B8]" />
          <span>
            Server-side order creation & HMAC signature verification enabled.
          </span>
        </p>
      </form>

      {/* Transparent Sandbox Simulation Modal when Razorpay merchant keys aren't configured yet */}
      {simulationModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="sim-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#100D14]/70 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-3xl border border-[#E9E1EF] bg-white p-7 shadow-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F0E3FF] px-3 py-1 text-xs font-bold text-[#7500B8]">
              Razorpay Test Architecture Mode
            </span>
            <h3
              id="sim-modal-title"
              className="mt-3 font-[family-name:var(--font-heading)] text-2xl font-extrabold text-[#100D14]"
            >
              Test Payment Verification
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#746B7B]">
              Merchant Razorpay keys (<code>RAZORPAY_KEY_ID</code> /{" "}
              <code>RAZORPAY_KEY_SECRET</code>) are not yet configured in
              environment variables, so no real money is processed. Choose a
              test state below to exercise the server verification flow:
            </p>

            <div className="mt-4 rounded-2xl border border-[#E9E1EF] bg-[#F8F5FA] p-4 text-xs space-y-1.5 text-[#100D14]">
              <p>
                <strong>Reference:</strong> {simulationModal.reference}
              </p>
              <p>
                <strong>Order ID:</strong> {simulationModal.orderId}
              </p>
              <p>
                <strong>Amount:</strong> {formatInr(simulationModal.amountInr)} (
                {frequency})
              </p>
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                disabled={verifying}
                onClick={() =>
                  verifyAndRedirect({
                    orderId: simulationModal.orderId,
                    paymentId: simulationModal.paymentId,
                    signature: simulationModal.signature,
                    outcome: "success",
                  })
                }
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#A100E8] px-5 text-sm font-bold text-white transition-colors hover:bg-[#7500B8]"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Simulate Verified Test Payment</span>
              </button>
              <button
                type="button"
                disabled={verifying}
                onClick={() =>
                  verifyAndRedirect({
                    orderId: simulationModal.orderId,
                    paymentId: simulationModal.paymentId,
                    signature: simulationModal.signature,
                    outcome: "pending",
                  })
                }
                className="inline-flex h-11 items-center justify-center rounded-full border border-[#E9E1EF] bg-white px-5 text-sm font-bold text-[#100D14] hover:bg-[#F8F5FA]"
              >
                Simulate Pending Verification
              </button>
              <button
                type="button"
                disabled={verifying}
                onClick={() =>
                  verifyAndRedirect({
                    orderId: simulationModal.orderId,
                    paymentId: simulationModal.paymentId,
                    signature: simulationModal.signature,
                    outcome: "failed",
                  })
                }
                className="inline-flex h-11 items-center justify-center rounded-full border border-red-200 bg-red-50 px-5 text-sm font-bold text-red-700 hover:bg-red-100"
              >
                Simulate Failed Payment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
