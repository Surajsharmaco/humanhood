import React from "react";
import Link from "next/link";
import { Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { HumanhoodLogo } from "@/components/brand/HumanhoodLogo";
import { Doodle } from "@/components/doodles/DoodleIllustrations";
import { ORGANISATION_CONFIG } from "@/config/organisation";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden border-t border-[#271F31] bg-[#100D14] text-white">
      <div className="mx-auto max-w-7xl px-4 pb-12 pt-16 sm:px-6 lg:px-8 lg:pt-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Brand column */}
          <div className="lg:col-span-4">
            <Link href="/" aria-label="HUMANHOOD Home" className="inline-block">
              <HumanhoodLogo variant="light" size="lg" />
            </Link>
            <p className="mt-4 font-[family-name:var(--font-heading)] text-[17px] font-semibold text-[#F0E3FF]">
              {ORGANISATION_CONFIG.tagline}
            </p>
            <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-white/75">
              {ORGANISATION_CONFIG.mission}
            </p>

            <div className="mt-6 flex items-center gap-3">
              <Doodle kind="paw" tone="white" className="h-8 w-8 opacity-85" />
              <Doodle kind="heart" tone="lavender" className="h-7 w-7 opacity-85" />
              <span className="text-xs font-medium text-white/60">
                {ORGANISATION_CONFIG.secondaryStatement}
              </span>
            </div>
          </div>

          {/* Navigation */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-5">
            <div>
              <h3 className="text-sm font-bold tracking-wide text-[#F0E3FF]">
                Explore
              </h3>
              <ul className="mt-4 space-y-2.5 text-[14.5px] text-white/75">
                <li>
                  <Link href="/" className="transition-colors hover:text-white">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="transition-colors hover:text-white">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="/impact" className="transition-colors hover:text-white">
                    Our Impact
                  </Link>
                </li>
                <li>
                  <Link href="/campaigns" className="transition-colors hover:text-white">
                    Campaigns
                  </Link>
                </li>
                <li>
                  <Link href="/faq" className="transition-colors hover:text-white">
                    FAQ
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="transition-colors hover:text-white">
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-bold tracking-wide text-[#F0E3FF]">
                Causes & Action
              </h3>
              <ul className="mt-4 space-y-2.5 text-[14.5px] text-white/75">
                <li>
                  <Link href="/causes" className="transition-colors hover:text-white">
                    Our Causes
                  </Link>
                </li>
                <li>
                  <Link href="/animal-welfare" className="transition-colors hover:text-white">
                    Animal Welfare
                  </Link>
                </li>
                <li>
                  <Link href="/volunteer" className="transition-colors hover:text-white">
                    Volunteer
                  </Link>
                </li>
                <li>
                  <Link
                    href="/donate"
                    className="font-semibold text-[#F0E3FF] transition-colors hover:text-white"
                  >
                    Donate Now
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="text-sm font-bold tracking-wide text-[#F0E3FF]">
                Policies & Trust
              </h3>
              <ul className="mt-4 space-y-2.5 text-[14.5px] text-white/75">
                <li>
                  <Link
                    href="/privacy-policy"
                    className="transition-colors hover:text-white"
                  >
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="transition-colors hover:text-white">
                    Terms & Conditions
                  </Link>
                </li>
                <li>
                  <Link
                    href="/donation-refund-policy"
                    className="transition-colors hover:text-white"
                  >
                    Donation & Refund Policy
                  </Link>
                </li>
                <li>
                  <Link href="/admin" className="transition-colors hover:text-white">
                    Admin Portal
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Contact & Social */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-bold tracking-wide text-[#F0E3FF]">
              Contact & Channels
            </h3>
            <ul className="mt-4 space-y-3 text-[14px] text-white/75">
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#B52AFF]" />
                <span>
                  {ORGANISATION_CONFIG.contact.email.isConfigured ? (
                    <a
                      href={`mailto:${ORGANISATION_CONFIG.contact.email.value}`}
                      className="hover:text-white"
                    >
                      {ORGANISATION_CONFIG.contact.email.value}
                    </a>
                  ) : (
                    <span className="text-white/60">
                      {ORGANISATION_CONFIG.contact.email.placeholderLabel}
                    </span>
                  )}
                </span>
              </li>
              {ORGANISATION_CONFIG.contact.phone.isConfigured && (
                <li className="flex items-start gap-2.5">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#B52AFF]" />
                  <span>{ORGANISATION_CONFIG.contact.phone.value}</span>
                </li>
              )}
              {ORGANISATION_CONFIG.contact.address.isConfigured && (
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B52AFF]" />
                  <span>{ORGANISATION_CONFIG.contact.address.value}</span>
                </li>
              )}
            </ul>

            <div className="mt-5 flex flex-wrap gap-2">
              {ORGANISATION_CONFIG.socialLinks.map((social) =>
                social.isConfigured ? (
                  <a
                    key={social.platform}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border border-white/15 bg-[#19131F] px-3 py-1.5 text-xs font-semibold text-white/85 transition-colors hover:border-[#B52AFF] hover:text-white"
                  >
                    {social.platform}
                  </a>
                ) : (
                  <span
                    key={social.platform}
                    title="Configure official social URL in environment settings"
                    className="rounded-full border border-white/10 bg-[#19131F] px-3 py-1.5 text-xs font-medium text-white/50"
                  >
                    {social.platform} (pending)
                  </span>
                )
              )}
            </div>

            <div className="mt-5 rounded-xl border border-white/10 bg-[#19131F] p-3 text-xs text-white/65">
              <div className="flex items-center gap-1.5 font-semibold text-[#F0E3FF]">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Transparency Commitment</span>
              </div>
              <p className="mt-1 leading-relaxed">
                {ORGANISATION_CONFIG.legal.entityTypePlaceholder}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-sm text-white/60 sm:flex-row sm:items-center">
          <p>
            © {year} HUMANHOOD. All rights reserved.
          </p>
          <p className="font-[family-name:var(--font-heading)] font-semibold text-[#F0E3FF]">
            {ORGANISATION_CONFIG.footerClosing}
          </p>
        </div>
      </div>
    </footer>
  );
}
