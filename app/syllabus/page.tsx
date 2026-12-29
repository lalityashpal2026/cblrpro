import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "CBLR Exam Syllabus 2027 (Customs Broker Licence Regulations)",
  description:
    "Complete CBLR exam syllabus for 2027 — Customs Act 1962, Customs Tariff Act & Valuation Rules, ICEGATE/EDI procedures, CBLR 2018 obligations, allied acts, and the Regulation 6 exam pattern, explained section by section.",
  alternates: { canonical: "/syllabus" },
};

const SECTIONS = [
  {
    id: "customs-act",
    tag: "Customs Act, 1962",
    title: "Customs Act, 1962",
    points: [
      "Definitions (Section 2) — importer, exporter, customs area, customs station, dutiable goods, prohibited goods.",
      "Levy, exemption, and classification basics (Sections 12–28).",
      "Import procedure — Bill of Entry, self-assessment, provisional assessment, clearance for home consumption (Sections 17, 18, 46, 47).",
      "Export procedure — Shipping Bill, Let Export Order, clearance of export goods (Sections 50, 51).",
      "Warehousing — bonds, interest on warehoused goods, manufacture in bond / MOOWR (Sections 57–73).",
      "Duty drawback — re-export of duty-paid goods, drawback on inputs used in export goods (Sections 74, 75).",
      "Refunds and demands — Sections 27 and 28, including the 2-year/5-year limitation periods.",
      "Confiscation, penalty, and prosecution — Sections 111–115, 124.",
      "Appeals — Commissioner (Appeals) and CESTAT (Sections 128, 129A).",
    ],
  },
  {
    id: "tariff-valuation",
    tag: "Tariff & Valuation",
    title: "Customs Tariff Act, 1975 & Valuation Rules",
    points: [
      "Harmonised System (HS) classification — General Rules of Interpretation (GIR 1–6).",
      "India's 8-digit tariff structure and reading the Customs Tariff schedules.",
      "Basic Customs Duty, IGST on imports, Anti-dumping duty, Safeguard duty — which section each comes from.",
      "Customs Valuation (Determination of Value of Imported Goods) Rules, 2007 — transaction value and the Rule 4–9 hierarchy.",
      "Related-party transactions and adjustments to transaction value.",
    ],
  },
  {
    id: "icegate-procedure",
    tag: "ICEGATE & Procedure",
    title: "ICEGATE, EDI & Clearance Procedure",
    points: [
      "ICEGATE filing — Bill of Entry, Shipping Bill, duty payment.",
      "Import/Export General Manifest (IGM/EGM) and who is responsible for filing them.",
      "e-Sanchit — paperless upload of supporting documents.",
      "Single Window Interface for Trade (SWIFT) and Partner Government Agency (PGA) clearances.",
      "Risk Management System (RMS) — first check vs self-assessment clearance.",
      "Authorised Economic Operator (AEO) scheme and its benefits for Customs Brokers.",
    ],
  },
  {
    id: "cblr-2018",
    tag: "CBLR 2018",
    title: "Customs Brokers Licensing Regulations, 2018",
    points: [
      "Eligibility, age, and qualification for a Customs Broker licence (Regulation 6).",
      "Examination pattern, security deposit, and grant of licence.",
      "F-Card vs G-Card — who holds the licence and who is an authorised employee.",
      "Obligations of a Customs Broker (Regulation 10) — authorisation, KYC/verification duties, advising clients.",
      "Suspension and revocation procedure, timelines for show cause notice and inquiry report.",
      "Appeal to CESTAT against an order under CBLR 2018.",
    ],
  },
  {
    id: "allied-acts",
    tag: "Allied Acts",
    title: "Allied Acts & Foreign Trade Policy",
    points: [
      "Foreign Trade (Development & Regulation) Act, 1992 and the Importer Exporter Code (IEC).",
      "Foreign Exchange Management Act (FEMA), 1999 — payments for imports/exports.",
      "SEZ Act, 2005 — DTA-to-SEZ supplies and the Specified Officer's role.",
      "Baggage Rules, 2016 — passenger allowances and gold jewellery limits.",
      "Sector-specific laws brokers must know — Drugs & Cosmetics Act, Wildlife (Protection) Act, Legal Metrology Act, Arms Act, and hazardous waste rules.",
      "Duty Drawback, Advance Authorisation, EPCG, and RoDTEP schemes under the Foreign Trade Policy.",
    ],
  },
];

const EXAM_PATTERN = [
  { label: "Conducting body", value: "NACIN (National Academy of Customs, Indirect Taxes & Narcotics)" },
  { label: "Stages", value: "Written exam, followed by an oral/interview round for candidates who clear it" },
  { label: "Qualifying marks", value: "Generally 50% in each paper of the written exam" },
  { label: "Core subjects", value: "Customs Act 1962, Customs Tariff Act 1975, CBLR 2018, allied acts & procedure" },
];

export default function SyllabusPage() {
  return (
    <>
      <Navbar />
      <PageHero tag="CBLR Syllabus" title="CBLR Exam" accent="Syllabus 2027">
        A section-by-section syllabus for the CBLR (Customs Brokers Licensing Regulations)
            exam — covering the Customs Act 1962, Customs Tariff Act &amp; Valuation Rules,
            ICEGATE/EDI procedure, CBLR 2018 obligations, and the allied acts examined under
            Regulation 6. Use this as your preparation checklist for the F-Card and G-Card exams.
      </PageHero>
      <main className="container-page pb-12 pt-4">
        <div className="mx-auto max-w-3xl">
          <div className="card mt-8 p-6">
            <h2 className="text-lg font-semibold border-l-4 border-brand-500 pl-3 text-navy-900">Exam Pattern at a Glance</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              {EXAM_PATTERN.map((row) => (
                <div key={row.label}>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-brand-600">
                    {row.label}
                  </dt>
                  <dd className="mt-1 text-sm text-slate-700">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="mt-10 space-y-10">
            {SECTIONS.map((section) => (
              <section key={section.id} id={section.id}>
                <span className="inline-flex rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700">
                  {section.tag}
                </span>
                <h2 className="mt-2 text-xl font-bold border-l-4 border-brand-500 pl-3 text-navy-900">{section.title}</h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-700">
                  {section.points.map((point, i) => (
                    <li key={i}>{point}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          <div className="mt-10 flex flex-col gap-4 rounded-xl bg-gradient-to-br from-navy-900 to-navy-700 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-lg font-bold text-white">Practice this syllabus with real mock tests</h3>
              <p className="mt-1 text-sm text-slate-300">
                Sectional tests mapped to every topic above, plus full-length combined mocks.
              </p>
            </div>
            <Link href="/#pricing" className="btn-primary whitespace-nowrap">
              View F-Card &amp; G-Card Plans
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
