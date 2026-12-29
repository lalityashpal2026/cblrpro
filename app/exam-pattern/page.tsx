import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "CBLR Exam Pattern 2027 (Marking Scheme & Stages)",
  description:
    "CBLR exam pattern 2027 — written exam stages, marking scheme (+3/-1), qualifying marks, oral examination, and how NACIN conducts the Customs Broker licensing exam.",
  alternates: { canonical: "/exam-pattern" },
};

const STAGES = [
  {
    title: "Stage 1 — Written Examination",
    points: [
      "Conducted by NACIN (National Academy of Customs, Indirect Taxes & Narcotics) on behalf of the Board.",
      "Covers the Customs Act 1962, Customs Tariff Act 1975, CBLR 2018, and allied acts relevant to clearance of goods.",
      "Objective-type (MCQ) paper(s), with a marking scheme commonly cited as +3 for a correct answer and -1 for an incorrect answer.",
      "Qualifying marks are generally 50% in each paper.",
    ],
  },
  {
    title: "Stage 2 — Oral Examination / Interview",
    points: [
      "Candidates who clear the written exam are called for an oral examination, generally within a prescribed window.",
      "Tests practical understanding of clearance procedure, documentation, and day-to-day compliance scenarios.",
      "On clearing the oral round, the candidate becomes eligible for grant of the Customs Broker (F-Card) licence, subject to the security deposit and other conditions under CBLR, 2018.",
    ],
  },
];

const TOPIC_WEIGHTAGE = [
  { topic: "Customs Act, 1962", note: "Levy, procedure, warehousing, drawback, confiscation, appeals" },
  { topic: "Customs Tariff Act & Valuation", note: "HS classification, GIR, Customs Valuation Rules 2007" },
  { topic: "CBLR, 2018", note: "Eligibility, obligations (Regulation 10), suspension/revocation procedure" },
  { topic: "ICEGATE & Procedure", note: "Bill of Entry, Shipping Bill, e-Sanchit, SWIFT, RMS" },
  { topic: "Allied Acts & FTP", note: "FTDR Act, FEMA, SEZ Act, Baggage Rules, sector-specific laws" },
];

export default function ExamPatternPage() {
  return (
    <>
      <Navbar />
      <PageHero tag="Exam Pattern" title="CBLR Exam" accent="Pattern 2027">
        How the CBLR (Customs Broker Licensing) exam is structured — the written and oral
            stages, the marking scheme, qualifying marks, and the broad topic split you should
            plan your preparation around.
      </PageHero>
      <main className="container-page pb-12 pt-4">
        <div className="mx-auto max-w-3xl">
          <div className="mt-8 space-y-6">
            {STAGES.map((stage) => (
              <div key={stage.title} className="card p-6">
                <h2 className="text-lg font-bold border-l-4 border-brand-500 pl-3 text-navy-900">{stage.title}</h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-700">
                  {stage.points.map((p, i) => (
                    <li key={i}>{p}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="card mt-10 overflow-hidden p-0">
            <h2 className="mx-6 mt-6 border-l-4 border-brand-500 pl-3 text-lg font-semibold text-navy-900">
              Topics to Prepare, By Area
            </h2>
            <table className="mt-4 w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">Topic</th>
                  <th className="px-6 py-3">What's Tested</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {TOPIC_WEIGHTAGE.map((row) => (
                  <tr key={row.topic}>
                    <td className="px-6 py-3 font-medium text-slate-900">{row.topic}</td>
                    <td className="px-6 py-3 text-slate-600">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="h-2" />
          </div>

          <p className="mt-6 text-xs text-slate-400">
            Exact marking scheme, qualifying marks, and exam dates are notified by CBIC/NACIN for
            each cycle and can change — please verify against the latest official notification
            closer to your exam.
          </p>

          <div className="mt-8 flex flex-col gap-4 rounded-xl bg-gradient-to-br from-navy-900 to-navy-700 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-lg font-bold text-white">Practice the real exam pattern</h3>
              <p className="mt-1 text-sm text-slate-300">
                Our mock tests follow the same +3/-1 marking scheme as the real CBLR exam.
              </p>
            </div>
            <div className="flex gap-3">
              <Link href="/eligibility" className="btn-light whitespace-nowrap">
                Check Eligibility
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
