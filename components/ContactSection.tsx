"use client";

import { useState } from "react";
import { submitCounselling } from "@/lib/counselling";
import "@/app/landing.css";

// "Book a Free Counselling Call" section: form + Get In Touch details + map.
// Used on the home page and on the Contact page, so both always look the same.
// Phone, email, address and social links come from Admin -> Settings.
export default function ContactSection({
  settings,
  onToast,
}: {
  settings: Record<string, string>;
  onToast?: (msg: string) => void;
}) {
  const contactEmail = settings.contact_email || "info@cblrexam.com";
  const contactPhone = settings.contact_phone || "";
  const officeAddress = settings.office_address || "";
  const igLink = settings.social_instagram || "";
  const tgLink = settings.social_telegram || "";
  const ytLink = settings.social_youtube || "";

  const [contactName, setContactName] = useState("");
  const [contactCountryCode, setContactCountryCode] = useState("+91");
  const [contactPhoneInput, setContactPhoneInput] = useState("");
  const [contactMsg, setContactMsg] = useState("");
  const [contactLoading, setContactLoading] = useState(false);
  const [localToast, setLocalToast] = useState("");

  function showToast(msg: string) {
    if (onToast) {
      onToast(msg);
    } else {
      setLocalToast(msg);
      setTimeout(() => setLocalToast(""), 3200);
    }
  }

  async function handleContactSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setContactLoading(true);
    const result = await submitCounselling({
      name: contactName,
      countryCode: contactCountryCode,
      phone: contactPhoneInput,
      message: contactMsg,
    });
    setContactLoading(false);
    if (!result.ok) {
      showToast(result.error);
      return;
    }
    showToast(
      result.emailed
        ? "Request received! Our mentor will contact you shortly."
        : "Request received! (Saved — email notification may be delayed.)"
    );
    setContactName("");
    setContactPhoneInput("");
    setContactMsg("");
  }

  return (
    <>
      <section id="contact" className="lp-section lp-contact-section">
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
      {localToast && (
        <div className="cblr-landing">
          <div className="lp-toast">{localToast}</div>
        </div>
      )}
    </>
  );
}
