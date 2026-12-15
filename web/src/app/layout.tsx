import type { Metadata } from "next";
import { CartProvider } from "@/context/CartContext";
import { SessionProvider } from "@/components/SessionProvider";
import { SiteChrome } from "@/components/SiteChrome";
import { STOREFRONT_REVALIDATE_SECONDS } from "@/lib/cache";
import { getCategories } from "@/lib/products";
import { getSettings } from "@/lib/settings";
import "./globals.css";

/** ISR: catalog/nav refresh on a short window; admin mutations also call revalidateStorefront(). */
export const revalidate = STOREFRONT_REVALIDATE_SECONDS;

export const metadata: Metadata = {
  title: {
    default: "Decor 41 — Style it. Cut it. Drive it.",
    template: "%s · Decor 41",
  },
  description:
    "From posters, metal art, photo frames, and wallpapers to 3D car frames, die-cast cars, spoiler stands, and artificial plants—find your style at Decor41.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [categories, settings] = await Promise.all([getCategories(), getSettings()]);

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&display=swap"
        />
      </head>
      <body>
        <SessionProvider>
          <CartProvider>
            <SiteChrome
              categories={categories.filter((c) => !c.parentId).map((c) => ({ slug: c.slug, name: c.name }))}
              whatsapp={settings.whatsapp}
              minOrderAmount={settings.minOrderAmount}
            >
              {children}
            </SiteChrome>
          </CartProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
