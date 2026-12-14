import React from "react";

/**
 * CAD / wireframe SVG illustration 1:
 * Isometric tabletop review plaque with contactless NFC arcs & QR blueprint grid.
 */
export function IsometricPlaqueIllustration() {
  return (
    <div className="w-full aspect-square rounded-[20px] bg-void border border-dashed border-graphite p-6 flex items-center justify-center">
      <svg
        viewBox="0 0 320 320"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full max-w-[280px]"
        aria-hidden="true"
      >
        {/* Isometric drafting grid reference lines */}
        <path
          d="M36 252L160 296L284 252"
          stroke="#4D4D4D"
          strokeWidth="0.8"
          strokeDasharray="3 3"
        />
        <path
          d="M160 28V296"
          stroke="#4D4D4D"
          strokeWidth="0.7"
          strokeDasharray="2 4"
        />

        {/* Plaque base pedestal (isometric extruded slab) */}
        <path
          d="M84 226L160 254L236 226L160 198L84 226Z"
          stroke="#7089BA"
          strokeWidth="1"
        />
        <path
          d="M84 226V238L160 266L236 238V226"
          stroke="#7089BA"
          strokeWidth="1"
        />
        <path d="M160 254V266" stroke="#7089BA" strokeWidth="1" />

        {/* Vertical angled stand plate */}
        <path
          d="M104 82L216 54V212L104 240V82Z"
          fill="#1C1C1C"
          stroke="#7089BA"
          strokeWidth="1.2"
        />
        {/* Plaque thickness edge */}
        <path
          d="M216 54L224 58V216L112 244L104 240"
          stroke="#7089BA"
          strokeWidth="0.9"
          strokeOpacity="0.65"
        />

        {/* Inner QR blueprint matrix */}
        <path
          d="M126 122L194 105V173L126 190V122Z"
          stroke="#7089BA"
          strokeWidth="1"
        />
        {/* QR finder corners */}
        <path
          d="M132 128L148 124V140L132 144V128Z"
          stroke="#FFFFFF"
          strokeWidth="1"
        />
        <path
          d="M172 118L188 114V130L172 134V118Z"
          stroke="#FFFFFF"
          strokeWidth="1"
        />
        <path
          d="M132 164L148 160V176L132 180V164Z"
          stroke="#FFFFFF"
          strokeWidth="1"
        />
        {/* QR data mesh */}
        <path
          d="M156 130L166 127.5M156 142L186 134.5M156 154L178 148.5M156 166L188 158"
          stroke="#7089BA"
          strokeWidth="1"
          strokeDasharray="3 2"
        />

        {/* 5-star row blueprint */}
        <path
          d="M128 96L192 80"
          stroke="#7089BA"
          strokeWidth="1"
          strokeDasharray="4 4"
        />
        <circle cx="132" cy="95" r="2.2" fill="#7089BA" />
        <circle cx="146" cy="91.5" r="2.2" fill="#7089BA" />
        <circle cx="160" cy="88" r="2.2" fill="#7089BA" />
        <circle cx="174" cy="84.5" r="2.2" fill="#7089BA" />
        <circle cx="188" cy="81" r="2.2" fill="#7089BA" />

        {/* NFC radiating waves above plaque */}
        <path
          d="M138 56C149 44 171 44 182 56"
          stroke="#7089BA"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <path
          d="M126 44C144 26 176 26 194 44"
          stroke="#7089BA"
          strokeWidth="1"
          strokeLinecap="round"
          strokeOpacity="0.7"
        />
        <path
          d="M114 32C139 8 181 8 206 32"
          stroke="#7089BA"
          strokeWidth="0.9"
          strokeDasharray="3 3"
          strokeLinecap="round"
        />

        {/* Stippled particle accents */}
        <circle cx="64" cy="96" r="1.5" fill="#FFFFFF" />
        <circle cx="72" cy="112" r="1" fill="#FFFFFF" fillOpacity="0.6" />
        <circle cx="58" cy="128" r="1.2" fill="#FFFFFF" fillOpacity="0.8" />
        <circle cx="256" cy="92" r="1.5" fill="#FFFFFF" />
        <circle cx="268" cy="108" r="1" fill="#FFFFFF" fillOpacity="0.6" />
        <circle cx="248" cy="184" r="1.4" fill="#FFFFFF" />
        <circle cx="74" cy="196" r="1.2" fill="#FFFFFF" fillOpacity="0.7" />
        <circle cx="160" cy="27" r="2" fill="#7089BA" />
      </svg>
    </div>
  );
}

/**
 * CAD / wireframe SVG illustration 2:
 * Dynamic redirect pipeline & imposition print sheet schematic.
 */
export function RedirectPipelineIllustration() {
  return (
    <div className="w-full aspect-square rounded-[20px] bg-void border border-dashed border-graphite p-6 flex items-center justify-center">
      <svg
        viewBox="0 0 320 320"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full max-w-[280px]"
        aria-hidden="true"
      >
        {/* Outer print sheet frame (SRA3 wireframe) */}
        <rect
          x="32"
          y="32"
          width="256"
          height="256"
          rx="10"
          stroke="#4D4D4D"
          strokeWidth="1"
          strokeDasharray="4 4"
        />

        {/* Corner crop marks */}
        <path
          d="M24 44H36M44 24V36M284 44H296M276 24V36M24 276H36M44 284V296M284 276H296M276 284V296"
          stroke="#FFFFFF"
          strokeWidth="0.9"
          strokeOpacity="0.7"
        />

        {/* Top input nodes: Plaque 01, 02, 03 */}
        <rect
          x="52"
          y="56"
          width="56"
          height="40"
          rx="4"
          stroke="#7089BA"
          strokeWidth="1"
        />
        <rect
          x="132"
          y="56"
          width="56"
          height="40"
          rx="4"
          stroke="#7089BA"
          strokeWidth="1"
        />
        <rect
          x="212"
          y="56"
          width="56"
          height="40"
          rx="4"
          stroke="#7089BA"
          strokeWidth="1"
        />
        <circle cx="80" cy="76" r="4" stroke="#FFFFFF" strokeWidth="1" />
        <circle cx="160" cy="76" r="4" stroke="#FFFFFF" strokeWidth="1" />
        <circle cx="240" cy="76" r="4" stroke="#FFFFFF" strokeWidth="1" />

        {/* Funnel routing lines converging to HTTP 307 Engine */}
        <path
          d="M80 96V122L160 144M160 96V144M240 96V122L160 144"
          stroke="#7089BA"
          strokeWidth="1"
        />

        {/* Central routing hub */}
        <rect
          x="96"
          y="144"
          width="128"
          height="42"
          rx="21"
          fill="#1C1C1C"
          stroke="#7089BA"
          strokeWidth="1.2"
        />
        <circle cx="118" cy="165" r="3" fill="#7089BA" />
        <path
          d="M132 165H204"
          stroke="#FFFFFF"
          strokeWidth="1"
          strokeDasharray="3 3"
        />

        {/* Outbound switchable targets */}
        <path
          d="M160 186V214M160 214L96 232M160 214L224 232"
          stroke="#7089BA"
          strokeWidth="1"
        />
        <rect
          x="56"
          y="232"
          width="84"
          height="32"
          rx="6"
          stroke="#FFFFFF"
          strokeWidth="1"
          strokeDasharray="3 2"
        />
        <rect
          x="180"
          y="232"
          width="84"
          height="32"
          rx="6"
          stroke="#7089BA"
          strokeWidth="1"
        />
        <circle cx="160" cy="214" r="3.5" fill="#7089BA" />

        {/* Stippled data points */}
        <circle cx="62" cy="128" r="1.3" fill="#FFFFFF" />
        <circle cx="258" cy="128" r="1.3" fill="#FFFFFF" />
        <circle cx="122" cy="206" r="1" fill="#FFFFFF" fillOpacity="0.7" />
        <circle cx="198" cy="206" r="1" fill="#FFFFFF" fillOpacity="0.7" />
        <circle cx="160" cy="264" r="1.5" fill="#FFFFFF" />
        <circle cx="72" cy="248" r="2" fill="#7089BA" />
        <circle cx="196" cy="248" r="2" fill="#7089BA" />
      </svg>
    </div>
  );
}
