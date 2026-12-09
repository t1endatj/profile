export type SoundEffect = "cloudHover" | "open" | "bookOpen" | "close" | "send";

// Edited Kenney CC0 recordings; provenance is in public/assets/audio/README.md.
export const audioAssets: { music: string | null; sfx: Record<SoundEffect, string | null> } = {
  music: "/assets/audio/killswitch-lullaby-wind.m4a",
  sfx: {
    cloudHover: "/assets/audio/cloud-tap.wav?v=2",
    open: "/assets/audio/page-turn.wav?v=2",
    bookOpen: "/assets/audio/book-opening.mp3",
    close: "/assets/audio/paper-fold.wav?v=2",
    send: "/assets/audio/paper-swish.wav?v=2",
  },
};
