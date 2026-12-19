import type { Metadata } from "next";
import { Caveat, DM_Sans, Manrope, Sora } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ORGANISATION_CONFIG } from "@/config/organisation";
import { getSiteUrl } from "@/lib/seo";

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

const siteUrl = getSiteUrl();
const googleVerification =
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() || undefined;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "HUMANHOOD | A Little Kindness. A More Humane World.",
    template: "%s | HUMANHOOD",
  },
  description:
    "HUMANHOOD is an Indian social-impact organisation dedicated to caring for street dogs, injured cows, cats, birds, underprivileged children, and unhoused elders.",
  keywords: [
    "HUMANHOOD",
    "Animal Welfare India",
    "Street Dog Feeding India",
    "Animal Rescue NGO",
    "Donate for Animal Welfare",
    "Volunteer for Social Causes",
    "Community Support India",
    "Help Street Animals",
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  verification: googleVerification ? { google: googleVerification } : undefined,
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "HUMANHOOD",
    title: "HUMANHOOD | A Little Kindness. A More Humane World.",
    description:
      "Every act of kindness creates a ripple. From caring for street animals to supporting vulnerable communities, we turn compassion into daily action.",
    images: [
      {
        url: "/images/real-street-dog.jpg",
        width: 1280,
        height: 853,
        alt: "Indian pariah street dog standing on neighbourhood ground",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "HUMANHOOD | A Little Kindness. A More Humane World.",
    description:
      "From caring for street animals to uplifting vulnerable people, join HUMANHOOD in making compassion everyday action.",
    images: ["/images/real-street-dog.jpg"],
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
  const configuredSocials = ORGANISATION_CONFIG.socialLinks
    .filter((s) => s.isConfigured && s.href)
    .map((s) => s.href);

  // Only include verified organisation fields in structured data
  const orgSchema: Record<string, unknown> = {
    "@type": "NGO",
    "@id": `${siteUrl}/#organisation`,
    name: ORGANISATION_CONFIG.brandName,
    slogan: ORGANISATION_CONFIG.tagline,
    description: ORGANISATION_CONFIG.mission,
    url: siteUrl,
    areaServed: ORGANISATION_CONFIG.contact.cityRegion.value || "India",
  };

  if (ORGANISATION_CONFIG.contact.email.isConfigured) {
    orgSchema.email = ORGANISATION_CONFIG.contact.email.value;
  }
  if (ORGANISATION_CONFIG.contact.phone.isConfigured) {
    orgSchema.telephone = ORGANISATION_CONFIG.contact.phone.value;
  }
  if (ORGANISATION_CONFIG.contact.address.isConfigured) {
    orgSchema.address = ORGANISATION_CONFIG.contact.address.value;
  }
  if (configuredSocials.length > 0) {
    orgSchema.sameAs = configuredSocials;
  }

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      orgSchema,
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        name: ORGANISATION_CONFIG.brandName,
        url: siteUrl,
        inLanguage: "en-IN",
        publisher: { "@id": `${siteUrl}/#organisation` },
      },
    ],
  };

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
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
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
