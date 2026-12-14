import React from "react";

interface BrandLogoProps {
  variant?: "dark" | "light";
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  className?: string;
}

/**
 * Custom geometric Dovetail-grade logo for scantap.review:
 * rounded 60x60 sticker silhouette enclosing NFC tap wave + node.
 */
export function BrandMark({
  color = "#FFFFFF",
  accentColor = "#6798FF",
  size = 24,
  className,
}: {
  color?: string;
  accentColor?: string;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* 60x60 3D epoxy sticker square dome outline */}
      <rect
        x="2"
        y="2"
        width="20"
        height="20"
        rx="5.5"
        stroke={color}
        strokeWidth="1.6"
      />
      <rect
        x="4.5"
        y="4.5"
        width="15"
        height="15"
        rx="3.4"
        stroke={color}
        strokeOpacity="0.22"
        strokeWidth="1"
      />

      {/* Top-left QR anchor pip */}
      <rect x="6.5" y="6.5" width="3.2" height="3.2" rx="0.8" fill={color} />

      {/* NFC impulse arcs radiating from tap point */}
      <path
        d="M11 16.5C11 13.4624 13.4624 11 16.5 11"
        stroke={accentColor}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M8.5 16.5C8.5 12.0817 12.0817 8.5 16.5 8.5"
        stroke={color}
        strokeOpacity="0.6"
        strokeWidth="1.25"
        strokeLinecap="round"
      />

      {/* Active NFC contact point */}
      <circle cx="15.8" cy="15.8" r="2.1" fill={accentColor} />
    </svg>
  );
}

export function BrandLogo({
  variant = "dark",
  size = "md",
  showWordmark = true,
  className = "",
}: BrandLogoProps) {
  const fg = variant === "dark" ? "#FFFFFF" : "#0A0A0A";
  const accent = "#6798FF";
  const markSize = size === "sm" ? 21 : size === "lg" ? 28 : 24;
  const textSize =
    size === "sm" ? "text-[14px]" : size === "lg" ? "text-[19px]" : "text-[16px]";

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <BrandMark color={fg} accentColor={accent} size={markSize} />
      {showWordmark ? (
        <span
          className={`${textSize} font-semibold tracking-[-0.03em] leading-none`}
          style={{ color: fg }}
        >
          scantap<span style={{ color: accent }}>.review</span>
        </span>
      ) : null}
    </span>
  );
}
