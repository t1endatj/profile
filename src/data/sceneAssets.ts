export type PaperImage = string | {
  src: string;
  width: number;
  height: number;
  /** Visible alpha bounds: x, y, width, height. Source files stay untouched. */
  bounds: readonly [number, number, number, number];
};

export const cloudAssets = {
  bankLeft: { src: "/cloud/cloud-3.png", width: 1376, height: 768, bounds: [231, 173, 933, 395] },
  bankRight: { src: "/cloud/cloud-1.png", width: 1376, height: 768, bounds: [233, 154, 910, 460] },
  distant: { src: "/cloud/cloud-4.png", width: 1376, height: 768, bounds: [289, 210, 799, 323] },
  edgeLeft: { src: "/cloud/cloud-6.png", width: 1200, height: 896, bounds: [0, 506, 863, 390] },
  edgeRight: { src: "/cloud/cloud-8.png", width: 1200, height: 896, bounds: [456, 516, 744, 380] },
  edgeTopRight: { src: "/cloud/cloud_02-cropped.png", width: 616, height: 148, bounds: [0, 0, 616, 148] },
  edgeTopLeft: { src: "/cloud/cloud_04-cropped.png", width: 573, height: 230, bounds: [0, 0, 573, 230] },
  sideLeft: { src: "/cloud/cloud_05-cropped.png", width: 803, height: 243, bounds: [0, 0, 803, 243] },
  sideRight: { src: "/cloud/cloud_08-cropped.png", width: 608, height: 191, bounds: [0, 0, 608, 191] },
  smallLeft: { src: "/cloud/cloud_03-cropped.png", width: 752, height: 136, bounds: [0, 0, 752, 136] },
  smallRight: { src: "/cloud/cloud_11-cropped.png", width: 855, height: 98, bounds: [0, 0, 855, 98] },
  upperSmall: { src: "/cloud/cloud_06-cropped.png", width: 185, height: 83, bounds: [0, 0, 185, 83] },
} as const satisfies Record<string, PaperImage>;

/** null keeps the CSS placeholder for artwork that is not available yet. */
export const sceneAssets: Record<
  | "background" | "airplane" | "windowCharacter" | "windowShutter" | "swingCharacter"
  | "mountainsFar" | "mountainsNear" | "valley"
  | "cloudLeft" | "cloudRight" | "cloudSingle" | "paperBird",
  PaperImage | null
> = {
  background: "/background/background.webp",
  // AI-restored artwork, exported at 4x the original visible bounds.
  airplane: { src: "/plane/plane-high-res-v1.webp", width: 4256, height: 2160, bounds: [0, 0, 4256, 2160] },
  // Waist-up framing hides the lowered hand below the window sill.
  windowCharacter: { src: "/assets/characters/window-boy-greeting.png", width: 1024, height: 1536, bounds: [136, 103, 766, 1180] },
  // Interior panel only: excludes the surrounding fuselage and window rim.
  windowShutter: { src: "/plane/plane-high-res-v1.webp", width: 4256, height: 2160, bounds: [1240, 1016, 328, 480] },
  swingCharacter: { src: "/assets/characters/swing-boy.png", width: 1451, height: 1084, bounds: [490, 0, 497, 953] },
  mountainsFar: null,
  mountainsNear: null,
  valley: null,
  cloudLeft: cloudAssets.bankLeft,
  cloudRight: cloudAssets.bankRight,
  cloudSingle: cloudAssets.distant,
  paperBird: null,
};
