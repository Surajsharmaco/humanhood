import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Heart } from "lucide-react";
import { formatInr } from "@/lib/utils";
import type { CampaignRecord } from "@/lib/db";

interface CampaignCardProps {
  campaign: CampaignRecord;
  priority?: boolean;
}

export function CampaignCard({ campaign, priority = false }: CampaignCardProps) {
  const hasVerifiedRaised =
    Boolean(campaign.is_verified_raised) &&
    campaign.raised_amount_inr !== null &&
    campaign.target_amount_inr !== null &&
    campaign.target_amount_inr > 0;

  const progressPct = hasVerifiedRaised
    ? Math.min(
        100,
        Math.round(
          ((campaign.raised_amount_inr || 0) / (campaign.target_amount_inr || 1)) *
            100
        )
      )
    : 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#E9E1EF] bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#A100E8]/40 hover:shadow-[0_18px_40px_rgba(16,13,20,0.08)]">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F0E3FF]">
        <Image
          src={campaign.image_path}
          alt={campaign.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          priority={priority}
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute left-3.5 top-3.5 flex flex-wrap gap-2">
          <span className="rounded-full bg-[#100D14]/85 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
            {campaign.category}
          </span>
          {Boolean(campaign.is_demonstration) && (
            <span className="rounded-full bg-[#F0E3FF] px-3 py-1 text-xs font-bold text-[#7500B8]">
              Sample Layout
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-[family-name:var(--font-heading)] text-[19px] font-bold leading-snug text-[#100D14] sm:text-[21px]">
          <Link
            href={`/campaigns/${campaign.slug}`}
            className="transition-colors hover:text-[#7500B8]"
          >
            {campaign.title}
          </Link>
        </h3>

        <p className="mt-2.5 flex-1 text-justify text-[14.5px] leading-[1.68] text-[#746B7B] sm:text-[15px]">
          {campaign.summary}
        </p>

        {/* Progress / Goal transparency */}
        <div className="mt-5 rounded-xl border border-[#E9E1EF] bg-[#F8F5FA] p-4">
          {hasVerifiedRaised ? (
            <>
              <div className="flex items-baseline justify-between text-sm">
                <span className="font-bold text-[#100D14]">
                  {formatInr(campaign.raised_amount_inr || 0)} raised
                </span>
                <span className="text-xs font-medium text-[#746B7B]">
                  Goal {formatInr(campaign.target_amount_inr || 0)}
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E9E1EF]">
                <div
                  className="h-full rounded-full bg-[#A100E8]"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </>
          ) : (
            <div className="space-y-1.5">
              <div className="flex items-baseline justify-between text-sm">
                <span className="font-semibold text-[#100D14]">
                  {campaign.target_amount_inr
                    ? `Illustrative Goal: ${formatInr(campaign.target_amount_inr)}`
                    : "Open-Ended Support"}
                </span>
                <span className="text-xs font-semibold text-[#7500B8]">
                  Awaiting live data
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#E9E1EF]">
                <div className="h-full w-0 rounded-full bg-[#A100E8]" />
              </div>
              <p className="text-[11.5px] leading-snug text-[#746B7B]">
                Raised totals are only shown once verified donations are recorded.
              </p>
            </div>
          )}
        </div>

        <div className="mt-5 flex items-center gap-3">
          <Link
            href={`/campaigns/${campaign.slug}`}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#E9E1EF] bg-white px-4 py-2.5 text-[14px] font-bold text-[#100D14] transition-colors hover:border-[#A100E8] hover:text-[#7500B8]"
          >
            <span>View Campaign</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
          <Link
            href={`/donate?campaign=${encodeURIComponent(campaign.slug)}`}
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#A100E8] px-4 py-2.5 text-[14px] font-bold text-white transition-colors hover:bg-[#7500B8]"
          >
            <Heart className="h-3.5 w-3.5 fill-current" />
            <span>Donate</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
