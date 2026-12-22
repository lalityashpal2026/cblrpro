import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Aspire Academy — CBLR Exam Test Series",
  description:
    "Aspire Academy's CBLR (Customs Brokers Licensing Regulations) exam test series — sectional tests, full-length combined mocks, and previous year questions.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
