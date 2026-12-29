import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Aspire Academy — CBLR Exam Coaching Founder",
  description:
    "Aspire Academy is run by a practicing Customs Broker with 10+ years of hands-on CHA / customs broking experience, teaching the CBLR F-Card and G-Card exam syllabus with real-world shipment and documentation case studies.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <PageHero tag="Founder, Aspire Academy" title="Mentorship From Someone" accent="Who&apos;s Done the Job">
        Aspire Academy was founded to give CBLR F-Card and G-Card aspirants something most
        exam-prep platforms don&apos;t offer: coaching from a practicing Customs Broker, not a
        generic test-prep tutor.
      </PageHero>
      <main className="container-page pb-12 pt-4">
        <div className="mx-auto max-w-3xl">
          <div className="card mt-8 p-6">
            <h2 className="text-lg font-semibold border-l-4 border-brand-500 pl-3 text-navy-900">10+ Years in Customs Broking</h2>
            <p className="mt-3 text-sm text-slate-700 leading-relaxed">
              With over ten years of hands-on CHA / customs broking experience — clearing real
              shipments, filing Bills of Entry and Shipping Bills, handling ICEGATE/EDI procedure,
              and dealing with Customs officers on the ground — every topic at Aspire Academy is
              taught the way it actually works at the port, not just the way it reads in the
              regulations.
            </p>
            <p className="mt-3 text-sm text-slate-700 leading-relaxed">
              That practical lens covers the Customs Act 1962, Customs Tariff &amp; Valuation,
              CBLR 2018 obligations, and the allied acts examined under Regulation 6 — paired with
              real case studies instead of only theory.
            </p>
          </div>

          <div className="card mt-8 p-6">
            <h2 className="text-lg font-semibold border-l-4 border-brand-500 pl-3 text-navy-900">Why Aspire Academy</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-700">
              <li>Separate, focused coaching for the G-Card and F-Card exams.</li>
              <li>Syllabus and mock tests built around the actual Regulation 6 exam pattern.</li>
              <li>Real shipment, documentation, and ICEGATE case studies — not just theory.</li>
              <li>Direct guidance on eligibility, the written stage, and the oral interview.</li>
            </ul>
          </div>

          <div className="mt-10 flex flex-col gap-4 rounded-xl bg-gradient-to-br from-navy-900 to-navy-700 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-lg font-bold text-white">Have a question before you start?</h3>
              <p className="mt-1 text-sm text-slate-300">
                Book a free counselling call and get your eligibility and batch questions answered directly.
              </p>
            </div>
            <Link href="/#contact" className="btn-primary whitespace-nowrap">
              Book a Free Call
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
