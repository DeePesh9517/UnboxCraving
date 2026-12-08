import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Unbox Cravings - by Meenu's Kitchen | Cakes & Bakery Treats",
  description:
    "Unwrap. Indulge. Repeat. Explore freshly baked celebration cakes, bento cakes, gourmet cupcakes, fudgy brownies, cheesecakes, and gift hampers from Unbox Cravings - by Meenu's Kitchen. Order online and confirm instantly on WhatsApp!",
  keywords: [
    "Unbox Cravings",
    "Meenu's Kitchen",
    "bakery",
    "cakes",
    "eggless cakes",
    "bento cake",
    "cupcakes",
    "brownies",
    "WhatsApp bakery order",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased bg-[#FFFBF5] text-[#2D1610] selection:bg-[#FF3B74]/20 selection:text-[#2D1610]">
        {children}
      </body>
    </html>
  );
}
