import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tsehay V2 — Your Safety. Your Voice. Your Choice.",
  description:
    "Privacy-first, survivor-centred support ecosystem for Ethiopia.",
  manifest: "/manifest.json",
  icons: {
    icon: "/icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
