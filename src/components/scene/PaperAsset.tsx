import Image from "next/image";
import type { ReactNode } from "react";
import type { PaperImage } from "@/data/sceneAssets";

/** The parent controls bounds; artwork fills the same slot as its placeholder. */
export default function PaperAsset({ src, children, priority = false, sizes = "100vw", fit = "contain" }: {
  src: PaperImage | null; children?: ReactNode; priority?: boolean;
  sizes?: string; fit?: "contain" | "cover";
}) {
  if (!src) return children;
  // A clipped viewport removes transparent margins at render time. The final
  // layer aspect ratio must match bounds.width / bounds.height to avoid stretch.
  const crop = typeof src === "string" ? null : src;
  const style = crop ? {
    width: `${crop.width / crop.bounds[2] * 100}%`,
    height: `${crop.height / crop.bounds[3] * 100}%`,
    left: `${-crop.bounds[0] / crop.bounds[2] * 100}%`,
    top: `${-crop.bounds[1] / crop.bounds[3] * 100}%`,
  } : { inset: 0 };
  return <span className="paper-asset-frame">
    <span className="paper-asset-source" style={style}>
      <Image src={typeof src === "string" ? src : src.src} alt="" fill sizes={sizes}
        preload={priority} unoptimized className="paper-asset" style={{ objectFit: crop ? "fill" : fit }} />
    </span>
  </span>;
}
