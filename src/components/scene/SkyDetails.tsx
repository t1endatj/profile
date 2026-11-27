import type { CSSProperties } from "react";
import { skyDetailAssets } from "@/data/skyDetailAssets";
import PaperAsset from "./PaperAsset";

const details = [
  { id: "plane-left", asset: "paper-plane-gliding", duration: "7s", delay: "-2s" },
  { id: "bird-left", asset: "bird-rising", duration: "5.5s", delay: "-1s" },
  { id: "bird-left-far", asset: "bird-gliding", duration: "6.5s", delay: "-4s" },
  { id: "bird-center", asset: "bird-banking", duration: "6s", delay: "-3s" },
  { id: "plane-right", asset: "paper-plane-banking", duration: "8s", delay: "-5s" },
  { id: "bird-right", asset: "bird-gliding", duration: "5s", delay: "-2s" },
] as const;

export default function SkyDetails() {
  return <div className="sky-details" aria-hidden="true">
    {details.map(({ id, asset, duration, delay }) => {
      const image = skyDetailAssets[asset];
      return <div key={id} className={`sky-detail sky-detail--${id}`} data-bird style={{
        aspectRatio: `${image.bounds[2]} / ${image.bounds[3]}`,
        "--drift-duration": duration,
        "--drift-delay": delay,
      } as CSSProperties}>
        <div className="sky-detail__drift">
          <PaperAsset src={image} sizes="(max-width: 700px) 12vw, 6vw" />
        </div>
      </div>;
    })}
  </div>;
}
