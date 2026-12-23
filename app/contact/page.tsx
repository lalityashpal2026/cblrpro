import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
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
      <main className="container-page py-16">
        <div className="mx-auto max-w-2xl">
          <h1 className="text-3xl font-bold text-slate-900">Contact Us</h1>
          <div className="card mt-6 p-6">
            <p className="text-slate-600">For any question or help, write to us:</p>
            <p className="mt-3 text-lg font-semibold text-brand-600">info@cblrexam.com</p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
