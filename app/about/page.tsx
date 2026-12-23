import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "About Aspire Academy — CBLR exam (Customs Broker Licence Regulations) coaching and the team behind the CBLR exam 2027 test series.",
};

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main className="container-page py-16">
        <div className="mx-auto max-w-2xl">
          <h1 className="text-3xl font-bold text-slate-900">About Aspire Academy</h1>
          <p className="mt-4 text-slate-600 leading-relaxed">
            Aspire Academy was built for students preparing for the CBLR (Customs Brokers
            Licensing Regulations) exam. Our goal is to offer a focused, exam-pattern-matched
            test series that helps students direct their preparation effectively.
          </p>
          <p className="mt-4 text-slate-600 leading-relaxed">
            Our test series includes sectional tests, full-length combined mocks, and previous
            year questions — all on one platform, working smoothly on both mobile and laptop.
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
