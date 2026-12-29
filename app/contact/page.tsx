import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact Aspire Academy for the CBLR exam (Customs Broker Licence Regulations) test series — phone, email, and office address.",
};

export default function ContactPage() {
  return (
    <>
      <Navbar />
      <PageHero tag="Contact" title="Contact" accent="Us">
        Have a question about the CBLR exam, our plans or your account? Write to us and we will get back to you.
      </PageHero>
      <main className="container-page py-12">
        <div className="mx-auto max-w-3xl">
          <div className="card border-l-4 border-l-brand-500 p-6">
            <p className="text-xs font-bold uppercase tracking-wide text-brand-600">Email</p>
            <p className="mt-2 text-slate-600">For any question or help, write to us:</p>
            <a href="mailto:info@cblrexam.com" className="mt-3 inline-block text-lg font-semibold text-navy-900 hover:text-brand-600">
              info@cblrexam.com
            </a>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
