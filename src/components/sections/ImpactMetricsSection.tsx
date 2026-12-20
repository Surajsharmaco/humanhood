import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock } from "lucide-react";
import { Doodle } from "@/components/doodles/DoodleIllustrations";
import type { ImpactMetricRecord } from "@/lib/db";

interface ImpactMetricsSectionProps {
  metrics: ImpactMetricRecord[];
  dark?: boolean;
}

export function ImpactMetricsSection({
  metrics,
  dark = true,
}: ImpactMetricsSectionProps) {
  const verifiedCount = metrics.filter((m) => Boolean(m.is_verified)).length;

  return (
    <section
      className={
        dark
          ? "relative overflow-hidden bg-[#100D14] py-20 text-white sm:py-28"
          : "relative overflow-hidden bg-[#F8F5FA] py-20 text-[#100D14] sm:py-28"
      }
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p
              className={
                dark
                  ? "text-xs font-extrabold uppercase tracking-[0.2em] text-[#F0E3FF]"
                  : "text-xs font-extrabold uppercase tracking-[0.2em] text-[#7500B8]"
              }
            >
              Radical Honesty &amp; Transparency
            </p>
            <h2 className="mt-3 font-[family-name:var(--font-heading)] text-[28px] font-extrabold leading-[1.12] sm:text-[40px] lg:text-[46px]">
              Small Actions. Meaningful Change.
            </h2>
            <p
              className={
                dark
                  ? "mt-4 text-justify text-[15.5px] leading-[1.7] text-white/75 sm:text-[17px]"
                  : "mt-4 text-justify text-[15.5px] leading-[1.7] text-[#746B7B] sm:text-[17px]"
              }
            >
              {verifiedCount > 0
                ? "Verified figures updated directly from HUMANHOOD field and care logs."
                : "Every contribution helps create a more compassionate world. We never publish inflated or unverified estimates; impact numbers appear here only once confirmed."}
            </p>
          </div>

          <Link
            href="/impact"
            className={
              dark
                ? "inline-flex items-center gap-2 self-start rounded-full border border-white/20 bg-[#19131F] px-6 py-3 text-[15px] font-bold text-white transition-colors hover:border-[#B52AFF] hover:bg-[#7500B8]"
                : "inline-flex items-center gap-2 self-start rounded-full bg-[#100D14] px-6 py-3 text-[15px] font-bold text-white transition-colors hover:bg-[#7500B8]"
            }
          >
            <span>See Our Impact Standards</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {metrics.map((metric) => {
            const isVerified = Boolean(metric.is_verified) && metric.value_text.trim() !== "";
            return (
              <div
                key={metric.metric_key}
                className={
                  dark
                    ? "flex flex-col justify-between rounded-2xl border border-white/10 bg-[#19131F] p-6"
                    : "flex flex-col justify-between rounded-2xl border border-[#E9E1EF] bg-white p-6"
                }
              >
                <div className="flex items-center justify-between">
                  <span
                    className={
                      isVerified
                        ? "inline-flex items-center gap-1 text-xs font-bold text-[#B52AFF]"
                        : dark
                          ? "inline-flex items-center gap-1 text-xs font-semibold text-white/55"
                          : "inline-flex items-center gap-1 text-xs font-semibold text-[#746B7B]"
                    }
                  >
                    {isVerified ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Verified</span>
                      </>
                    ) : (
                      <>
                        <Clock className="h-3.5 w-3.5" />
                        <span>Pending Verification</span>
                      </>
                    )}
                  </span>
                  <Doodle
                    kind="star"
                    tone={dark ? "white" : "purple"}
                    className="h-5 w-5 opacity-60"
                  />
                </div>

                <div className="my-5">
                  {isVerified ? (
                    <div className="font-[family-name:var(--font-heading)] text-3xl font-extrabold text-[#F0E3FF]">
                      {metric.value_text}
                      {metric.unit ? (
                        <span className="ml-1.5 text-sm font-semibold text-white/65">
                          {metric.unit}
                        </span>
                      ) : null}
                    </div>
                  ) : (
                    <div
                      className={
                        dark
                          ? "font-[family-name:var(--font-heading)] text-lg font-bold text-white/45"
                          : "font-[family-name:var(--font-heading)] text-lg font-bold text-[#746B7B]"
                      }
                    >
                      Awaiting verified count
                    </div>
                  )}
                </div>

                <div>
                  <h3 className="font-[family-name:var(--font-heading)] text-[17px] font-bold">
                    {metric.label}
                  </h3>
                  <p
                    className={
                      dark
                        ? "mt-1 text-xs text-white/55"
                        : "mt-1 text-xs text-[#746B7B]"
                    }
                  >
                    {metric.source_note || "Configurable via Admin Dashboard"}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
