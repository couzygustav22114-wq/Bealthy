import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Inter, Manrope, Noto_Sans } from "next/font/google";
import "../globals.css";
import { getDictionary } from "@/dictionaries";
import { htmlLang, isLocale, locales, ogLocale } from "@/lib/i18n/config";
import { SITE_URL } from "@/lib/utils";
import { I18nProvider } from "@/components/providers/i18n";
import { ThemeProvider, themeScript } from "@/components/providers/theme";
import { ToastProvider } from "@/components/providers/toast";
import { AuthProvider } from "@/components/providers/auth";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { RouteProgress } from "@/components/layout/route-progress";
import { Backdrop } from "@/components/layout/backdrop";
import { IntegrationsProvider } from "@/components/providers/integrations";
import { integrations, isStaticExport } from "@/lib/supabase/config";

const manrope = Manrope({
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  variable: "--font-manrope",
  display: "swap",
});
const inter = Inter({
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  variable: "--font-inter",
  display: "swap",
});
const noto = Noto_Sans({
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  variable: "--font-noto",
  display: "swap",
});

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t.meta.title, template: `%s · BEALTHY` },
    description: t.meta.description,
    applicationName: "BEALTHY",
    // The GitHub Pages build is a public demo (fictional specialists, draft legal texts): keep it out of search engines.
    ...(isStaticExport ? { robots: { index: false, follow: false } } : {}),
    alternates: {
      canonical: `/${lang}`,
      languages: { mn: "/mn", en: "/en", "x-default": "/mn" },
    },
    openGraph: {
      type: "website",
      siteName: "BEALTHY",
      title: t.meta.title,
      description: t.meta.description,
      locale: ogLocale[lang],
      alternateLocale: locales
        .filter((l) => l !== lang)
        .map((l) => ogLocale[l]),
      url: `/${lang}`,
    },
    twitter: {
      card: "summary_large_image",
      title: t.meta.title,
      description: t.meta.description,
    },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#101B2B" },
    { media: "(prefers-color-scheme: light)", color: "#EDF3F9" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default async function LangLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  return (
    <html
      lang={htmlLang[lang]}
      className={`${manrope.variable} ${inter.variable} ${noto.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="relative min-h-dvh">
        <Backdrop />
        <ThemeProvider>
          <I18nProvider lang={lang} dict={t}>
            <IntegrationsProvider value={integrations}>
              <AuthProvider>
                <ToastProvider>
                  <RouteProgress />
                  <Navbar />
                  <main id="main" tabIndex={-1} className="outline-none">
                    {children}
                  </main>
                  <Footer lang={lang} t={t} />
                </ToastProvider>
              </AuthProvider>
            </IntegrationsProvider>
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
