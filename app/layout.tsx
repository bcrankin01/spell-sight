import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SpellSight - MTG Board Recognition",
  description: "Play Magic: The Gathering remotely with AI-powered card recognition",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
