import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Providers from "./Providers";
import "./globals.css";

// Load Inter with the subset we need — latin only keeps bundle small
const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Summit 2026 · Register Now",
  description:
    "Secure your seat at Summit 2026 — the premier tech conference of the year. " +
    "Register now and receive your personalised access pass & QR code instantly.",
  openGraph: {
    title: "Summit 2026 · Register Now",
    description: "Join thousands of innovators at Summit 2026. Claim your spot today.",
    type: "website",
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
