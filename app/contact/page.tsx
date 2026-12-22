import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function ContactPage() {
  return (
    <>
      <Navbar />
      <main className="container-page py-16">
        <div className="mx-auto max-w-2xl">
          <h1 className="text-3xl font-bold text-slate-900">Humse Sampark Karein</h1>
          <div className="card mt-6 p-6">
            <p className="text-slate-600">Koi sawaal ho ya help chahiye ho, hamein likhiye:</p>
            <p className="mt-3 text-lg font-semibold text-brand-600">info@cblrexam.com</p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
