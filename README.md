# HUMANHOOD — Website & Social-Impact Platform

> *"A Little Kindness. A More Humane World."*  
> *"Humanity Is Not Just Who We Are. It's What We Do."*

A production-quality, multi-page Next.js (App Router) + TypeScript + Tailwind CSS + SQLite (`node:sqlite`) full-stack website for **HUMANHOOD**, uniting animal welfare and community compassion.

## Features Implemented

- **Brand & Visual System**: Custom `Sora` + `Manrope` + `DM Sans` + `Caveat` typography, brand palette (`#A100E8`, `#7500B8`, `#100D14`, `#19131F`, `#F8F5FA`, `#F0E3FF`), circular purple HUMANHOOD emblem, and 16 custom hand-drawn editorial SVG doodles with reduced-motion support.
- **Complete Page Suite (13+ Routes)**:
  - `/` — Editorial Homepage (11 sections including Hero collage, Mission, Asymmetrical Animal Welfare Showcase, Causes, Honest Impact Metrics, Sample Campaigns, Volunteer & Donation CTAs, Newsletter, Footer)
  - `/about` — Story (editable placeholder), Mission, Vision, Core Values, Approach
  - `/causes` — Focus areas & proposed initiatives with "Why It Matters" and "How You Can Help"
  - `/animal-welfare` — Dedicated street-animal care pillars & everyday coexistence guide
  - `/impact` — Transparency framework, verified metric slots, timeline, annual report readiness
  - `/campaigns` & `/campaigns/[slug]` — Category-filtered campaigns + detailed story/gallery/updates template
  - `/donate` & `/donate/success` — INR presets (`₹100`–`₹2,500` + custom), One-Time/Monthly toggle, Razorpay test-mode backend order creation & HMAC signature verification, honest 80G disclosure
  - `/volunteer` — 9 volunteer opportunities + multi-interest registration form (`review-pending` queue)
  - `/contact` — Contact form + configurable organisation contact fields
  - `/faq`, `/privacy-policy`, `/terms`, `/donation-refund-policy`
  - `/admin` — Cookie-authenticated Admin Portal to manage Donations, Volunteers, Campaigns, Contacts, Newsletter subscribers, Impact Metrics, Website Copy, and Email Audit Logs
- **SEO & Accessibility**: Per-route metadata, Open Graph tags, `sitemap.xml`, `robots.txt`, NGO JSON-LD structured data, skip-to-content link, keyboard focus indicators, and `prefers-reduced-motion` support.

## Getting Started

```bash
cd humanhood
cp .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000`.

### Environment Variables

See `.env.example` for all supported variables:
- `NEXT_PUBLIC_SITE_URL` — Canonical site URL
- `DATABASE_PATH` — Path to SQLite file (defaults to `./data/humanhood.db`)
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` — Razorpay credentials (runs in transparent Test Simulation Mode when omitted)
- `ADMIN_EMAIL`, `ADMIN_PASSWORD` (or `ADMIN_PASSWORD_HASH`), `ADMIN_SESSION_SECRET` — Protected `/admin` login credentials
- `RESEND_API_KEY`, `EMAIL_FROM` — Optional transactional email delivery (falls back to SQLite `email_logs` audit table when omitted)
