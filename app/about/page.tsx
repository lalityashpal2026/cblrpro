import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main className="container-page py-16">
        <div className="mx-auto max-w-2xl">
          <h1 className="text-3xl font-bold text-slate-900">Aspire Academy Ke Baare Mein</h1>
          <p className="mt-4 text-slate-600 leading-relaxed">
            Aspire Academy CBLR (Customs Brokers Licensing Regulations) exam ki taiyari karne wale
            students ke liye banayi gayi hai. Hamara maksad hai focused, exam-pattern ke mutabik
            test series dena, jisse students apni preparation ko sahi disha mein le ja sakein.
          </p>
          <p className="mt-4 text-slate-600 leading-relaxed">
            Hamari test series mein sectional tests, combined full-length mocks aur previous year
            questions shamil hain — ek hi platform par, mobile aur laptop dono par aasani se chalne
            wala.
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
