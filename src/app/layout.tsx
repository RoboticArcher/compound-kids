import type { Metadata } from "next";
import "@fontsource-variable/manrope/index.css";
import "@fontsource-variable/inter/index.css";
import "./globals.css";
import { SITE_NAME, SITE_TAGLINE } from "@/config/site";

export const metadata: Metadata = {
  title: SITE_NAME + " | Trump Accounts Tracker",
  description:
    SITE_TAGLINE +
    " Check Trump Account eligibility, track pledges and estimate long-term growth with " +
    SITE_NAME +
    ".",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
