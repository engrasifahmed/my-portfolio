import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { profile, publication, socials } from "@/data/portfolioData";
import "./globals.css";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"], display: "swap" });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"], display: "swap" });

function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured.replace(/\/$/, "");
  const vercel = process.env.VERCEL_URL?.trim();
  if (vercel) return `https://${vercel.replace(/\/$/, "")}`;
  return "http://localhost:3000";
}

const siteUrl = getSiteUrl();
const pageTitle = `${profile.name} — Data Science & Biomedical Informatics`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: pageTitle,
    template: `%s | ${profile.name}`,
  },
  description: profile.subheadline,
  keywords: [
    profile.name,
    "Data Science",
    "Biomedical Informatics",
    "Clinical Machine Learning",
    "Uncertainty Quantification",
    "SHAP",
    "Albukhary International University",
    "CompGineer 2026",
  ],
  authors: [{ name: profile.name, url: siteUrl }],
  creator: profile.name,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: profile.name,
    title: pageTitle,
    description: profile.subheadline,
  },
  twitter: {
    card: "summary_large_image",
    title: pageTitle,
    description: profile.subheadline,
  },
};

export const viewport: Viewport = {
  themeColor: [
    // Matches the default light theme (the toggle can't change this tag).
    { color: "#f6f7f6" },
  ],
};

// Applies the saved theme before paint to avoid a flash. Dark is the default.
// Light is the default (server-rendered). Before first paint, switch to dark only for visitors who chose it.
const themeScript = `try{if(localStorage.getItem('theme')==='dark')document.documentElement.classList.remove('light')}catch(e){}`;

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${siteUrl}/#person`,
      name: profile.name,
      url: siteUrl,
      jobTitle: profile.headline,
      description: profile.subheadline,
      email: `mailto:${profile.emails.personal}`,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Alor Setar",
        addressRegion: "Kedah",
        addressCountry: "MY",
      },
      alumniOf: {
        "@type": "CollegeOrUniversity",
        name: "Albukhary International University",
      },
      sameAs: socials.filter((s) => s.kind !== "email").map((s) => s.href),
    },
    {
      "@type": "ScholarlyArticle",
      "@id": `${siteUrl}/#research`,
      headline: publication.title,
      author: publication.authors.map((name) => ({ "@type": "Person", name })),
      isPartOf: {
        "@type": "Event",
        name: publication.venue,
        location: "Universitas Hamzanwadi, Lombok, Indonesia",
        startDate: "2026-08-26",
        endDate: "2026-08-28",
      },
      about: publication.methods,
    },
  ],
};

const safeJsonLd = JSON.stringify(jsonLd).replace(/</g, "\\u003c");

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`light ${geist.variable} ${geistMono.variable} antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd }} />
      </head>
      <body className="min-h-dvh font-sans">{children}</body>
    </html>
  );
}
