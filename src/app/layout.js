import "./globals.css";
import { Hind_Siliguri, Noto_Serif_Bengali } from "next/font/google";
import NewsProvider from "@/components/news/NewsProvider";
import { ThemeProvider } from "@/components/ThemeProvider";
import JsonLd from "@/components/seo/JsonLd";
import { BRAND, SITE_URL } from "@/lib/brand";
import { getNewsDataset } from "@/lib/news";

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind-siliguri",
  display: "swap",
});

const notoSerifBengali = Noto_Serif_Bengali({
  subsets: ["bengali", "latin"],
  weight: ["500", "600", "700", "800", "900"],
  variable: "--font-noto-serif-bengali",
  display: "swap",
});

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${BRAND.banglaName} (${BRAND.name}) | ${BRAND.tagline}`,
    template: `%s | ${BRAND.banglaName}`,
  },
  description: BRAND.description,
  applicationName: BRAND.name,
  keywords: [
    "Padma News",
    "পদ্মা নিউজ",
    "padmanews24",
    "বাংলাদেশ সংবাদ",
    "সর্বশেষ বাংলা খবর",
    "রাজনীতি",
    "অর্থনীতি",
    "আন্তর্জাতিক",
    "খেলা",
    "বিনোদন",
    "প্রযুক্তি",
  ],
  authors: [{ name: BRAND.editorName, url: SITE_URL }],
  creator: BRAND.name,
  publisher: BRAND.name,
  category: "news",
  alternates: {
    canonical: SITE_URL,
    types: {
      "application/rss+xml": [
        { url: `${SITE_URL}/rss.xml`, title: `${BRAND.banglaName} RSS Feed` },
      ],
    },
  },
  robots: {
    index: true,
    follow: true,
    "max-video-preview": -1,
    "max-image-preview": "large",
    "max-snippet": -1,
  },
  icons: {
    icon: "/icon.png",
    apple: "/icon.png",
  },
  openGraph: {
    siteName: BRAND.name,
    locale: "bn_BD",
    type: "website",
    url: SITE_URL,
    title: `${BRAND.banglaName} | ${BRAND.name}`,
    description: BRAND.description,
    images: [
      {
        url: `${SITE_URL}${BRAND.ogImagePath}`,
        width: 1200,
        height: 650,
        alt: BRAND.name,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND.banglaName} | ${BRAND.name}`,
    description: BRAND.tagline,
    images: [`${SITE_URL}${BRAND.ogImagePath}`],
  },
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "NewsMediaOrganization",
      "@id": `${SITE_URL}/#organization`,
      name: BRAND.name,
      alternateName: BRAND.banglaName,
      url: SITE_URL,
      slogan: BRAND.tagline,
      description: BRAND.description,
      email: BRAND.email,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}${BRAND.logoPath}`,
        width: 283,
        height: 92,
      },
      image: `${SITE_URL}${BRAND.ogImagePath}`,
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "editorial",
        email: BRAND.email,
        availableLanguage: ["bn-BD", "en"],
      },
      publishingPrinciples: `${SITE_URL}/about`,
      privacyPolicy: `${SITE_URL}/privacy`,
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: BRAND.name,
      alternateName: BRAND.banglaName,
      inLanguage: "bn-BD",
      publisher: { "@id": `${SITE_URL}/#organization` },
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
        },
        "query-input": "required name=search_term_string",
      },
    },
  ],
};

export default async function RootLayout({ children }) {
  const data = await getNewsDataset();

  return (
    <html
      lang="bn"
      className={`${hindSiliguri.variable} ${notoSerifBengali.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(localStorage.getItem('padma_theme_mode')==='dark'){document.documentElement.classList.add('dark');document.documentElement.style.colorScheme='dark';}}catch(e){}",
          }}
        />
      </head>
      <body className="min-h-screen flex flex-col bg-white dark:bg-[#0b1117] text-[#111827] dark:text-gray-100 antialiased">
        <JsonLd data={organizationSchema} />
        <ThemeProvider>
          <NewsProvider data={data}>{children}</NewsProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
