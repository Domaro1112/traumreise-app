import type { Metadata } from "next";
import { Poppins, Inter } from "next/font/google";
import "./globals.css";
import { SITE_URL } from "@/lib/site-config";
import { ogImages } from "@/lib/seo/og";
import JsonLd from "@/components/seo/JsonLd";
import MaintenanceBanner from "@/components/layout/MaintenanceBanner";
import RefCarry from "@/components/creator/RefCarry";
import NavigationProgress from "@/components/layout/NavigationProgress";
import VercelAnalytics from "@/components/analytics/VercelAnalytics";
import { Suspense } from "react";
import { buildOrganizationJsonLd, buildWebsiteJsonLd } from "@/lib/seo/jsonLd";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // Bestätigung der Website für Awin (Publisher-Konto)
  other: { verification: "cc7c379370f8101d62125b12574ba4fb" },
  title: "ApeAround – Finde deine Traumreise",
  description:
    "Beantworte ein paar Fragen und entdecke Reiseziele, die zu dir passen – mit Reiseguides, Kostenüberblick und Tipps zu Hotels, Ferienhäusern, Ferienparks, Camping und Wohnmobil. Kostenlos und unverbindlich.",
  keywords: ["Reisefinder", "Reiseplaner", "Traumreise", "Urlaub", "Reiseinspiration", "Ferienhaus", "Ferienwohnung", "Ferienpark", "Campingurlaub", "Wohnmobil mieten", "Urlaub für Alleinerziehende", "Familienurlaub"],
  openGraph: {
    title: "ApeAround – Finde deine Traumreise",
    description: "Persönliche Reiseideen in wenigen Klicks – vom Strandurlaub bis zum Ferienhaus, Ferienpark oder Wohnmobil. Kostenlos und unverbindlich.",
    type: "website",
    siteName: "ApeAround",
    locale: "de_DE",
    images: ogImages("startseite"),
  },
  twitter: {
    card: "summary_large_image",
    title: "ApeAround – Finde deine Traumreise",
    description: "Persönliche Reiseideen in wenigen Klicks – vom Strandurlaub bis zum Ferienhaus, Ferienpark oder Wohnmobil. Kostenlos und unverbindlich.",
    images: ogImages("startseite").map((i) => i.url),
  },
  // Indexierung erlaubt. Einzelne Seiten (Admin, Ergebnisse, Packlisten) setzen selbst „noindex“.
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
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de" className={`${poppins.variable} ${inter.variable}`}>
      <body>
        <JsonLd data={[buildOrganizationJsonLd(), buildWebsiteJsonLd()]} />
        <MaintenanceBanner />
        <RefCarry />
        <Suspense fallback={null}><NavigationProgress /></Suspense>
        {children}
        <VercelAnalytics />
      </body>
    </html>
  );
}
