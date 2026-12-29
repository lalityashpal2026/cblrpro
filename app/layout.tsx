import type { Metadata } from "next";
import "./globals.css";
import DeviceGuard from "@/components/DeviceGuard";

const siteUrl = "https://cblrexam.com";
const title =
  "CBLR Exam 2027 Test Series — Customs Broker (CHA) Licence Exam | Aspire Academy";
const description =
  "Aspire Academy's CBLR exam 2027 test series for the Customs Broker (CHA) Licence exam — sectional tests, full-length combined mocks (150 questions, 2.5 hours), previous year questions, and the latest customs broker exam notices, with instant results.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: title,
    template: "%s | Aspire Academy — CBLR Exam",
  },
  description,
  keywords: [
    "CBLR",
    "CBLR exam",
    "CBLR exam 2027",
    "CBLR 2027",
    "CBLR 27",
    "Customs Broker Licence Regulations",
    "Customs Broker Licence Exam",
    "Customs Broker Exam",
    "Customs Broker Exam 2027",
    "Customs Broker Exam Notice",
    "Customs Broker Notice",
    "Customs Notice",
    "CHA exam",
    "CHA exam 2027",
    "CHA licence exam",
    "CBLR test series",
    "CBLR mock test",
    "CBLR coaching",
    "CBLR online test series",
    "F-Card exam",
    "G-Card exam",
    "CBLR exam preparation",
    "Customs Broker Exam India",
    "F-Card exam India",
    "G-Card exam India",
    "Regulation 13 CBLR exam",
    "NACIN customs broker exam",
    "CBLR 2018",
    "CBLR 2018 Licensing exam",
    "Customs Broker Exam 2027",
    "how to become a customs broker in India",
    "customs broker license exam eligibility",
    "CBLR exam syllabus",
    "CBLR exam pattern",
    "CBLR exam date 2027",
    "CBLR exam result",
    "CBLR written exam",
    "CBLR oral exam",
    "customs house agent exam",
    "CHA license exam syllabus",
    "F-Card exam syllabus",
    "G-Card exam syllabus",
    "best CBLR coaching institute",
    "CBLR exam online coaching",
    "customs broker exam previous year papers",
    "customs broker license renewal exam",
    "CBLR sectional test",
    "CBLR full length mock test",
    "Aspire Academy",
  ],
  alternates: {
    canonical: siteUrl,
  },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "Aspire Academy",
    title,
    description,
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
    },
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* password-reset email links that land on any other page are sent on to /reset-password */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              'if(/type=recovery/.test(location.hash)&&location.pathname!=="/reset-password")location.replace("/reset-password"+location.hash)',
          }}
        />
      </head>
      <body>
        <DeviceGuard />
        {children}
      </body>
    </html>
  );
}
