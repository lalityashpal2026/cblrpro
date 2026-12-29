import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ContactSection from "@/components/ContactSection";
import { createClient } from "@/lib/supabase/server";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact Aspire Academy for the CBLR exam (Customs Broker Licence Regulations) test series — book a free counselling call, phone, email, and office address.",
};

// Phone, email and address are edited in Admin -> Settings, so always read the latest values.
export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const supabase = createClient();
  const { data } = await supabase.from("site_settings").select("key, value");
  const settings: Record<string, string> = {};
  (data || []).forEach((row) => (settings[row.key] = row.value));

  return (
    <>
      <Navbar />
      <h1 className="sr-only">Contact Aspire Academy</h1>
      {/* Same section as on the home page; .cblr-landing gives it the home page's base styles */}
      <div className="cblr-landing">
        <ContactSection settings={settings} />
      </div>
      <Footer />
    </>
  );
}
