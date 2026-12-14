"use client";

import { ArrowRight, Check } from "lucide-react";
import React, { useState, type FormEvent } from "react";

const QUANTITY_OPTIONS = ["5", "15", "30", "50+"] as const;

export function OrderForm() {
  const [venueName, setVenueName] = useState("");
  const [contact, setContact] = useState("");
  const [quantity, setQuantity] = useState<string>("15");
  const [comment, setComment] = useState("");
  const [website, setWebsite] = useState(""); // honeypot

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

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

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        id?: string;
        error?: string;
      };

      if (!res.ok) {
        setError(data.error || "Не удалось отправить заявку.");
        setSubmitting(false);
        return;
      }

      setSubmittedId(data.id || "received");
      setVenueName("");
      setContact("");
      setComment("");
    } catch {
      setError("Сетевая ошибка при отправке заявки.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-carbon index-dashed-carbon outline outline-1 outline-dashed outline-graphite p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
      {/* Left Narrative */}
      <div className="lg:col-span-5 space-y-5">
        <div className="font-mono text-[12px] font-medium uppercase tracking-[0.02em] text-steel">
          ORDER &amp; PRODUCTION
        </div>
        <h2 className="index-heading text-paper">
          Order plaques tailored to your venue.
        </h2>
        <p className="text-[16px] leading-[1.6] tracking-[-0.01em] text-ash">
          Leave your contacts and estimated table count. We prepare the vector
          layout with your logo, encode every NFC chip, and ship print-finished
          plaques ready to place.
        </p>

        <ul className="space-y-2.5 pt-2">
          {[
            "Custom brand layout & color matching before production",
            "Pre-programmed NTAG213/215 chips + high-contrast vector QR",
            "Instant link switching anytime after delivery",
          ].map((line) => (
            <li key={line} className="flex items-start gap-2.5">
              <Check
                size={15}
                strokeWidth={2}
                className="text-periwinkle shrink-0 mt-1"
              />
              <span className="text-[14px] leading-[1.6] text-paper">
                {line}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Right Lead Form */}
      <div className="lg:col-span-7 bg-void border border-dashed border-graphite p-5 sm:p-8">
        {submittedId ? (
          <div className="py-8 space-y-4">
            <div className="index-eyebrow">
              <span className="w-1.5 h-1.5 rounded-full bg-periwinkle inline-block" />
              ORDER RECEIVED
            </div>
            <h3 className="index-subheading text-paper">
              Заявка принята в работу
            </h3>
            <p className="text-[14px] leading-[1.6] text-ash max-w-md">
              Мы получили контакты и свяжемся с вами в ближайшее время для
              согласования макета и материалов.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setSubmittedId(null)}
                className="index-pill-btn-muted text-[13px]"
              >
                Отправить ещё одну заявку
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Hidden honeypot */}
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              aria-hidden="true"
              className="hidden"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="lead-venue"
                  className="block font-mono text-[10px] uppercase tracking-[0.04em] text-ash mb-1.5"
                >
                  Название заведения
                </label>
                <input
                  id="lead-venue"
                  type="text"
                  required
                  minLength={2}
                  maxLength={120}
                  value={venueName}
                  onChange={(e) => setVenueName(e.target.value)}
                  placeholder="Например: Kōhī Roastery"
                  className="w-full bg-carbon border border-dashed border-graphite focus:border-paper outline-none px-3.5 py-2.5 text-[14px] text-paper placeholder:text-steel transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="lead-contact"
                  className="block font-mono text-[10px] uppercase tracking-[0.04em] text-ash mb-1.5"
                >
                  Telegram / WhatsApp / Телефон
                </label>
                <input
                  id="lead-contact"
                  type="text"
                  required
                  minLength={3}
                  maxLength={120}
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="@username или +7 ..."
                  className="w-full bg-carbon border border-dashed border-graphite focus:border-paper outline-none px-3.5 py-2.5 text-[14px] text-paper placeholder:text-steel transition-colors"
                />
              </div>
            </div>

            <div>
              <div className="block font-mono text-[10px] uppercase tracking-[0.04em] text-ash mb-2">
                Примерное количество табличек
              </div>
              <div className="grid grid-cols-4 gap-2">
                {QUANTITY_OPTIONS.map((opt) => {
                  const active = quantity === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setQuantity(opt)}
                      className={`py-2.5 border border-dashed font-mono text-[13px] transition-colors cursor-pointer ${
                        active
                          ? "border-paper bg-carbon text-paper"
                          : "border-graphite bg-void text-steel hover:text-paper"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="lead-comment"
                className="block font-mono text-[10px] uppercase tracking-[0.04em] text-ash mb-1.5"
              >
                Комментарий (материал, формат, пожелания)
              </label>
              <textarea
                id="lead-comment"
                rows={3}
                maxLength={1000}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Чёрный матовый акрил 100×150 мм, ссылки на Google Maps и Instagram..."
                className="w-full bg-carbon border border-dashed border-graphite focus:border-paper outline-none px-3.5 py-2.5 text-[14px] text-paper placeholder:text-steel transition-colors"
              />
            </div>

            {error ? (
              <div className="border border-dashed border-paper/70 bg-carbon px-3.5 py-2.5 font-mono text-[12px] text-paper">
                {error}
              </div>
            ) : null}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <span className="font-mono text-[10px] uppercase tracking-[0.04em] text-steel">
                RESPONSE TIME · &lt; 2 HOURS
              </span>
              <button
                type="submit"
                disabled={submitting}
                className="index-pill-btn"
              >
                <span>{submitting ? "Отправка..." : "Отправить заявку"}</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
