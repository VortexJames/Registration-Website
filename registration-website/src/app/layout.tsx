import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Providers from "./Providers";
import { eventConfig } from "@config/event.config";
import "./globals.css";

// Load Inter with the subset we need — latin only keeps bundle small
const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${eventConfig.name} · Register Now`,
  description: eventConfig.metaDescription,
  openGraph: {
    title: `${eventConfig.name} · Register Now`,
    description: `Join thousands of innovators at ${eventConfig.name}. Claim your spot today.`,
    type: "website",
    url: eventConfig.officialWebsiteUrl,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
