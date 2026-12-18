"use client";

import React, { useMemo, useState } from "react";
import { CampaignCard } from "@/components/campaigns/CampaignCard";
import type { CampaignRecord } from "@/lib/db";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  "All",
  "Animal Welfare",
  "Medical Care",
  "Food Support",
  "Community Initiatives",
] as const;

export function CampaignsBrowser({
  campaigns,
}: {
  campaigns: CampaignRecord[];
}) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const filtered = useMemo(() => {
    if (selectedCategory === "All") return campaigns;
    return campaigns.filter((c) => c.category === selectedCategory);
  }, [campaigns, selectedCategory]);

  return (
    <div>
      {/* Filter Pills */}
      <div
        className="flex flex-wrap gap-2.5"
        role="tablist"
        aria-label="Filter campaigns by category"
      >
        {CATEGORIES.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedCategory(category)}
              className={cn(
                "rounded-full border px-5 py-2.5 text-sm font-bold transition-all",
                active
                  ? "border-[#A100E8] bg-[#A100E8] text-white shadow-sm"
                  : "border-[#E9E1EF] bg-white text-[#100D14] hover:border-[#A100E8]/60 hover:text-[#7500B8]"
              )}
            >
              {category}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-12 rounded-3xl border border-[#E9E1EF] bg-[#F8F5FA] p-12 text-center">
          <p className="font-[family-name:var(--font-heading)] text-xl font-bold text-[#100D14]">
            No campaigns listed in this category yet.
          </p>
          <p className="mt-2 text-sm text-[#746B7B]">
            Switch to “All” or explore our focus areas to see upcoming
            initiatives.
          </p>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((campaign, idx) => (
            <CampaignCard
              key={campaign.slug}
              campaign={campaign}
              priority={idx < 3}
            />
          ))}
        </div>
      )}
    </div>
  );
}
