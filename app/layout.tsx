import type { Metadata, Viewport } from "next";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/figtree";
import "./globals.css";
import { Toaster } from "sonner";
import { BRAND_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/constants";

export const dynamic = "force-dynamic";

const title = `${SITE_NAME} | Nigerian Foodstuff`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: `%s | ${SITE_NAME}` },
  description: BRAND_DESCRIPTION,
  openGraph: { siteName: SITE_NAME, type: "website", title, description: BRAND_DESCRIPTION },
  twitter: { card: "summary_large_image", title, description: BRAND_DESCRIPTION },
};

export const viewport: Viewport = { themeColor: "#08462d" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Toaster richColors position="top-center" />
      </body>
    </html>
  );
}
