import { sceneAssets } from "@/data/sceneAssets";
import PaperAsset from "./PaperAsset";
import SkyDetails from "./SkyDetails";
import "./sky-lighting.css";

const stars = [
  [7, 10, 3], [12, 24, 5], [20, 5, 8], [24, 30, 3], [28, 21, 4],
  [38, 7, 3], [43, 18, 10], [50, 9, 4], [54, 25, 3], [59, 6, 9],
  [65, 15, 3], [73, 5, 4], [79, 22, 8], [87, 8, 3], [91, 29, 5],
  [9, 40, 3], [27, 45, 8], [37, 54, 3], [69, 48, 3], [88, 45, 4],
  [5, 31, 3], [15, 6, 3], [22, 16, 4], [33, 4, 3], [46, 30, 3],
  [58, 18, 4], [67, 5, 3], [76, 34, 4], [84, 27, 8], [95, 13, 8],
] as const;

// Window centers and pane sizes in the original 2752 × 1536 background.
const litWindows = [
  [889.4, 1340.8, 3.4, 5.3],
  [957.2, 1326.3, 3.1, 5.1],
  [991.8, 1360, 3.6, 4.5],
  [1003, 1360.8, 3.4, 4.8],
  [1094.1, 1327.4, 2.9, 3.4],
  [1167.1, 1340.2, 3.1, 4.3],
  [1177.1, 1341.2, 3.1, 4.4],
] as const;

export default function SceneryParallax() {
  return <div className="scenery" aria-hidden="true">
    {sceneAssets.background ? <div className="scenery__background" data-scenery-background>
      <PaperAsset src={sceneAssets.background} priority fit="cover" />
      <svg className="village-lights" viewBox="0 0 2752 1536" preserveAspectRatio="xMidYMid slice" focusable="false">
        <defs>
          <radialGradient id="village-window-glow">
            <stop stopColor="#ffcc81" stopOpacity=".9" />
            <stop offset=".42" stopColor="#edab63" stopOpacity=".48" />
            <stop offset="1" stopColor="#eaa65a" stopOpacity="0" />
          </radialGradient>
        </defs>
        {litWindows.map(([x, y, width, height]) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <ellipse rx={width * 2.5} ry={height * 1.9} fill="url(#village-window-glow)" />
            <rect x={-width / 2} y={-height / 2} width={width} height={height} rx=".7" fill="#fff4cb" />
          </g>
        ))}
      </svg>
    </div> : <>
    <div className="distant-cloud distant-cloud--one" /><div className="distant-cloud distant-cloud--two" />
    <div className="scenery__layer scenery__far paper-shadow" data-scenery-far>
      <PaperAsset src={sceneAssets.mountainsFar}><div className="mountains mountains--far" /></PaperAsset>
    </div>
    <div className="scenery__layer scenery__near paper-shadow" data-scenery-near>
      <PaperAsset src={sceneAssets.mountainsNear}><div className="mountains mountains--near" /></PaperAsset>
    </div>
    <div className="scenery__layer scenery__valley" data-valley>
      <PaperAsset src={sceneAssets.valley}>
        <div className="valley__hill" /><div className="valley__river" />
        <span className="village village--one" /><span className="village village--two" />
      </PaperAsset>
    </div>
    </>}
    <SkyDetails />
    <div className="paper-stars">
      {stars.map(([x, y, size]) => (
        <span
          key={x}
          className="paper-star"
          data-cutout={size >= 8}
          style={{ left: x + "%", top: y + "%", width: size, height: size }}
        />
      ))}
    </div>
  </div>;
}
