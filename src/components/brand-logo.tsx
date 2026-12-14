import React from "react";

interface BrandLogoProps {
  variant?: "dark" | "light";
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  className?: string;
}

/**
 * Custom architectural SVG monogram + wordmark for scantap.review
 * following Index blueprint aesthetics: viewfinder brackets + tap impulse.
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
      {/* Outer viewfinder corner brackets */}
      <path
        d="M2.5 8V3.5C2.5 2.94772 2.94772 2.5 3.5 2.5H8"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="square"
      />
      <path
        d="M16 2.5H20.5C21.0523 2.5 21.5 2.94772 21.5 3.5V8"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="square"
      />
      <path
        d="M21.5 16V20.5C21.5 21.0523 21.0523 21.5 20.5 21.5H16"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="square"
      />
      <path
        d="M8 21.5H3.5C2.94772 21.5 2.5 21.0523 2.5 20.5V16"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="square"
      />

      {/* Precision scanner crosshair ticks */}
      <path
        d="M12 5.5V7.2M12 16.8V18.5M5.5 12H7.2M16.8 12H18.5"
        stroke={color}
        strokeOpacity="0.45"
        strokeWidth="1.1"
      />

      {/* Concentric NFC tap impulse arcs */}
      <path
        d="M8.8 15.2C8.8 11.6654 11.6654 8.8 15.2 8.8"
        stroke={accentColor}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M6.4 15.2C6.4 10.3399 10.3399 6.4 15.2 6.4"
        stroke={color}
        strokeOpacity="0.65"
        strokeWidth="1.2"
        strokeLinecap="round"
      />

      {/* Tap contact origin node */}
      <circle cx="15.2" cy="15.2" r="2.2" fill={accentColor} />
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
          className={`font-sans font-medium tracking-[-0.025em] leading-none ${textSize}`}
          style={{ color: fg }}
        >
          scantap<span style={{ color: "#808080" }}>.review</span>
        </span>
      ) : null}
    </span>
  );
}
