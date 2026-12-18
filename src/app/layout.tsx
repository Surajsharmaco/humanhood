import type { Metadata } from "next";
import { Caveat, DM_Sans, Manrope, Sora } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ORGANISATION_CONFIG } from "@/config/organisation";

const sora = Sora({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-sora",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-caveat",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "HUMANHOOD | A Little Kindness. A More Humane World.",
    template: "%s | HUMANHOOD",
  },
  description:
    "HUMANHOOD is a social-impact organisation dedicated to animal welfare, caring for stray animals, community support, and building a culture of compassion.",
  keywords: [
    "HUMANHOOD",
    "Animal Welfare",
    "Animal Rescue",
    "Donate for Animal Welfare",
    "Volunteer for Social Causes",
    "Community Support",
    "Indian Street Dogs",
  ],
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "HUMANHOOD",
    title: "HUMANHOOD | A Little Kindness. A More Humane World.",
    description:
      "Every act of kindness creates a ripple. From caring for animals to supporting communities, we are building a world where compassion becomes action.",
    images: [
      {
        url: "/images/real-street-dog.jpg",
        width: 1280,
        height: 853,
        alt: "Indian pariah street dog standing on neighbourhood ground",
      },
    ],
  },
  alternates: {
    canonical: "/",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Only include verified organisation fields in structured data
  const orgSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "NGO",
    name: ORGANISATION_CONFIG.brandName,
    slogan: ORGANISATION_CONFIG.tagline,
    description: ORGANISATION_CONFIG.mission,
    url: siteUrl,
  };

  if (ORGANISATION_CONFIG.contact.email.isConfigured) {
    orgSchema.email = ORGANISATION_CONFIG.contact.email.value;
  }
  if (ORGANISATION_CONFIG.contact.phone.isConfigured) {
    orgSchema.telephone = ORGANISATION_CONFIG.contact.phone.value;
  }

  return (
    <html
      lang="en"
      className={`${sora.variable} ${manrope.variable} ${dmSans.variable} ${caveat.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-white text-[#100D14]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-[#A100E8] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white"
        >
          Skip to main content
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
        />
        <Header />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
