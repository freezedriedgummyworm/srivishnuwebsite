import type { Metadata } from "next";
import { Inter, Lora } from "next/font/google";
import { siteConfig } from "@/config/site";
import { getCatalogFiltersMeta, getSiteSettings } from "@/lib/data/catalog";
import { StoreProvider } from "@/context/StoreContext";
import { StorefrontChrome } from "@/components/StorefrontChrome";
import { hexToRgbChannels } from "@/lib/format";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const lora = Lora({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "http://localhost:3000";

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: `${settings.brand_name} | Ayurvedic Pharmacy & Wellness Store`,
      template: `%s | ${settings.brand_name}`,
    },
    description: siteConfig.brandTagline,
    ...(settings.use_image_logo && settings.round_logo_url
      ? {
          icons: {
            icon: settings.round_logo_url,
            apple: settings.round_logo_url,
          },
        }
      : {}),
    keywords: [
      "Ayurveda",
      "Ayurvedic medicine",
      "classical formulations",
      "Churna",
      "Tailam",
      "Vati",
      "Ayurvedic pharmacy",
    ],
    openGraph: {
      title: `${settings.brand_name} | Ayurvedic Pharmacy & Wellness Store`,
      description: siteConfig.brandTagline,
      type: "website",
      locale: "en_IN",
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [settings, meta] = await Promise.all([
    getSiteSettings(),
    getCatalogFiltersMeta(),
  ]);

  const themeStyle = {
    "--color-sage-rgb": hexToRgbChannels(settings.primary_color, "156 175 136"),
    "--color-sage-dark-rgb": hexToRgbChannels(settings.accent_color, "95 122 79"),
    "--color-sage-header-rgb": hexToRgbChannels(settings.header_color, "63 82 56"),
    "--color-amber-accent-rgb": hexToRgbChannels(settings.warm_accent_color, "201 138 61"),
  } as React.CSSProperties;

  return (
    <html
      lang="en"
      className={`${inter.variable} ${lora.variable}`}
      style={themeStyle}
    >
      <body className="min-h-screen font-sans text-olive-text antialiased">
        <StoreProvider initialSettings={settings}>
          <StorefrontChrome categories={meta.categories}>
            {children}
          </StorefrontChrome>
        </StoreProvider>
      </body>
    </html>
  );
}
