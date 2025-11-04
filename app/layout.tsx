import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Organic Marketing Agent",
  description: "Generate viral marketing assets for your digital products",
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
