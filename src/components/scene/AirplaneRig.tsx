import type { CSSProperties } from "react";
import AirplaneSocialLinks from "./AirplaneSocialLinks";
import PaperAsset from "./PaperAsset";
import { sceneAssets, type PaperImage } from "@/data/sceneAssets";

function aspectRatio(asset: PaperImage | null) {
  return asset && typeof asset !== "string" ? `${asset.bounds[2]} / ${asset.bounds[3]}` : undefined;
}

function portraitHeight(asset: PaperImage) {
  if (typeof asset === "string") return "94%";
  const panel = sceneAssets.windowShutter;
  const apertureRatio = panel && typeof panel !== "string" ? panel.bounds[2] / panel.bounds[3] : 41 / 60;
  const portraitRatio = asset.bounds[2] / asset.bounds[3];
  // Fit the entire connected silhouette within the aperture, preserving its
  // aspect ratio and leaving room for the small idle sway on either side.
  return `${Math.min(94, 90 * apertureRatio / portraitRatio)}%`;
}

function Character({ seated = false }: { seated?: boolean }) {
  return <span className={`character${seated ? " character--seated" : ""}`}>
    <span className="character__head"><span className="character__smile" /></span>
    <span className="character__sweater" /><span className="character__arm" />
    {seated && <span className="character__legs" />}
  </span>;
}

export default function AirplaneRig({ showSocialLinks }: { showSocialLinks: boolean }) {
  return (
    <div className="airplane-position">
      {/* Camera, character and wind get independent transform wrappers. */}
      <div className="airplane-entry" data-plane-entry>
      <div className="airplane-rig" data-plane>
        <div className="swing-bay" data-swing-bay aria-hidden="true">
          <div className={`swing-drop${sceneAssets.swingCharacter ? " swing-drop--illustrated" : ""}`} data-swing-drop
            style={{ "--swing-art-ratio": aspectRatio(sceneAssets.swingCharacter) } as CSSProperties}>
            <div className="swing-pivot" data-swing-pivot>
              <PaperAsset src={sceneAssets.swingCharacter} priority sizes="(max-width: 700px) 30vw, 20vw">
                <span className="swing__rope swing__rope--left" /><span className="swing__rope swing__rope--right" />
                <Character seated /><span className="swing__seat" />
              </PaperAsset>
            </div>
          </div>
        </div>
        <div className="airplane-shell paper-shadow" aria-hidden="true">
          <PaperAsset src={sceneAssets.airplane} priority sizes="(max-width: 700px) 400vw, 300vw">
            <span className="plane__wing plane__wing--back" /><span className="plane__tail" />
            <span className="plane__body" /><span className="plane__wing plane__wing--front" />
          </PaperAsset>
        </div>
        {/* Align this mask to the window in the final plane artwork. */}
        <div className="plane-window" aria-hidden="true">
          <div className="window-character" data-window-character>
            {sceneAssets.windowCharacter ? <div className="window-portrait" data-window-portrait style={{
              "--window-body-ratio": aspectRatio(sceneAssets.windowCharacter),
              "--portrait-height": portraitHeight(sceneAssets.windowCharacter),
            } as CSSProperties}>
              <div className="window-portrait__figure"><PaperAsset src={sceneAssets.windowCharacter} priority sizes="25vw" /></div>
            </div> : <Character />}
          </div>
          <div className="window-shutter" data-window-shutter>
            <PaperAsset src={sceneAssets.windowShutter} priority />
          </div>
        </div>
        <AirplaneSocialLinks active={showSocialLinks} />
      </div>
      </div>
    </div>
  );
}
