"use client";

import {
  CheckCircle2,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Truck,
} from "lucide-react";
import React, { useState } from "react";
import { PublicShell } from "@/components/site/public-shell";
import { useI18n } from "@/i18n/provider";

export default function ContactsPage() {
  const { locale, t } = useI18n();
  const [venueName, setVenueName] = useState("");
  const [contact, setContact] = useState("");
  const [quantity, setQuantity] = useState("5");
  const [comment, setComment] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          venueName,
          contact,
          quantity,
          comment,
          website,
        }),
      });

      if (!res.ok) {
        setError(res.status === 429 ? t.cart.retry : t.cart.failed);
        return;
      }
      setDone(true);
    } catch {
      setError("Network error. Please call +373 76 720 214.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PublicShell>
      <section className="dt-blueprint-grid border-b border-[#1e1e1e] px-4 sm:px-6 py-16 sm:py-20">
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Showroom & Direct Messengers */}
          <div className="lg:col-span-6 space-y-6">
            <div className="dt-eyebrow">
              <MapPin size={13} className="text-[#6798ff]" />
              <span>{t.common.addressLabel}</span>
            </div>

            <h1 className="text-[36px] sm:text-[56px] font-medium leading-[1.12] tracking-[-0.03em] text-white">
              {t.nav.contacts}
            </h1>

            <p className="text-[16px] leading-[1.6] text-[#a7a7a7]">
              {t.footer.tagline}
            </p>

            {/* Contact Info Cards */}
            <div className="space-y-3">
              <div className="dt-card p-5 flex items-start gap-3.5">
                <MapPin size={18} className="text-[#6798ff] shrink-0 mt-0.5" />
                <div>
                  <div className="font-mono text-[12px] uppercase text-[#a7a7a7]">
                    {t.common.addressLabel}
                  </div>
                  <div className="text-[17px] font-medium text-white mt-0.5">
                    {t.common.addressValue}
                  </div>
                </div>
              </div>

              <div className="dt-card p-5 flex items-start gap-3.5">
                <Phone size={18} className="text-[#6798ff] shrink-0 mt-0.5" />
                <div>
                  <div className="font-mono text-[12px] uppercase text-[#a7a7a7]">
                    {t.common.phoneLabel}
                  </div>
                  <a
                    href="tel:+37376720214"
                    className="text-[18px] font-mono font-semibold text-white hover:text-[#6798ff] mt-0.5 block"
                  >
                    {t.common.phoneValue}
                  </a>
                </div>
              </div>

              <div className="dt-card p-5 flex items-start gap-3.5">
                <Truck size={18} className="text-[#6798ff] shrink-0 mt-0.5" />
                <div>
                  <div className="font-mono text-[12px] uppercase text-[#a7a7a7]">
                    {t.cart.delivery}
                  </div>
                  <div className="text-[15px] text-white mt-0.5">
                    {t.common.freeDeliveryMd}
                  </div>
                </div>
              </div>
            </div>

            {/* Direct Action Buttons */}
            <div className="flex flex-wrap gap-3">
              <a href="tel:+37376720214" className="dt-btn-primary">
                <Phone size={14} />
                <span>{t.common.callUs}</span>
              </a>
              <a
                href="https://wa.me/37376720214"
                target="_blank"
                rel="noreferrer"
                className="dt-btn-secondary"
              >
                <MessageCircle size={14} className="text-[#6798ff]" />
                <span>{t.common.writeWhatsapp}</span>
              </a>
              <a
                href="https://t.me/+37376720214"
                target="_blank"
                rel="noreferrer"
                className="dt-btn-secondary"
              >
                <Send size={14} className="text-[#6798ff]" />
                <span>{t.common.writeTelegram}</span>
              </a>
            </div>
          </div>

          {/* Right Quick Inquiry Form */}
          <div className="lg:col-span-6">
            <div className="dt-card p-6 sm:p-8">
              <div className="font-mono text-[12px] uppercase tracking-[0.8px] text-[#6798ff] mb-2">
                {locale === "ro"
                  ? "SOLICITĂ O CONSULTAȚIE"
                  : locale === "en"
                    ? "REQUEST A CALLBACK"
                    : "БЫСТРАЯ ЗАЯВКА НА КОНСУЛЬТАЦИЮ"}
              </div>
              <h2 className="text-[24px] font-medium text-white mb-6">
                {locale === "ro"
                  ? "Lăsați un contact și vă apelăm"
                  : locale === "en"
                    ? "Leave your details — we will reach out shortly"
                    : "Оставьте контакты — поможем подобрать партию"}
              </h2>

              {done ? (
                <div className="rounded-[8px] border border-[#6798ff] bg-[#0a0a0a] p-6 space-y-3">
                  <div className="flex items-center gap-2 text-[#6798ff] font-medium">
                    <CheckCircle2 size={18} />
                    <span>
                      {
                        {
                          ru: "Заявка отправлена",
                          ro: "Cerere trimisă",
                          en: "Request sent",
                        }[locale]
                      }
                    </span>
                  </div>
                  <p className="text-[14px] text-[#a7a7a7]">
                    {t.cart.successSub}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <input
                    type="text"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                    className="hidden"
                  />

                  <div>
                    <label
                      htmlFor="venueNameLabel"
                      className="block font-mono text-[12px] uppercase text-[#a7a7a7] mb-1.5"
                    >
                      {t.cart.venueNameLabel}
                    </label>
                    <input
                      id="venueNameLabel"
                      type="text"
                      required
                      minLength={2}
                      value={venueName}
                      onChange={(e) => setVenueName(e.target.value)}
                      placeholder="La Brasserie"
                      className="w-full rounded-[8px] border border-[#313131] bg-[#0a0a0a] px-3.5 py-2.5 text-[14px] text-white outline-none focus:border-[#6798ff]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="phoneLabel"
                      className="block font-mono text-[12px] uppercase text-[#a7a7a7] mb-1.5"
                    >
                      {t.cart.phoneLabel}
                    </label>
                    <input
                      id="phoneLabel"
                      type="text"
                      required
                      minLength={5}
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder="+373 6X XXX XXX"
                      className="w-full rounded-[8px] border border-[#313131] bg-[#0a0a0a] px-3.5 py-2.5 text-[14px] text-white outline-none focus:border-[#6798ff]"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-[12px] uppercase text-[#a7a7a7] mb-1.5">
                      {t.catalog.quantityLabel}
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {["5", "15", "30", "50+"].map((val) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setQuantity(val)}
                          className={`py-2 rounded-[8px] border font-mono text-[13px] cursor-pointer ${
                            quantity === val
                              ? "border-[#6798ff] bg-[#1e1e1e] text-white"
                              : "border-[#313131] bg-[#0a0a0a] text-[#a7a7a7]"
                          }`}
                        >
                          {val}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="commentLabel"
                      className="block font-mono text-[12px] uppercase text-[#a7a7a7] mb-1.5"
                    >
                      {t.cart.commentLabel}
                    </label>
                    <textarea
                      id="commentLabel"
                      rows={3}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      className="w-full rounded-[8px] border border-[#313131] bg-[#0a0a0a] px-3.5 py-2.5 text-[14px] text-white outline-none focus:border-[#6798ff]"
                    />
                  </div>

                  {error ? (
                    <div role="alert" className="dt-error">
                      {error}
                    </div>
                  ) : null}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="dt-btn-primary w-full py-3"
                  >
                    {submitting
                      ? t.cart.submittingBtn
                      : {
                          ru: "Отправить заявку",
                          ro: "Trimite cererea",
                          en: "Send request",
                        }[locale]}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
