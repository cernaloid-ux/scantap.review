import Image from "next/image";
import React from "react";
import type { MediaAsset } from "@/lib/media";

/**
 * Renders an isolated pure-black 3D render seamlessly inside large Dovetail headlines.
 * Avoids transform on the wrapper so mix-blend-lighten composites cleanly onto #0a0a0a,
 * and feathers circular/rounded edges softly so zero box seams appear.
 */
export function InlineVisual({
  asset,
  alt,
  className = "h-[44px] sm:h-[58px] w-auto",
  delaySec = 0,
}: {
  asset: MediaAsset;
  alt: string;
  className?: string;
  delaySec?: number;
}) {
  const isCircular = asset.src.includes("round");

  return (
    <Image
      unoptimized
      src={asset.src}
      alt={alt}
      width={asset.width}
      height={asset.height}
      loading="eager"
      className={`inline-block align-middle mx-1.5 sm:mx-2.5 select-none pointer-events-none mix-blend-lighten dt-float ${className}`}
      style={{
        animationDelay: `${delaySec}s`,
        maskImage: isCircular
          ? "radial-gradient(circle at 50% 50%, #000 44%, transparent 50%)"
          : "radial-gradient(ellipse 84% 84% at 50% 50%, #000 68%, transparent 98%)",
        WebkitMaskImage: isCircular
          ? "radial-gradient(circle at 50% 50%, #000 44%, transparent 50%)"
          : "radial-gradient(ellipse 84% 84% at 50% 50%, #000 68%, transparent 98%)",
      }}
    />
  );
}
