import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { appUrl } from "@/lib/config";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo", display: "swap" });

const description = "Save and share what you build with AI, from first experiments to finished projects.";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl()),
  title: { default: "Buildshelf · A shelf for everything you build with AI", template: "%s · Buildshelf" },
  description,
  applicationName: "Buildshelf",
  keywords: ["built with AI", "Claude", "Claude Code", "ChatGPT", "MCP", "portfolio", "side projects", "build in public", "vibe coding", "indie hackers"],
  category: "technology",
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: "Buildshelf", locale: "en_US", title: "Buildshelf", description, url: "/" },
  twitter: { card: "summary_large_image", title: "Buildshelf", description },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0b0b0c",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={archivo.variable}>
      <body>{children}</body>
    </html>
  );
}
