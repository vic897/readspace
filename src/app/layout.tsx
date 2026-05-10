import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Digital Reading Platform",
  description:
    "Discover, read, and discuss books with AI assistance. Your all-in-one digital reading companion.",
  keywords: "books, reading, AI, community, library, digital reading",
  openGraph: {
    title: "Digital Reading Platform",
    description: "Discover, read, and discuss books with AI assistance.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Playfair+Display:wght@400;600;700&display=swap"
          rel="stylesheet"
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#0a0a0f" />
      </head>
      <body>{children}</body>
    </html>
  );
}