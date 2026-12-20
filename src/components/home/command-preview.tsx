"use client";

import Image from "next/image";
import { MoveHorizontal, RotateCcw } from "lucide-react";
import { useRef, useState } from "react";
import { useI18n } from "@/i18n/provider";

// Static faces exported from our Google Stealth Dark and TripAdvisor Black
// templates, without bleed. The sample QR points only to the ScanTap homepage.
export function CommandPreview() {
  const { t } = useI18n();
  const [platform, setPlatform] = useState("google");
  const [angle, setAngle] = useState(-24);
  const start = useRef(0);
  return (
    <figure className="sample-stage">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <figcaption className="dt-eyebrow">{t.home.demo}</figcaption>
        <div className="inline-flex rounded-lg border border-dt-border bg-dt-card p-1">
          {["google", "tripadvisor"].map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setPlatform(key)}
              aria-pressed={platform === key}
              className="cursor-pointer text-sm rounded px-3 py-2 text-dt-ash aria-pressed:bg-dt-border aria-pressed:text-white"
            >
              {key === "google" ? "Google" : "TripAdvisor"}
            </button>
          ))}
        </div>
      </div>
      <div
        className="sample-view"
        aria-hidden="true"
        onPointerDown={(event) => {
          start.current = event.clientX - angle * 2;
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId))
            setAngle(
              Math.max(
                -65,
                Math.min(65, Math.round((event.clientX - start.current) / 2)),
              ),
            );
        }}
      >
        <div
          className="sample-object"
          style={{
            transform: `rotateX(12deg) rotateY(${angle}deg) rotateZ(-8deg)`,
          }}
        >
          {[6, 5, 4, 3, 2, 1].map((z) => (
            <div
              key={z}
              className="sample-edge"
              style={{ transform: `translateZ(-${z}px)` }}
            />
          ))}
          <div
            className="sample-face"
            style={{ backgroundPosition: `${50 - angle / 2}% center` }}
          >
            <Image
              unoptimized
              src={`/images/${platform}-sample.svg`}
              width="320"
              height="320"
              alt=""
              draggable={false}
            />
          </div>
        </div>
      </div>
      <div className="sample-controls flex gap-4 items-center justify-center text-sm text-dt-ash">
        <label htmlFor="turn" className="flex items-center gap-2">
          <MoveHorizontal className="text-indigo-soft" size={18} />
          {t.home.rotate}
        </label>
        <input
          id="turn"
          type="range"
          min="-65"
          max="65"
          value={angle}
          onChange={(e) => setAngle(+e.target.value)}
          className="accent-indigo-soft w-24 sm:w-36"
        />
        <button
          type="button"
          className="cursor-pointer p-2 hover:text-white"
          aria-label={t.home.rotate + " · 0°"}
          onClick={() => setAngle(0)}
        >
          <RotateCcw size={16} />
        </button>
      </div>
    </figure>
  );
}
