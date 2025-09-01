import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SessionProvider } from "../contexts/SessionContext";
import AuthWrapper from "../components/AuthWrapper";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "RentalHub - Create Beautiful Rental Property Websites",
  description: "Build stunning, high-converting websites for your rental properties in minutes. No coding required. Perfect for vacation rentals, Airbnb properties, and property managers.",
  keywords: "rental property websites, vacation rental sites, Airbnb website builder, property management software, rental booking system",
  authors: [{ name: "Vibi Media LLC" }],
  creator: "Vibi Media LLC",
  publisher: "Vibi Media LLC",
  openGraph: {
    title: "RentalHub - Create Beautiful Rental Property Websites",
    description: "Build stunning, high-converting websites for your rental properties in minutes. No coding required.",
    url: "https://rentalhubstr.us",
    siteName: "RentalHub",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "RentalHub - Create Beautiful Rental Property Websites",
    description: "Build stunning, high-converting websites for your rental properties in minutes. No coding required.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <SessionProvider>
          <AuthWrapper>
            {children}
          </AuthWrapper>
        </SessionProvider>
      </body>
    </html>
  );
}
