import { sceneAssets } from "@/data/sceneAssets";
import PaperAsset from "./PaperAsset";
import SkyDetails from "./SkyDetails";

export default function SceneryParallax() {
  return <div className="scenery" aria-hidden="true">
    {sceneAssets.background ? <div className="scenery__background" data-scenery-background>
      <PaperAsset src={sceneAssets.background} priority fit="cover" />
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
  </div>;
}
