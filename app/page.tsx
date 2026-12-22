import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        {/* HERO */}
        <section className="relative overflow-hidden bg-gradient-to-b from-brand-900 via-brand-800 to-brand-700">
          <div className="container-page py-20 sm:py-28">
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-brand-100">
                CBLR EXAM • CUSTOMS BROKERS LICENSING REGULATIONS
              </span>
              <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
                Crack the CBLR Exam with India&apos;s Focused Test Series
              </h1>
              <p className="mt-5 text-lg text-brand-100">
                Sectional tests, full-length combined mocks aur previous year questions — sab ek jagah, Aspire Academy ke saath.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link href="/test-series" className="btn-primary bg-accent-500 hover:bg-accent-600 px-8 py-3.5 text-base">
                  Test Series Dekhiye — ₹1,000/year
                </Link>
                <Link href="/signup" className="btn-secondary bg-white/10 border-white/20 text-white hover:bg-white/20 px-8 py-3.5 text-base">
                  Free Account Banaiye
                </Link>
              </div>
            </div>
          </div>
          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-50 to-transparent" />
        </section>

        {/* FEATURES */}
        <section className="container-page py-16">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold text-slate-900">Kya Milega Aapko</h2>
            <p className="mt-3 text-slate-500">
              Ek saal ki validity mein poora exam prep ka setup.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: "Sectional Tests",
                desc: "Topic-wise tests, har section ko alag se mazboot karne ke liye.",
                icon: "📚",
              },
              {
                title: "Combined Mock Test",
                desc: "150 questions, 2.5 ghante — bilkul asli exam jaisa pattern.",
                icon: "⏱️",
              },
              {
                title: "Previous Year Questions",
                desc: "Pichle saalon ke asli paper, practice ke liye.",
                icon: "📝",
              },
              {
                title: "Instant Result",
                desc: "Test submit karte hi score aur sahi-galat jawab turant dikhte hain.",
                icon: "⚡",
              },
              {
                title: "Mobile & Laptop Dono Par",
                desc: "Jahan se chahein, wahan se test dijiye — koi app download nahi karna.",
                icon: "📱",
              },
              {
                title: "Secure Payment",
                desc: "UPI, card, netbanking — Razorpay ke through safe payment.",
                icon: "🔒",
              },
            ].map((f) => (
              <div key={f.title} className="card p-6">
                <div className="text-3xl">{f.icon}</div>
                <h3 className="mt-4 text-lg font-semibold text-slate-900">{f.title}</h3>
                <p className="mt-2 text-sm text-slate-500">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* PRICING */}
        <section className="bg-white py-16">
          <div className="container-page">
            <div className="mx-auto max-w-md">
              <div className="card border-2 border-brand-600 p-8 text-center">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-brand-600">
                  CBLR Test Series
                </h3>
                <div className="mt-4 flex items-baseline justify-center gap-1">
                  <span className="text-5xl font-extrabold text-slate-900">₹1,000</span>
                  <span className="text-slate-500">/ 1 year</span>
                </div>
                <ul className="mt-6 space-y-3 text-left text-sm text-slate-600">
                  {[
                    "Sabhi sectional tests",
                    "Combined full-length mocks",
                    "Previous year question papers",
                    "1 saal ki poori validity",
                    "Unlimited re-attempts",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="mt-0.5 text-green-600">✓</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/test-series" className="btn-primary mt-8 w-full py-3.5 text-base">
                  Abhi Shuru Karein
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
