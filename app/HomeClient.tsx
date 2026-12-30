"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";
import AuthModal from "@/components/AuthModal";
import ContactSection from "@/components/ContactSection";
import CheckoutButton from "@/components/CheckoutButton";
import { PLANS } from "@/lib/plans";
import { formatINR, monthsLabel, parsePositiveInt } from "@/lib/pricing";
import "./landing.css";

const SYLLABUS_DATA = [
  { cat: "act", tag: "Customs Act", title: "Definitions, Levy & Exemption", desc: "Sections 1–28, Customs duties, exemptions, and refunds." },
  { cat: "act", tag: "Customs Act", title: "Import & Export Procedures", desc: "Bill of Entry, Shipping Bill, warehousing, and baggage rules." },
  { cat: "tariff", tag: "Tariff", title: "HSN Classification & GIR", desc: "General Rules of Interpretation (1–6) and Section/Chapter notes." },
  { cat: "tariff", tag: "Valuation", title: "Customs Valuation Rules 2007", desc: "Transaction value, Rule 4–9 hierarchy, and loading adjustments." },
  { cat: "ops", tag: "ICEGATE", title: "EDI, SWIFT & e-Sanchit", desc: "Single Window PGAs (FSSAI, BIS, AQCS, CDSCO) and digital filings." },
  { cat: "ops", tag: "Compliance", title: "CBLR 2018 Regulations", desc: "Obligations of Customs Broker (Reg 10), penalties, and appeals." },
];

const FAQS = [
  { q: "What's the difference between F-Card and G-Card?", a: "The F-Card is the actual Customs Broker licence, held by the licensed individual, partner, or director who can represent clients before Customs. The G-Card is issued to an employee of a Customs Broker, authorising them to transact business and sign documents at the port on the Broker's behalf." },
  { q: "What is the passing score for the CBLR F-Card exam?", a: "You need 60% marks (270 out of 450) in the Stage 1 written examination to qualify for the Stage 2 oral examination." },
  { q: "Is the oral interview compulsory after the written exam?", a: "F-Card: Yes. The interview happens only after the exam — candidates who clear the Stage 1 written exam appear for the Stage 2 oral interview conducted by NACIN, and both stages must be cleared before the licence is granted. G-Card: No. The G-Card exam under Regulation 13 is a written examination only, and there is no interview." },
  { q: "How often is the CBLR exam (F-Card) conducted?", a: "NACIN invites applications once a year, with the written exam typically held in the first quarter of the following year. Exact dates are announced on the CBIC and NACIN websites." },
  { q: "Is the course fee refundable?", a: "No. Once the fee is paid, it is non-refundable under any circumstances." },
];

export default function HomeClient({ initialSettings = {} }: { initialSettings?: Record<string, string> }) {
  const supabase = createClient();
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<any>(null);
  const [activeSub, setActiveSub] = useState<any>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [authMode, setAuthMode] = useState<null | "login" | "signup">(null);
  const [settings, setSettings] = useState<Record<string, string>>(initialSettings);

  useEffect(() => {
    supabase
      .from("site_settings")
      .select("key, value")
      .then(({ data }) => {
        const obj: Record<string, string> = {};
        (data || []).forEach((row) => (obj[row.key] = row.value));
        setSettings(obj);
      });
  }, [supabase]);

  const contactEmail = settings.contact_email || "info@cblrexam.com";
  const contactPhone = settings.contact_phone || "";
  const officeAddress = settings.office_address || "";
  const igLink = settings.social_instagram || "";
  const tgLink = settings.social_telegram || "";
  const ytLink = settings.social_youtube || "";
  // Plan fees and validity come from Admin -> Settings (fallback: lib/plans.ts defaults).
  const fcardPrice = parsePositiveInt(settings.fcard_price, PLANS.fcard_pro.price);
  const fcardMonths = parsePositiveInt(settings.fcard_duration_months, PLANS.fcard_pro.durationMonths);
  const gcardPrice = parsePositiveInt(settings.gcard_price, PLANS.gcard_fasttrack.price);
  const gcardMonths = parsePositiveInt(settings.gcard_duration_months, PLANS.gcard_fasttrack.durationMonths);
  const [toast, setToast] = useState("");

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: listener } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null);
    });
    return () => listener.subscription.unsubscribe();
  }, [supabase]);

  useEffect(() => {
    if (!user) {
      setProfile(null);
      setActiveSub(null);
      return;
    }
    supabase.from("profiles").select("*").eq("id", user.id).single().then(({ data }) => setProfile(data));
    supabase
      .from("subscriptions")
      .select("*")
      .eq("user_id", user.id)
      .eq("status", "active")
      .gt("expires_at", new Date().toISOString())
      .order("expires_at", { ascending: false })
      .limit(1)
      // .maybeSingle() errors out (and silently hides the active plan) if a
      // student ever ends up with more than one active row — use an array +
      // take the first instead, so a duplicate row never breaks this check.
      .then(({ data }) => setActiveSub(data?.[0] ?? null));
  }, [user, supabase]);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3200);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    showToast("Logged out successfully.");
  }

  // ---------- Syllabus Explorer ----------
  const [syllabusCat, setSyllabusCat] = useState("all");
  const filteredSyllabus = syllabusCat === "all" ? SYLLABUS_DATA : SYLLABUS_DATA.filter((i) => i.cat === syllabusCat);

  // ---------- FAQ ----------
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  function requireAuthThen(action: () => void) {
    if (!user) {
      setAuthMode("signup");
      showToast("Please sign up or log in to subscribe.");
      return;
    }
    action();
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "EducationalOrganization",
        "@id": "https://cblrexam.com/#organization",
        name: "Aspire Academy",
        alternateName: "CBLR Exam — Aspire Academy",
        url: "https://cblrexam.com",
        description:
          "Aspire Academy offers a CBLR (Customs Broker Licence Regulations) exam test series for the Customs Broker / CHA licence exam, including sectional tests, full-length mocks, and previous year questions.",
        email: contactEmail,
        ...(contactPhone ? { telephone: contactPhone } : {}),
        ...(officeAddress ? { address: { "@type": "PostalAddress", streetAddress: officeAddress } } : {}),
        sameAs: [igLink, tgLink, ytLink].filter(Boolean),
      },
      {
        "@type": "Course",
        name: "CBLR Exam 2027 Test Series",
        description:
          "Sectional tests, full-length combined mock exams, and previous year CBLR / Customs Broker (CHA) licence exam questions with instant results and answer review.",
        provider: {
          "@type": "EducationalOrganization",
          name: "Aspire Academy",
          sameAs: "https://cblrexam.com",
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQS.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  return (
    <div className="cblr-landing">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Header / Navigation */}
      <header className="lp-navbar">
        <div className="lp-container lp-nav-inner">
          <a href="#" className="lp-brand">
            <svg className="lp-logo-mark" width="40" height="40" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path d="M20 2 L36 8 V19 C36 29 29.5 35.5 20 38 C10.5 35.5 4 29 4 19 V8 Z" fill="#0f172a" stroke="#f59e0b" strokeWidth="1.5" />
              <text x="20" y="24.5" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="800" fontSize="13" fill="#f59e0b">AA</text>
            </svg>
            <span>
              Aspire <strong>Academy</strong>
            </span>
          </a>
          <nav className={`lp-nav-links ${menuOpen ? "lp-open" : ""}`}>
            <a href="#exam-snapshot" onClick={() => setMenuOpen(false)}>2027 Exam</a>
            <Link href="/syllabus" onClick={() => setMenuOpen(false)}>Syllabus</Link>
            <a href="#eligibility" onClick={() => setMenuOpen(false)}>Eligibility</a>
            <a href="#pricing" onClick={() => setMenuOpen(false)}>Plans</a>
            <Link href="/about" onClick={() => setMenuOpen(false)}>About</Link>
            {user ? (
              <Link href="/dashboard/resources" onClick={() => setMenuOpen(false)}>Resources</Link>
            ) : (
              <Link href="/resources" onClick={() => setMenuOpen(false)}>Resource</Link>
            )}
            <Link href="/blog" onClick={() => setMenuOpen(false)}>Blog</Link>
          </nav>
          {user ? (
            <div className="lp-nav-user">
              <span className="lp-user-greeting">Hi, {(profile?.full_name || "Student").split(" ")[0]}</span>
              <span className="lp-plan-pill">{activeSub ? activeSub.plan_name || "Pro" : "Free"}</span>
              <Link href="/dashboard" className="lp-btn lp-btn-outline lp-btn-sm">Dashboard</Link>
              <button className="lp-btn lp-btn-outline lp-btn-sm" onClick={handleLogout}>Logout</button>
            </div>
          ) : (
            <div className="lp-nav-actions">
              <button className="lp-btn lp-btn-outline lp-btn-sm" onClick={() => setAuthMode("login")}>Login</button>
              <button className="lp-btn lp-btn-primary lp-btn-sm" onClick={() => setAuthMode("signup")}>Sign Up</button>
            </div>
          )}
          <button className="lp-hamburger" aria-label="Toggle menu" onClick={() => setMenuOpen((v) => !v)}>
            ☰
          </button>
        </div>
      </header>

      {/* Hero */}
      <section className="lp-hero">
        <div className="lp-container lp-hero-grid">
          <div className="lp-hero-content">
            <div className="lp-pill-tag">Aspire Academy · Target: March 2027 CBLR F-Card & G-Card Exam</div>
            <h1>
              Crack the <span className="lp-accent">CBLR Exam</span> with Aspire Academy's Practical Customs Mentorship
            </h1>
            <p className="lp-hero-sub">
              Structured coaching by an active F-Card holder & Customs Broker with 10+ years of industry experience. Master Customs Act 1962, Tariff, ICEGATE, SWIFT, and Regulation 6(7) with real-world case studies and mock tests.
            </p>
            <div className="lp-hero-cta">
              <a href="#pricing" className="lp-btn lp-btn-primary lp-btn-lg">Explore Courses & Plans</a>
              <a href="#eligibility" className="lp-btn lp-btn-secondary lp-btn-lg">Check Eligibility</a>
            </div>
            <div className="lp-hero-stats">
              <div><strong>150</strong><span>Questions</span></div>
              <div><strong>450</strong><span>Total Marks</span></div>
              <div><strong>270</strong><span>Qualifying Score</span></div>
              <div><strong>+3 / -1</strong><span>Marking Scheme</span></div>
            </div>
          </div>
          <div className="lp-hero-card">
            <h3>Student Dashboard Access</h3>
            <p>Create your free account to save mock test scores, track syllabus progress, and unlock Pro video modules.</p>
            <ul className="lp-check-list">
              <li>Total 3000 MCQs with Solutions</li>
              <li>8 Full-Length CBT Mock Tests (+3/-1)</li>
              <li>Sectional Mock Tests Included</li>
              <li>Previous Year Question Papers (2019–2026) Included</li>
              <li>Regulation 6(7) Chapter-wise Notes</li>
              <li>Free Study Material Included</li>
              <li>Instant Score & Rank Analytics</li>
            </ul>
            {!user ? (
              <>
                <button className="lp-btn lp-btn-primary lp-btn-block" onClick={() => setAuthMode("signup")}>
                  Create Free Student Account
                </button>
                <p className="lp-tiny-note">
                  Already enrolled?{" "}
                  <a href="#" onClick={(e) => { e.preventDefault(); setAuthMode("login"); }}>
                    Login here
                  </a>
                </p>
              </>
            ) : (
              <Link href="/dashboard" className="lp-btn lp-btn-primary lp-btn-block">
                Go To Dashboard
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* 2027 Exam Snapshot */}
      <section id="exam-snapshot" className="lp-section">
        <div className="lp-container">
          <div className="lp-section-head">
            <h2>CBLR 2027 Exam Snapshot</h2>
            <p>Everything you need to know about the upcoming Customs Brokers Licensing Examination.</p>
          </div>
          <h3 className="lp-stage-heading">Stage 1 — Written Exam</h3>
          <div className="lp-cards-4">
            <div className="lp-info-card">
              <span className="lp-card-label">Exam Mode</span>
              <h3>Computer-Based Test</h3>
              <p>Objective MCQs conducted across designated centers in India.</p>
            </div>
            <div className="lp-info-card">
              <span className="lp-card-label">Duration</span>
              <h3>2.5 Hours (150 Mins)</h3>
              <p>150 multiple-choice questions — average 1 minute per question.</p>
            </div>
            <div className="lp-info-card">
              <span className="lp-card-label">Marking</span>
              <h3>+3 Correct / -1 Wrong</h3>
              <p>No negative marking for unattempted questions. Accuracy is key.</p>
            </div>
            <div className="lp-info-card">
              <span className="lp-card-label">Pass Criteria</span>
              <h3>60% (270 / 450)</h3>
              <p>Minimum 270 marks required to qualify for the oral interview.</p>
            </div>
          </div>

          <h3 className="lp-stage-heading lp-stage-heading-2">Stage 2 — Oral Interview</h3>
          <div className="lp-cards-4">
            <div className="lp-info-card">
              <span className="lp-card-label">Eligibility</span>
              <h3>By Invitation Only</h3>
              <p>Students who pass the Stage 1 written exam appear for the Stage 2 oral interview before the licence is granted.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="lp-section">
        <div className="lp-container">
          <div className="lp-section-head">
            <h2>Coaching Programs & Subscriptions</h2>
            <p>Choose a plan that fits your exam target. Instant activation upon payment.</p>
          </div>
          <div className="lp-pricing-grid">
            {!activeSub && (
              <div className="lp-price-card">
                <div className="lp-plan-name">Starter (Free)</div>
                <div className="lp-plan-price">₹0 <span>/ forever</span></div>
                <ul className="lp-check-list">
                  <li>Syllabus Explorer</li>
                  <li>Basic Study Roadmap PDF</li>
                </ul>
                {user ? (
                  <Link href="/dashboard" className="lp-btn lp-btn-outline lp-btn-block">Go To Dashboard</Link>
                ) : (
                  <button className="lp-btn lp-btn-outline lp-btn-block" onClick={() => setAuthMode("signup")}>
                    Get Started Free
                  </button>
                )}
              </div>
            )}

            <div className="lp-price-card lp-featured">
              <div className="lp-popular-badge">Most Popular</div>
              <div className="lp-plan-name">F-Card Pro Batch</div>
              <div className="lp-plan-price">₹{formatINR(fcardPrice)} <span>/ {monthsLabel(fcardMonths)}</span></div>
              <ul className="lp-check-list">
                <li>8 Full-Length CBT Mock Tests (+3/-1)</li>
                <li>Sectional Mock Tests Included</li>
                <li>Previous Year Question Papers (2019–2026) Included</li>
                <li>Free Study Material Included</li>
                <li>Total 3000 MCQs with Solutions</li>
              </ul>
              {!user ? (
                <button
                  className="lp-btn lp-btn-primary lp-btn-block"
                  onClick={() => requireAuthThen(() => {})}
                >
                  Subscribe — ₹{formatINR(fcardPrice)}
                </button>
              ) : activeSub?.plan_type === "fcard_pro" ? (
                <Link href="/dashboard" className="lp-btn lp-btn-primary lp-btn-block">
                  ✓ Active — Go To Dashboard
                </Link>
              ) : (
                <CheckoutButton
                  planKey="fcard_pro"
                  studentName={profile?.full_name}
                  studentEmail={user.email}
                  className="lp-btn lp-btn-primary lp-btn-block"
                  label={`Subscribe — ₹${formatINR(fcardPrice)}`}
                />
              )}
            </div>

            <div className="lp-price-card">
              <div className="lp-plan-name">G-Card Fast-Track</div>
              <div className="lp-plan-price">₹{formatINR(gcardPrice)} <span>/ {monthsLabel(gcardMonths)}</span></div>
              <ul className="lp-check-list">
                <li>Customs Act, Tariff & ICEGATE Essentials</li>
                <li>8 G-Card Specific Mock Tests</li>
                <li>Sectional Mock Tests Included</li>
                <li>Practical Import/Export Documentation</li>
                <li>Free Study Material Included</li>
              </ul>
              {user && activeSub?.plan_type === "gcard_fasttrack" ? (
                <Link href="/dashboard" className="lp-btn lp-btn-outline lp-btn-block">
                  ✓ Active — Go To Dashboard
                </Link>
              ) : (
                // Purchases for this plan are paused for now — re-enable by
                // restoring the CheckoutButton block this replaced.
                <button className="lp-btn lp-btn-outline lp-btn-block" disabled>
                  Currently Unavailable
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Syllabus Explorer */}
      <section id="syllabus" className="lp-section lp-section-alt">
        <div className="lp-container">
          <div className="lp-section-head">
            <h2>Regulation 6(7) Syllabus Explorer</h2>
            <p>Filter key topics covered in the CBLR F-Card written examination.</p>
          </div>
          <div className="lp-tabs">
            {[
              { k: "all", label: "All Topics" },
              { k: "act", label: "Customs Act & Rules" },
              { k: "tariff", label: "Tariff & Valuation" },
              { k: "ops", label: "ICEGATE & Compliance" },
            ].map((t) => (
              <button
                key={t.k}
                className={`lp-tab ${syllabusCat === t.k ? "lp-active" : ""}`}
                onClick={() => setSyllabusCat(t.k)}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="lp-syllabus-grid">
            {filteredSyllabus.map((i) => (
              <div key={i.title} className="lp-syl-card">
                <span>{i.tag}</span>
                <h4>{i.title}</h4>
                <p>{i.desc}</p>
              </div>
            ))}
          </div>
          <p style={{ marginTop: "1.5rem", textAlign: "center" }}>
            <Link href="/syllabus" className="lp-btn lp-btn-outline lp-btn-sm">
              View Full CBLR Syllabus →
            </Link>
          </p>
        </div>
      </section>

      {/* Eligibility Checker */}
      <section id="eligibility" className="lp-section">
        <div className="lp-container">
          <div className="lp-section-head">
            <h2>Eligibility Criteria</h2>
            <p>Who can apply for the CBLR F-Card and G-Card exams — the two cards have separate eligibility rules.</p>
          </div>

          <h3 className="lp-stage-heading">F-Card — Customs Broker Licence (CBLR 2018, Regulation 5 &amp; 6)</h3>
          <div className="lp-cards-4" style={{ marginBottom: "40px" }}>
            <div className="lp-info-card">
              <span className="lp-card-label">Citizenship & Capacity</span>
              <h3>Citizen of India</h3>
              <p>Must be of sound mind and not adjudicated insolvent.</p>
            </div>
            <div className="lp-info-card">
              <span className="lp-card-label">Identity Documents</span>
              <h3>Aadhaar & PAN</h3>
              <p>Must hold a valid Aadhaar number and a valid PAN card.</p>
            </div>
            <div className="lp-info-card">
              <span className="lp-card-label">Clean Record</span>
              <h3>No Penalty or Conviction</h3>
              <p>Not penalised under the Customs Act, Central Excise Act 1944, Finance Act 1994, CGST/IGST Act 2017, and not convicted by a court, with no criminal proceeding pending.</p>
            </div>
            <div className="lp-info-card">
              <span className="lp-card-label">Qualification — Route A</span>
              <h3>Graduate + Professional Degree</h3>
              <p>Graduate from a recognised university, plus CA / CS / MBA / LLM / ACMA / FCMA (or equivalent), or a Diploma in Customs Clearance work from a recognised institute.</p>
            </div>
            <div className="lp-info-card">
              <span className="lp-card-label">Qualification — Route B</span>
              <h3>2+ Years as G-Card Holder</h3>
              <p>At least two years' experience in customs broker work as a G-Card holder, in place of Route A's degree.</p>
            </div>
            <div className="lp-info-card">
              <span className="lp-card-label">Financial Viability</span>
              <h3>Assets ≥ ₹5,00,000</h3>
              <p>A certificate from a Scheduled Bank, or other proof acceptable to the Commissioner, showing assets of not less than five lakh rupees.</p>
            </div>
            <div className="lp-info-card">
              <span className="lp-card-label">Exam Stages</span>
              <h3>Written Exam + Oral Interview</h3>
              <p>Conducted by NACIN under Regulation 6. The oral interview happens only after you clear the written exam — both must be cleared for the licence.</p>
            </div>
          </div>

          <h3 className="lp-stage-heading">G-Card — Customs Broker's Employee (CBLR 2018, Regulation 13)</h3>
          <div className="lp-cards-4" style={{ marginBottom: "40px" }}>
            <div className="lp-info-card">
              <span className="lp-card-label">Employment</span>
              <h3>Employee of a Customs Broker</h3>
              <p>You must be employed by a licensed Customs Broker and approved by the Deputy / Assistant Commissioner of Customs. A new employee starts as an H-Card holder.</p>
            </div>
            <div className="lp-info-card">
              <span className="lp-card-label">Qualification</span>
              <h3>10+2 or Equivalent</h3>
              <p>A pass in 10+2 (or an equivalent examination) is the educational requirement — no degree needed.</p>
            </div>
            <div className="lp-info-card">
              <span className="lp-card-label">Citizenship & Identity</span>
              <h3>Indian Citizen with Aadhaar</h3>
              <p>Must be an Indian citizen holding a valid Aadhaar number.</p>
            </div>
            <div className="lp-info-card">
              <span className="lp-card-label">Attempts</span>
              <h3>4 Attempts</h3>
              <p>An H-Card holder gets up to four attempts, counted from the date of appointment, to pass the G-Card examination.</p>
            </div>
            <div className="lp-info-card">
              <span className="lp-card-label">Exam Stages</span>
              <h3>Written Exam Only — No Interview</h3>
              <p>The G-Card exam is a written examination conducted by the Customs Commissionerate under Regulation 13(5). There is no oral interview.</p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="lp-section">
        <div className="lp-container">
          <div className="lp-section-head">
            <h2>Frequently Asked Questions</h2>
          </div>
          <div className="lp-faq-list">
            {FAQS.map((f, idx) => (
              <div key={idx} className={`lp-faq-item ${openFaq === idx ? "lp-open" : ""}`}>
                <button className="lp-faq-q" onClick={() => setOpenFaq(openFaq === idx ? null : idx)}>
                  {f.q}
                </button>
                <div className="lp-faq-a">{f.a}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Counselling Form */}
      <ContactSection settings={settings} onToast={showToast} />

      {/* Footer */}
      <footer className="lp-footer">
        <div className="lp-container lp-footer-inner">
          <div className="lp-footer-brand">
            <svg className="lp-logo-mark lp-logo-mark-sm" width="28" height="28" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path d="M20 2 L36 8 V19 C36 29 29.5 35.5 20 38 C10.5 35.5 4 29 4 19 V8 Z" fill="#f59e0b" stroke="#0f172a" strokeWidth="1.5" />
              <text x="20" y="24.5" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="800" fontSize="13" fill="#0f172a">AA</text>
            </svg>
            <span>Aspire Academy</span>
          </div>
          <p>© {new Date().getFullYear()} Aspire Academy (cblrexam.com). All rights reserved.</p>
          <p>Built for CBLR F-Card & G-Card Aspirants</p>
        </div>
      </footer>

      {authMode && <AuthModal initialMode={authMode} onClose={() => setAuthMode(null)} />}

      {toast && <div className="lp-toast">{toast}</div>}
    </div>
  );
}
