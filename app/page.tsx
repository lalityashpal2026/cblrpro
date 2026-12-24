"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";
import AuthModal from "@/components/AuthModal";
import CheckoutButton from "@/components/CheckoutButton";
import "./landing.css";

const SYLLABUS_DATA = [
  { cat: "act", tag: "Customs Act", title: "Definitions, Levy & Exemption", desc: "Sections 1–28, Customs duties, exemptions, and refunds." },
  { cat: "act", tag: "Customs Act", title: "Import & Export Procedures", desc: "Bill of Entry, Shipping Bill, warehousing, and baggage rules." },
  { cat: "tariff", tag: "Tariff", title: "HSN Classification & GIR", desc: "General Rules of Interpretation (1–6) and Section/Chapter notes." },
  { cat: "tariff", tag: "Valuation", title: "Customs Valuation Rules 2007", desc: "Transaction value, Rule 4–9 hierarchy, and loading adjustments." },
  { cat: "ops", tag: "ICEGATE", title: "EDI, SWIFT & e-Sanchit", desc: "Single Window PGAs (FSSAI, BIS, AQCS, CDSCO) and digital filings." },
  { cat: "ops", tag: "Compliance", title: "CBLR 2018 Regulations", desc: "Obligations of Customs Broker (Reg 10), penalties, and appeals." },
];

const QUIZ_QUESTIONS = [
  { q: "1. What is the passing score in the CBLR Regulation 6 written exam?", opts: ["225/450", "250/450", "270/450", "300/450"], ans: 2, exp: "Candidates must score 60% (270 out of 450) to qualify." },
  { q: "2. Which rule deals with obligations of a Customs Broker under CBLR 2018?", opts: ["Regulation 5", "Regulation 6", "Regulation 10", "Regulation 14"], ans: 2, exp: "Regulation 10 specifies the core obligations of a Customs Broker." },
  { q: "3. Which portal is used to upload supporting documents digitally for Bills of Entry?", opts: ["e-Sanchit", "ODeX", "DGFT", "GSTN"], ans: 0, exp: "e-Sanchit enables paperless uploading of supporting documents on ICEGATE." },
  { q: "4. Under the Customs Valuation Rules 2007, what is the primary method of valuation?", opts: ["Computed Value", "Deductive Value", "Transaction Value", "Residual Method"], ans: 2, exp: "Transaction Value (Rule 3) is the primary basis for customs valuation." },
  { q: "5. Negative marking for each incorrect answer in the CBLR exam is:", opts: ["0.25 marks", "0.50 marks", "1 mark", "No negative marking"], ans: 2, exp: "Each correct answer awards +3 marks and each wrong answer deducts -1 mark." },
];

const FAQS = [
  { q: "Is student login required to attempt the free mock quiz?", a: "No, you can try the 5-question mini-mock freely. Creating an account lets you track progress and access paid full-length mock tests." },
  { q: "How does the payment and subscription activation work?", a: "Once logged in, click any Subscribe button to open Razorpay checkout. After payment is verified your plan is activated instantly." },
  { q: "What is the passing score for the CBLR F-Card exam?", a: "You need 60% marks (270 out of 450) in the written examination to qualify for the oral examination." },
];

export default function HomePage() {
  const supabase = createClient();
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<any>(null);
  const [activeSub, setActiveSub] = useState<any>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [authMode, setAuthMode] = useState<null | "login" | "signup">(null);
  const [settings, setSettings] = useState<Record<string, string>>({});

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
      .maybeSingle()
      .then(({ data }) => setActiveSub(data));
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

  // ---------- Eligibility Checker ----------
  const [eligDegree, setEligDegree] = useState("grad");
  const [eligExp, setEligExp] = useState(3);
  const [eligResult, setEligResult] = useState<null | { ok: boolean; text: string }>(null);

  function checkEligibility() {
    const eligible = eligDegree === "gcard" || (eligDegree === "mba" && eligExp >= 2) || (eligDegree === "grad" && eligExp >= 3);
    setEligResult({
      ok: eligible,
      text: eligible
        ? "Eligible! You meet the general Regulation 5 criteria for the CBLR F-Card exam."
        : "Not yet eligible under standard rules. Check if you qualify under G-Card experience or postgraduate relaxation.",
    });
  }

  // ---------- Mini Mock Quiz ----------
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState({ score: 0, correctCount: 0 });

  function submitQuiz() {
    let sc = 0;
    let cc = 0;
    QUIZ_QUESTIONS.forEach((item, idx) => {
      const picked = quizAnswers[idx];
      if (picked !== undefined) {
        if (picked === item.ans) {
          sc += 3;
          cc++;
        } else {
          sc -= 1;
        }
      }
    });
    setQuizScore({ score: sc, correctCount: cc });
    setQuizSubmitted(true);
  }
  function resetQuiz() {
    setQuizAnswers({});
    setQuizSubmitted(false);
  }

  // ---------- FAQ ----------
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  // ---------- Contact form ----------
  const [contactName, setContactName] = useState("");
  const [contactCountryCode, setContactCountryCode] = useState("+91");
  const [contactPhoneInput, setContactPhoneInput] = useState("");
  const [contactMsg, setContactMsg] = useState("");
  const [contactLoading, setContactLoading] = useState(false);

  async function handleContactSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!/^[6-9][0-9]{9}$/.test(contactPhoneInput)) {
      showToast("Please enter a valid 10-digit mobile number.");
      return;
    }
    setContactLoading(true);
    const fullPhone = contactCountryCode + contactPhoneInput;

    // 1. Save to our own database first (this is the source of truth; always
    //    shows up in Admin -> Inquiries even if the email below fails).
    let dbOk = false;
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: contactName,
          phone: fullPhone,
          message: contactMsg,
        }),
      });
      dbOk = res.ok;
    } catch {
      dbOk = false;
    }

    if (!dbOk) {
      showToast("Something went wrong. Please try again.");
      setContactLoading(false);
      return;
    }

    // 2. Email notification — sent directly from the browser to Web3Forms.
    //    (Web3Forms blocks server-to-server requests from hosts like Vercel as a
    //    bot, but accepts normal browser requests, so this runs here instead of
    //    on our own server.) Web3Forms access keys are meant to be public.
    const web3formsKey = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY;
    let emailed = false;
    if (web3formsKey) {
      try {
        const emailRes = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            access_key: web3formsKey,
            subject: "New Counselling Request - Aspire Academy",
            from_name: "cblrexam.com Website",
            name: contactName,
            phone: fullPhone,
            message: contactMsg || "(no query provided)",
          }),
        });
        const emailData = await emailRes.json().catch(() => ({}));
        emailed = !!emailData.success;
      } catch {
        emailed = false;
      }
    }

    showToast(
      emailed
        ? "Request received! Our mentor will contact you shortly."
        : "Request received! (Saved — email notification may be delayed.)"
    );
    setContactName("");
    setContactPhoneInput("");
    setContactMsg("");
    setContactLoading(false);
  }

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
            <span className="lp-brand-badge">AA</span>
            <span>
              Aspire <strong>Academy</strong>
            </span>
          </a>
          <nav className={`lp-nav-links ${menuOpen ? "lp-open" : ""}`}>
            <a href="#exam-snapshot" onClick={() => setMenuOpen(false)}>2027 Exam</a>
            <Link href="/syllabus" onClick={() => setMenuOpen(false)}>Syllabus</Link>
            <a href="#eligibility" onClick={() => setMenuOpen(false)}>Eligibility</a>
            <a href="#pricing" onClick={() => setMenuOpen(false)}>Plans</a>
            <a href="#mock-quiz" onClick={() => setMenuOpen(false)}>Free Mock</a>
            <Link href="/resources" onClick={() => setMenuOpen(false)}>Resources</Link>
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
            <div className="lp-pill-tag">Target: March 2027 CBLR F-Card & G-Card Exam</div>
            <h1>
              Crack the <span className="lp-accent">CBLR Exam</span> with Practical Customs Mentorship
            </h1>
            <p className="lp-hero-sub">
              Structured coaching by an active F-Card holder & Customs Broker. Master Customs Act 1962, Tariff, ICEGATE, SWIFT, and Regulation 6(7) with real-world case studies and mock tests.
            </p>
            <div className="lp-hero-cta">
              <a href="#pricing" className="lp-btn lp-btn-primary lp-btn-lg">Explore Courses & Plans</a>
              <a href="#mock-quiz" className="lp-btn lp-btn-secondary lp-btn-lg">Try Free Mini-Mock</a>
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
              <li>Regulation 6(7) Chapter-wise Notes</li>
              <li>Full-length CBT Mock Tests</li>
              <li>Live Doubt Clearing & Case Studies</li>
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
            <div className="lp-price-card">
              <div className="lp-plan-name">Starter (Free)</div>
              <div className="lp-plan-price">₹0 <span>/ forever</span></div>
              <ul className="lp-check-list">
                <li>Syllabus Explorer & Eligibility Checker</li>
                <li>Mini-Mock Quiz (5 Questions)</li>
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

            <div className="lp-price-card lp-featured">
              <div className="lp-popular-badge">Most Popular</div>
              <div className="lp-plan-name">F-Card Pro Batch</div>
              <div className="lp-plan-price">₹4,999 <span>/ 6 months</span></div>
              <ul className="lp-check-list">
                <li>Complete Regulation 6(7) Video Lectures</li>
                <li>15 Full-Length CBT Mock Tests (+3/-1)</li>
                <li>Chapter-wise Bare Act Summaries</li>
                <li>Live Doubt Sessions & WhatsApp Group</li>
              </ul>
              {!user ? (
                <button
                  className="lp-btn lp-btn-primary lp-btn-block"
                  onClick={() => requireAuthThen(() => {})}
                >
                  Subscribe — ₹4,999
                </button>
              ) : (
                <CheckoutButton
                  planKey="fcard_pro"
                  studentName={profile?.full_name}
                  studentEmail={user.email}
                  className="lp-btn lp-btn-primary lp-btn-block"
                  label="Subscribe — ₹4,999"
                />
              )}
            </div>

            <div className="lp-price-card">
              <div className="lp-plan-name">G-Card Fast-Track</div>
              <div className="lp-plan-price">₹2,499 <span>/ 3 months</span></div>
              <ul className="lp-check-list">
                <li>Customs Act, Tariff & ICEGATE Essentials</li>
                <li>8 G-Card Specific Mock Tests</li>
                <li>Practical Import/Export Documentation</li>
                <li>Interview Preparation Guide</li>
              </ul>
              {!user ? (
                <button
                  className="lp-btn lp-btn-outline lp-btn-block"
                  onClick={() => requireAuthThen(() => {})}
                >
                  Subscribe — ₹2,499
                </button>
              ) : (
                <CheckoutButton
                  planKey="gcard_fasttrack"
                  studentName={profile?.full_name}
                  studentEmail={user.email}
                  className="lp-btn lp-btn-outline lp-btn-block"
                  label="Subscribe — ₹2,499"
                />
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
            <h2>Regulation 5 Eligibility Checker</h2>
            <p>Check if you meet the educational and experience requirements for the F-Card exam.</p>
          </div>

          <h3 className="lp-stage-heading">Regulation 5 — Eligibility Criteria (CBLR 2018, as amended)</h3>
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
          </div>
          <p className="lp-tiny-note" style={{ marginBottom: "24px" }}>
            Retired Group A IRS (Customs &amp; Central Excise) officers with 5+ years in a Group A post are exempt from the qualification clause above, if the other conditions are met.
          </p>

          <div className="lp-elig-card">
            <div className="lp-form-row">
              <div className="lp-form-group">
                <label>Highest Qualification</label>
                <select value={eligDegree} onChange={(e) => setEligDegree(e.target.value)}>
                  <option value="grad">Graduate / B.Tech / B.Com / B.Sc</option>
                  <option value="mba">MBA / Masters Degree / CA / ICWA</option>
                  <option value="gcard">G-Card Holder (3+ yrs experience)</option>
                  <option value="12th">12th Pass / Diploma</option>
                </select>
              </div>
              <div className="lp-form-group">
                <label>Customs / Logistics Experience (Years)</label>
                <input type="number" min={0} max={40} value={eligExp} onChange={(e) => setEligExp(Number(e.target.value))} />
              </div>
            </div>
            <button className="lp-btn lp-btn-primary" onClick={checkEligibility}>Check Eligibility</button>
            {eligResult && (
              <div className={`lp-elig-result ${eligResult.ok ? "lp-ok" : "lp-no"}`}>{eligResult.text}</div>
            )}
          </div>
        </div>
      </section>

      {/* Free Mini-Mock Quiz */}
      <section id="mock-quiz" className="lp-section lp-section-alt">
        <div className="lp-container">
          <div className="lp-section-head">
            <h2>Free CBLR Mini-Mock Quiz</h2>
            <p>Test your knowledge with 5 exam-level questions (+3 / -1 marking).</p>
          </div>
          <div className="lp-quiz-box">
            <div>
              {QUIZ_QUESTIONS.map((item, idx) => (
                <div key={idx} className="lp-quiz-q">
                  <p>{item.q}</p>
                  {item.opts.map((o, oi) => (
                    <label key={oi} className="lp-quiz-opt">
                      <input
                        type="radio"
                        name={`q${idx}`}
                        checked={quizAnswers[idx] === oi}
                        onChange={() => setQuizAnswers((prev) => ({ ...prev, [idx]: oi }))}
                      />{" "}
                      {o}
                    </label>
                  ))}
                  {quizSubmitted && (
                    <div className="lp-quiz-exp">
                      <strong>Explanation:</strong> {item.exp}
                    </div>
                  )}
                </div>
              ))}
            </div>
            <div className="lp-quiz-actions">
              {!quizSubmitted ? (
                <button className="lp-btn lp-btn-primary" onClick={submitQuiz}>Submit & See Explanations</button>
              ) : (
                <button className="lp-btn lp-btn-outline" onClick={resetQuiz}>Retake Quiz</button>
              )}
            </div>
            {quizSubmitted && (
              <div className="lp-quiz-score">
                Score: {quizScore.score} / 15 ({quizScore.correctCount} / 5 correct)
              </div>
            )}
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
      <section id="contact" className="lp-section lp-section-alt">
        <div className="lp-container">
          <div className="lp-section-head">
            <h2>Book a Free Counselling Call</h2>
            <p>Have questions about eligibility, batch timings, or F-Card vs G-Card? Drop your details.</p>
          </div>

          <div className="lp-contact-grid">
            <form className="lp-contact-form" onSubmit={handleContactSubmit}>
              <div className="lp-form-row">
                <div className="lp-form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Rahul Sharma"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                  />
                </div>
                <div className="lp-form-group">
                  <label>WhatsApp / Phone Number</label>
                  <div style={{ display: "flex", gap: 8 }}>
                    <select
                      value={contactCountryCode}
                      onChange={(e) => setContactCountryCode(e.target.value)}
                      style={{ flex: "0 0 auto", width: 90 }}
                    >
                      <option value="+91">+91 (India)</option>
                      <option value="+1">+1 (US/Canada)</option>
                      <option value="+44">+44 (UK)</option>
                      <option value="+971">+971 (UAE)</option>
                      <option value="+977">+977 (Nepal)</option>
                    </select>
                    <input
                      type="tel"
                      required
                      inputMode="numeric"
                      pattern="[6-9][0-9]{9}"
                      maxLength={10}
                      title="Enter a valid 10-digit mobile number"
                      placeholder="98XXXXXXXX"
                      value={contactPhoneInput}
                      onChange={(e) =>
                        setContactPhoneInput(e.target.value.replace(/\D/g, "").slice(0, 10))
                      }
                      style={{ flex: 1 }}
                    />
                  </div>
                </div>
              </div>
              <div className="lp-form-group">
                <label>Your Query</label>
                <textarea
                  rows={3}
                  placeholder="Ask about March 2027 batch, eligibility, etc."
                  value={contactMsg}
                  onChange={(e) => setContactMsg(e.target.value)}
                ></textarea>
              </div>
              <button type="submit" disabled={contactLoading} className="lp-btn lp-btn-primary">
                {contactLoading ? "Sending..." : "Request Callback"}
              </button>
            </form>

            <div className="lp-contact-info">
              <h3>Get In Touch</h3>
              {contactPhone && (
                <a href={`tel:${contactPhone}`} className="lp-contact-row">
                  📞 {contactPhone}
                </a>
              )}
              <a href={`mailto:${contactEmail}`} className="lp-contact-row">
                ✉️ {contactEmail}
              </a>
              {officeAddress && <p className="lp-contact-row">📍 {officeAddress}</p>}

              {(igLink || tgLink || ytLink) && (
                <div className="lp-social-links">
                  {igLink && (
                    <a href={igLink} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                      Instagram
                    </a>
                  )}
                  {tgLink && (
                    <a href={tgLink} target="_blank" rel="noopener noreferrer" aria-label="Telegram">
                      Telegram
                    </a>
                  )}
                  {ytLink && (
                    <a href={ytLink} target="_blank" rel="noopener noreferrer" aria-label="YouTube">
                      YouTube
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          {officeAddress && (
            <div className="lp-map-wrap">
              <iframe
                title="Office Location"
                width="100%"
                height="320"
                style={{ border: 0, borderRadius: "var(--radius)" }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                src={`https://www.google.com/maps?q=${encodeURIComponent(officeAddress)}&output=embed`}
              />
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="lp-footer">
        <div className="lp-container lp-footer-inner">
          <p>© {new Date().getFullYear()} Aspire Academy (cblrexam.com). All rights reserved.</p>
          <p>Built for CBLR F-Card & G-Card Aspirants</p>
        </div>
      </footer>

      {authMode && <AuthModal initialMode={authMode} onClose={() => setAuthMode(null)} />}

      {toast && <div className="lp-toast">{toast}</div>}
    </div>
  );
}
