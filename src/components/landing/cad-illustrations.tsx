import React from "react";

/**
 * Detailed isometric CAD/wireframe SVG illustration for Panel 1 (Dynamic Routing Engine):
 * Shows individual table plaques (/01, /02, /03) routing through HTTP 307 hub
 * to switchable destinations (Google Reviews / Digital Menu / Social).
 */
export function IsometricRoutingSchematic() {
  return (
    <div className="w-full aspect-square rounded-[20px] bg-void border border-dashed border-graphite p-5 sm:p-7 flex flex-col justify-between">
      <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.06em] text-steel">
        <span>CAD FIG.01 · DYNAMIC ROUTING TOPOLOGY</span>
        <span className="text-periwinkle">HTTP 307</span>
      </div>

      <svg
        viewBox="0 0 360 320"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full max-h-[290px]"
        aria-hidden="true"
      >
        {/* Isometric reference grid plane */}
        <path
          d="M30 250L180 302L330 250L180 198L30 250Z"
          stroke="#2A2A2A"
          strokeWidth="0.9"
          strokeDasharray="3 3"
        />
        <path
          d="M80 267L230 215M130 285L280 233M80 233L230 285M130 215L280 267"
          stroke="#262626"
          strokeWidth="0.8"
          strokeDasharray="2 3"
        />

        {/* Top Row: 3 Isometric Plaques (/01, /02, /03) */}
        {[
          { x: 46, y: 42, label: "/01" },
          { x: 146, y: 26, label: "/02" },
          { x: 246, y: 42, label: "/03" },
        ].map((node) => (
          <g key={node.label}>
            {/* Isometric plaque slab */}
            <path
              d={`M${node.x} ${node.y + 14}L${node.x + 34} ${node.y}L${node.x + 68} ${node.y + 14}V${node.y + 62}L${node.x + 34} ${node.y + 76}L${node.x} ${node.y + 62}V${node.y + 14}Z`}
              fill="#1C1C1C"
              stroke="#7089BA"
              strokeWidth="1"
            />
            <path
              d={`M${node.x + 16} ${node.y + 24}L${node.x + 52} ${node.y + 24}M${node.x + 16} ${node.y + 34}L${node.x + 42} ${node.y + 34}M${node.x + 16} ${node.y + 44}L${node.x + 48} ${node.y + 44}`}
              stroke="#FFFFFF"
              strokeOpacity="0.65"
              strokeWidth="1"
              strokeDasharray="3 2"
            />
            <circle cx={node.x + 34} cy={node.y + 76} r="2.5" fill="#7089BA" />
          </g>
        ))}

        {/* Convergence vector pipes into central 307 hub */}
        <path
          d="M80 118V148L180 170M180 102V170M280 118V148L180 170"
          stroke="#7089BA"
          strokeWidth="1.1"
        />

        {/* Central Isometric Routing Switch Hub */}
        <path
          d="M112 170L180 148L248 170L180 192L112 170Z"
          fill="#1C1C1C"
          stroke="#7089BA"
          strokeWidth="1.2"
        />
        <path
          d="M112 170V186L180 208L248 186V170"
          stroke="#7089BA"
          strokeWidth="1"
        />
        <path d="M180 192V208" stroke="#7089BA" strokeWidth="1" />
        <circle cx="180" cy="170" r="4" fill="#7089BA" />
        <circle cx="180" cy="170" r="8" stroke="#FFFFFF" strokeOpacity="0.55" strokeDasharray="2 2" />

        {/* Outbound switchable target vectors */}
        <path
          d="M180 208V230M180 230L86 254M180 230V262M180 230L274 254"
          stroke="#7089BA"
          strokeWidth="1"
        />
        <circle cx="180" cy="230" r="3" fill="#7089BA" />

        {/* Target Endpoint Wireframe Nodes */}
        {[
          { x: 46, y: 254, w: 80, active: true },
          { x: 140, y: 262, w: 80, active: false },
          { x: 234, y: 254, w: 80, active: false },
        ].map((target, idx) => (
          <g key={idx}>
            <rect
              x={target.x}
              y={target.y}
              width={target.w}
              height="28"
              rx="6"
              fill={target.active ? "#1C1C1C" : "#000000"}
              stroke={target.active ? "#FFFFFF" : "#7089BA"}
              strokeWidth="1"
              strokeDasharray={target.active ? undefined : "3 3"}
            />
            <circle
              cx={target.x + 14}
              cy={target.y + 14}
              r="2.5"
              fill={target.active ? "#7089BA" : "#4D4D4D"}
            />
            <path
              d={`M${target.x + 24} ${target.y + 14}H${target.x + target.w - 12}`}
              stroke={target.active ? "#FFFFFF" : "#808080"}
              strokeWidth="1"
              strokeDasharray="3 2"
            />
          </g>
        ))}

        {/* Stippled white data particle accents */}
        <circle cx="58" cy="144" r="1.4" fill="#FFFFFF" />
        <circle cx="64" cy="156" r="1" fill="#FFFFFF" fillOpacity="0.6" />
        <circle cx="302" cy="144" r="1.4" fill="#FFFFFF" />
        <circle cx="296" cy="158" r="1" fill="#FFFFFF" fillOpacity="0.6" />
        <circle cx="118" cy="224" r="1.3" fill="#FFFFFF" fillOpacity="0.8" />
        <circle cx="242" cy="224" r="1.3" fill="#FFFFFF" fillOpacity="0.8" />
        <circle cx="180" cy="12" r="1.6" fill="#7089BA" />
      </svg>

      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-dashed border-carbon font-mono text-[9px] text-steel text-center">
        <span>GOOGLE MAPS</span>
        <span>DIGITAL MENU</span>
        <span>INSTAGRAM</span>
      </div>
    </div>
  );
}

const SPEC_ROWS = [
  { key: "Chip", val: "NTAG213 / NTAG215 (13.56 MHz)" },
  { key: "Read distance", val: "2–4 cm (all modern phones)" },
  { key: "Redirect latency", val: "<50 ms · HTTP 307 No-Cache" },
  { key: "App required", val: "None (native iOS & Android)" },
  { key: "Print spec", val: "Vector PDF 1.4 / Outlines 300+ DPI" },
  { key: "Materials", val: "Matte Acrylic / Walnut / Aluminum" },
  { key: "Standard trims", val: "100×150 · 120×170 · 85×55 mm" },
] as const;

/**
 * Technical specification title-block table in CAD blueprint aesthetic.
 */
export function HardwareSpecBlueprint() {
  return (
    <div className="w-full rounded-[20px] bg-void border border-dashed border-graphite p-5 sm:p-7 flex flex-col justify-between">
      <div className="flex items-center justify-between gap-2 pb-4 mb-2 border-b border-dashed border-carbon font-mono text-[10px] uppercase tracking-[0.06em]">
        <span className="text-steel">SPEC SHEET · REV 2.4</span>
        <span className="inline-flex items-center gap-1.5 text-periwinkle">
          <span className="w-1.5 h-1.5 rounded-full bg-periwinkle" />
          ISO 14443-A
        </span>
      </div>

      <dl className="divide-y divide-dashed divide-carbon">
        {SPEC_ROWS.map((row, idx) => (
          <div
            key={row.key}
            className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4"
          >
            <dt className="font-mono text-[11px] uppercase tracking-[0.04em] text-steel flex items-center gap-2 shrink-0">
              <span className="text-periwinkle">0{idx + 1}</span>
              <span>{row.key}</span>
            </dt>
            <dd className="font-mono text-[12px] text-paper sm:text-right break-words">
              {row.val}
            </dd>
          </div>
        ))}
      </dl>

      <div className="pt-4 mt-2 border-t border-dashed border-carbon flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.06em] text-steel">
        <span>CORELDRAW X4/X5 VERIFIED</span>
        <span className="text-periwinkle">CUTCONTOUR + BLEED</span>
      </div>
    </div>
  );
}
