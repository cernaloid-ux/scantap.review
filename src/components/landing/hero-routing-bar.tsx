"use client";

import { ArrowRight } from "lucide-react";
import React, { useState } from "react";

interface VenueExample {
  id: string;
  label: string;
  shortPath: string;
  destination: string;
  channel: string;
  latency: string;
}

const EXAMPLES: VenueExample[] = [
  {
    id: "coffee",
    label: "Coffee Shop",
    shortPath: "scantap.review/kohi-roastery/04",
    destination: "g.page/r/kohi-roastery-reviews",
    channel: "Google Reviews · 4.9 ★",
    latency: "34ms",
  },
  {
    id: "restaurant",
    label: "Restaurant",
    shortPath: "scantap.review/osteria-nove/12",
    destination: "g.page/r/osteria-nove-maps",
    channel: "Google Maps · Table #12",
    latency: "39ms",
  },
  {
    id: "barber",
    label: "Barbershop",
    shortPath: "scantap.review/blade-club",
    destination: "2gis.kz/blade-club/reviews",
    channel: "2GIS Reviews · Shared Link",
    latency: "41ms",
  },
  {
    id: "hotel",
    label: "Boutique Hotel",
    shortPath: "scantap.review/nord-suites/lobby",
    destination: "tripadvisor.com/nord-suites",
    channel: "Tripadvisor · Reception",
    latency: "36ms",
  },
];

export function HeroRoutingBar() {
  const [activeId, setActiveId] = useState<string>("coffee");
  const current = EXAMPLES.find((e) => e.id === activeId) ?? EXAMPLES[0];

  return (
    <div className="w-full max-w-[780px] mt-12 border border-dashed border-graphite bg-void/90 p-4 sm:p-5 text-left">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-dashed border-carbon">
        <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-steel">
          LIVE ROUTE TRACE · HTTP 307 NO-CACHE
        </span>

        <div className="flex flex-wrap items-center gap-1.5">
          {EXAMPLES.map((item) => {
            const active = item.id === current.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveId(item.id)}
                className={`px-2.5 py-1 rounded-full font-mono text-[10px] uppercase tracking-[0.04em] border transition-colors cursor-pointer ${
                  active
                    ? "border-paper text-paper bg-carbon"
                    : "border-dashed border-graphite text-steel hover:text-paper"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        {/* Source NFC/QR short URL */}
        <div className="md:col-span-5 bg-carbon border border-dashed border-void px-3.5 py-2.5 min-w-0">
          <div className="font-mono text-[9px] uppercase tracking-[0.06em] text-steel mb-1">
            NFC TAG / VECTOR QR
          </div>
          <div className="font-mono text-[12px] text-paper truncate">
            {current.shortPath}
          </div>
        </div>

        {/* Arrow + 307 badge */}
        <div className="md:col-span-2 flex items-center justify-center gap-2 py-0.5">
          <span className="hidden md:block h-px flex-1 border-t border-dashed border-periwinkle" />
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-dashed border-periwinkle font-mono text-[10px] text-periwinkle shrink-0">
            <span>307</span>
            <ArrowRight size={10} />
          </span>
          <span className="hidden md:block h-px flex-1 border-t border-dashed border-periwinkle" />
        </div>

        {/* Destination URL */}
        <div className="md:col-span-5 bg-carbon border border-dashed border-void px-3.5 py-2.5 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="font-mono text-[9px] uppercase tracking-[0.06em] text-periwinkle truncate">
              {current.channel}
            </span>
            <span className="font-mono text-[9px] text-steel shrink-0 tabular-nums">
              {current.latency}
            </span>
          </div>
          <div className="font-mono text-[12px] text-paper truncate">
            {current.destination}
          </div>
        </div>
      </div>
    </div>
  );
}
