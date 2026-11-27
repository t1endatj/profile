import type { PaperImage } from "./sceneAssets";

// Alpha bounds remove the transparent canvas at render time.
export const skyDetailAssets = {
  "bird-rising": {
    "src": "/assets/sky/bird-rising.webp",
    "width": 512,
    "height": 341,
    "bounds": [
      158,
      85,
      188,
      147
    ]
  },
  "bird-gliding": {
    "src": "/assets/sky/bird-gliding.webp",
    "width": 512,
    "height": 341,
    "bounds": [
      113,
      110,
      284,
      119
    ]
  },
  "bird-banking": {
    "src": "/assets/sky/bird-banking.webp",
    "width": 512,
    "height": 341,
    "bounds": [
      163,
      70,
      193,
      184
    ]
  },
  "paper-plane-gliding": {
    "src": "/assets/sky/paper-plane-gliding.webp",
    "width": 512,
    "height": 341,
    "bounds": [
      117,
      68,
      297,
      183
    ]
  },
  "paper-plane-banking": {
    "src": "/assets/sky/paper-plane-banking.webp",
    "width": 512,
    "height": 341,
    "bounds": [
      124,
      82,
      268,
      159
    ]
  }
} as const satisfies Record<string, PaperImage>;
