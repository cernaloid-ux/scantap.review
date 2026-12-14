import React from "react";

interface BrandLogoProps {
  variant?: "dark" | "light";
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  className?: string;
}

/**
 * Custom geometric SVG monogram + wordmark for scantap.review
 * following Index blueprint aesthetics.
 */
export function BrandMark({
  color = "#FFFFFF",
  accentColor = "#7089BA",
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
      {/* Square architectural corner brackets (QR viewfinder + Index frame) */}
      <path
        d="M3 8V4C3 3.44772 3.44772 3 4 3H8"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="square"
      />
      <path
        d="M16 3H20C20.5523 3 21 3.44772 21 4V8"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="square"
      />
      <path
        d="M21 16V20C21 20.5523 20.5523 21 20 21H16"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="square"
      />
      <path
        d="M8 21H4C3.44772 21 3 20.5523 3 20V16"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="square"
      />
      {/* NFC concentric tap arcs */}
      <path
        d="M9.5 14.5C9.5 11.7386 11.7386 9.5 14.5 9.5"
        stroke={accentColor}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M7 14.5C7 10.3579 10.3579 7 14.5 7"
        stroke={color}
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
      {/* Tap origin node */}
      <circle cx="14.5" cy="14.5" r="2.2" fill={accentColor} />
    </svg>
  );
}

export function BrandLogo({
  variant = "dark",
  size = "md",
  showWordmark = true,
  className = "",
}: BrandLogoProps) {
  const fg = variant === "dark" ? "#FFFFFF" : "#000000";
  const accent = "#7089BA";
  const markSize = size === "sm" ? 20 : size === "lg" ? 28 : 24;
  const textSize =
    size === "sm" ? "text-[14px]" : size === "lg" ? "text-[18px]" : "text-[15px]";

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <BrandMark color={fg} accentColor={accent} size={markSize} />
      {showWordmark ? (
        <span
          className={`font-sans font-medium tracking-[-0.02em] leading-none ${textSize}`}
          style={{ color: fg }}
        >
          scantap<span style={{ color: "#808080" }}>.review</span>
        </span>
      ) : null}
    </span>
  );
}
