"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Menu, X } from "lucide-react";
import { HumanhoodLogo } from "@/components/brand/HumanhoodLogo";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Animal Welfare", href: "/animal-welfare" },
  { label: "Our Causes", href: "/causes" },
  { label: "Campaigns", href: "/campaigns" },
  { label: "Volunteer", href: "/volunteer" },
  { label: "Contact", href: "/contact" },
] as const;

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAdminRoute = pathname.startsWith("/admin");
  const isHomeHeroTop = pathname === "/" && !scrolled;

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  if (isAdminRoute) {
    return null;
  }

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-6 sm:pt-4">
      <div
        className={cn(
          "pointer-events-auto mx-auto flex h-16 max-w-6xl items-center justify-between rounded-full px-4 backdrop-blur-md transition-colors duration-300 sm:px-6",
          isHomeHeroTop
            ? "border border-white/25 bg-[#100D14]/65 text-white shadow-[0_8px_28px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.24)]"
            : "border border-white/75 bg-white/88 text-[#100D14] shadow-[0_12px_32px_rgba(16,13,20,0.09),inset_0_1px_0_rgba(255,255,255,0.9)]"
        )}
      >
        <Link
          href="/"
          className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A100E8]"
          aria-label="HUMANHOOD Home"
        >
          <HumanhoodLogo
            variant={isHomeHeroTop ? "light" : "dark"}
            size="sm"
          />
        </Link>

        {/* Desktop Pill Nav */}
        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Primary">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-full px-3.5 py-2 text-[13.5px] font-semibold transition-all duration-200",
                  isHomeHeroTop
                    ? isActive
                      ? "bg-white/20 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]"
                      : "text-white/80 hover:bg-white/12 hover:text-white"
                    : isActive
                      ? "bg-[#F0E3FF]/90 text-[#7500B8]"
                      : "text-[#100D14]/80 hover:bg-[#100D14]/5 hover:text-[#100D14]"
                )}
              >
                {item.label}
              </Link>
            );
          })}

          <Link
            href="/donate"
            className="ml-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#A100E8] px-4.5 py-2 text-[13.5px] font-bold text-white transition-all hover:bg-[#7500B8] active:scale-[0.98]"
          >
            <Heart className="h-3.5 w-3.5 fill-current" />
            <span>Donate Now</span>
          </Link>
        </nav>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 lg:hidden">
          <Link
            href="/donate"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#A100E8] px-3.5 py-1.5 text-[13px] font-bold text-white transition-colors hover:bg-[#7500B8]"
          >
            <Heart className="h-3.5 w-3.5 fill-current" />
            <span>Donate</span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className={cn(
              "inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors",
              isHomeHeroTop
                ? "border-white/25 bg-white/10 text-white hover:bg-white/20"
                : "border-[#E9E1EF] bg-white/80 text-[#100D14] hover:bg-[#F0E3FF]"
            )}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
          </button>
        </div>
      </div>

      {/* Liquid Glass Mobile Drawer */}
      {mobileOpen && (
        <div className="pointer-events-auto mx-auto mt-2 max-w-6xl rounded-3xl border border-white/60 bg-white/85 p-4 text-[#100D14] shadow-[0_20px_50px_rgba(16,13,20,0.16)] backdrop-blur-2xl backdrop-saturate-150 lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile Navigation">
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-2xl px-4 py-2.5 text-[15px] font-semibold transition-colors",
                    isActive
                      ? "bg-[#F0E3FF] text-[#7500B8]"
                      : "text-[#100D14] hover:bg-[#100D14]/5"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/contact"
              className="rounded-2xl px-4 py-2.5 text-[15px] font-semibold text-[#100D14] hover:bg-[#100D14]/5"
            >
              Contact Us
            </Link>
            <Link
              href="/faq"
              className="rounded-2xl px-4 py-2.5 text-[15px] font-semibold text-[#100D14] hover:bg-[#100D14]/5"
            >
              FAQ
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
