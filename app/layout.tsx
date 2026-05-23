import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { Providers } from "@/components/Providers";
import StorefrontShell from "@/components/layout/StorefrontShell";
import "@/styles/globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Limelight Fashion | Premium Pakistani Fashion",
    template: "%s | Limelight Fashion",
  },
  description:
    "Discover luxury Pakistani fashion. Shop the latest collections of women, men, and kids wear with elegant designs and premium quality.",
  keywords: ["fashion", "Pakistani fashion", "limelight", "women wear", "ethnic wear"],
  openGraph: {
    type: "website",
    locale: "en_PK",
    siteName: "Limelight Fashion",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${cormorant.variable} ${inter.variable}`}>
      <body className="font-body text-black bg-white antialiased min-h-screen">
        <Providers>
          <StorefrontShell>{children}</StorefrontShell>
        </Providers>
      </body>
    </html>
  );
}
