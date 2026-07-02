import type { Metadata } from "next";

import { DEFAULT_LANGUAGE } from "@/i18n/config";
import { en } from "@/i18n/messages/en";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: en.brand.name,
    template: `%s · ${en.brand.name}`,
  },
  description: en.home.intro,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang={DEFAULT_LANGUAGE} className="h-full">
      <body>{children}</body>
    </html>
  );
}
