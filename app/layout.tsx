import type { Metadata } from "next";
import localFont from "next/font/local";
import {
  BRAND_EN,
  BRAND_KO,
  GROUP_EN,
  GROUP_KO,
  OFFICIAL_EMAIL,
  SITE_DESCRIPTION,
  SITE_TITLE,
} from "@/lib/constants";
import "./globals.css";

function siteUrl(): URL {
  const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const deploymentHost = process.env.VERCEL_URL;

  if (productionHost) {
    return new URL(`https://${productionHost}`);
  }

  if (deploymentHost) {
    return new URL(`https://${deploymentHost}`);
  }

  return new URL("http://localhost:3000");
}

const pretendard = localFont({
  src: [
    {
      path: "./fonts/Pretendard-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/Pretendard-Bold.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  display: "swap",
  variable: "--font-pretendard",
  fallback: ["Apple SD Gothic Neo", "Malgun Gothic", "sans-serif"],
  adjustFontFallback: "Arial",
});

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  applicationName: BRAND_KO,
  authors: [{ name: GROUP_EN, url: "mailto:" + OFFICIAL_EMAIL }],
  keywords: [BRAND_KO, BRAND_EN, GROUP_KO, GROUP_EN, "노령견", "노령묘", "방문 돌봄", "퇴원 케어"],
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    locale: "ko_KR",
    type: "website",
    siteName: BRAND_KO,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
  },
  formatDetection: {
    telephone: false,
    email: false,
    address: false,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: BRAND_KO,
  alternateName: BRAND_EN,
  description: SITE_DESCRIPTION,
  serviceType: "노령 반려동물 방문 돌봄",
  areaServed: "KR",
  provider: {
    "@type": "Organization",
    name: BRAND_KO,
    alternateName: BRAND_EN,
    email: OFFICIAL_EMAIL,
    parentOrganization: {
      "@type": "Organization",
      name: GROUP_EN,
      alternateName: GROUP_KO,
    },
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className={`${pretendard.variable} h-full antialiased`}>
      <body className="min-h-full bg-white font-sans text-ink">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
