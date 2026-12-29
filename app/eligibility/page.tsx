import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "CBLR Exam Eligibility 2027 (Regulation 5 Criteria)",
  description:
    "Who can apply for the CBLR / Customs Broker licence exam — Regulation 5 eligibility criteria, age limit, qualification, G-Card experience route, and how to apply.",
  alternates: { canonical: "/eligibility" },
};

const ROUTES = [
  {
    title: "Graduate Route",
    tag: "Most common",
    points: [
      "A graduate from a recognised university (B.Com, B.A., B.Sc, B.Tech, etc.).",
      "At least 3 years of relevant experience in customs clearance / logistics is generally looked for alongside the degree, though the written exam itself is open to graduates meeting the basic criteria.",
      "Minimum age of 21 years on the date of application.",
    ],
  },
  {
    title: "Postgraduate Route",
    tag: "Faster route",
    points: [
      "An MBA, other postgraduate degree, or a professional qualification like CA / CMA (ICWA).",
      "A shorter relevant-experience requirement (commonly cited as 2 years) compared to the graduate route.",
      "Minimum age of 21 years on the date of application.",
    ],
  },
  {
    title: "G-Card Holder Route",
    tag: "Experience-based",
    points: [
      "Existing G-Card holders (authorised employees of a Customs Broker) with substantial hands-on experience (commonly 3+ years) are generally eligible to appear for the F-Card licensing exam.",
      "This route recognises practical, on-the-job customs clearance experience.",
    ],
  },
];

const STEPS = [
  "Confirm you meet one of the eligibility routes above (age, qualification, experience).",
  "Apply to the jurisdictional Principal Commissioner / Commissioner of Customs as prescribed under CBLR, 2018.",
  "Appear for the NACIN written examination covering the Customs Act, Customs Tariff Act, CBLR 2018, and allied acts.",
  "Clear the qualifying marks (commonly 50% per paper) and appear for the oral examination.",
  "On selection, furnish the prescribed security deposit and receive your Customs Broker licence.",
];

export default function EligibilityPage() {
  return (
    <>
      <Navbar />
      <PageHero tag="Eligibility" title="CBLR Exam" accent="Eligibility 2027">
        Who can apply for the CBLR (Customs Brokers Licensing Regulations) exam, under
            Regulation 5/6 of CBLR, 2018 — the age limit, qualification routes, and the
            G-Card experience path, so you know exactly where you stand before you apply.
      </PageHero>
      <main className="container-page pb-12 pt-4">
        <div className="mx-auto max-w-3xl">
          <div className="mt-8 space-y-6">
            {ROUTES.map((route) => (
              <div key={route.title} className="card p-6">
                <span className="inline-flex rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700">
                  {route.tag}
                </span>
                <h2 className="mt-2 text-lg font-bold border-l-4 border-brand-500 pl-3 text-navy-900">{route.title}</h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-700">
                  {route.points.map((p, i) => (
                    <li key={i}>{p}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="card mt-10 p-6">
            <h2 className="text-lg font-semibold border-l-4 border-brand-500 pl-3 text-navy-900">How to Apply — Step by Step</h2>
            <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-slate-700">
              {STEPS.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </div>

          <p className="mt-6 text-xs text-slate-400">
            Eligibility norms are notified by CBIC/NACIN and can be revised from time to time —
            please verify the current age, qualification, and experience criteria on the latest
            official CBLR, 2018 notification before applying.
          </p>

          <div className="mt-8 flex flex-col gap-4 rounded-xl bg-gradient-to-br from-navy-900 to-navy-700 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-lg font-bold text-white">Eligible? Start preparing today</h3>
              <p className="mt-1 text-sm text-slate-300">
                See the full exam syllabus or jump straight to our F-Card &amp; G-Card test series.
              </p>
            </div>
            <div className="flex gap-3">
              <Link href="/syllabus" className="btn-light whitespace-nowrap">
                View Syllabus
              </Link>
              <Link href="/#pricing" className="btn-primary whitespace-nowrap">
                View Plans
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
