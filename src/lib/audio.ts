import { audioAssets, type SoundEffect } from "@/data/audioAssets";

export type AudioChannel = "music" | "sfx";
export type AudioSettings = Record<AudioChannel, { volume: number }>;
export const DEFAULT_AUDIO_SETTINGS: AudioSettings = {
  music: { volume: 25 },
  sfx: { volume: 0 },
};

export function parseAudioSettings(value: unknown): AudioSettings {
  const parsed = { music: { ...DEFAULT_AUDIO_SETTINGS.music }, sfx: { ...DEFAULT_AUDIO_SETTINGS.sfx } };
  if (!value || typeof value !== "object") return parsed;
  for (const channel of ["music", "sfx"] as const) {
    const entry = (value as Record<string, unknown>)[channel];
    if (!entry || typeof entry !== "object") continue;
    const { enabled, volume } = entry as Record<string, unknown>;
    if (typeof volume === "number" && Number.isFinite(volume)) parsed[channel].volume = Math.round(Math.max(0, Math.min(100, volume)));
    // Migrate preferences saved by the previous on/off controls.
    if (enabled === false) parsed[channel].volume = 0;
  }
  return parsed;
}

let settings = DEFAULT_AUDIO_SETTINGS;
const STORAGE_KEY = "dat:audio-settings:v2";
const LEGACY_STORAGE_KEY = "dat:audio-settings:v1";
const listeners = new Set<() => void>();
let unlocked = false;
let autoplayBlocked = false;
let playAttempt = 0;
let music: HTMLAudioElement | null = null;
const voices = new Set<HTMLAudioElement>();
const lastPlayed = new Map<SoundEffect, number>();

function syncMusic() {
  if (typeof document === "undefined") return;
  if (!settings.music.volume || document.hidden || !audioAssets.music) {
    music?.pause(); return;
  }
  if (!music) {
    music = new Audio(audioAssets.music);
    music.loop = true;
    music.preload = "none";
  }
  music.volume = settings.music.volume / 100;
  if (music.paused && !autoplayBlocked) {
    const attempt = ++playAttempt;
    void music.play().catch((error: unknown) => {
      // A blocked autoplay is retried from the next real user interaction.
      // Ignore older failures if a newer gesture has already started playback.
      if (attempt === playAttempt && error instanceof DOMException && error.name === "NotAllowedError") autoplayBlocked = true;
    });
  }
}

export function getAudioSettings() { return settings; }
export function getServerAudioSettings() { return DEFAULT_AUDIO_SETTINGS; }
export function subscribeAudioSettings(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function restoreAudioSettings() {
  let restored = settings;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved !== null) restored = parseAudioSettings(JSON.parse(saved));
    else {
      restored = parseAudioSettings(JSON.parse(localStorage.getItem(LEGACY_STORAGE_KEY) || "null"));
      // The previous version started silently. Adopt the new default once;
      // future explicit mutes in v2 remain muted across visits.
      if (!restored.music.volume) restored = { ...restored, music: { ...DEFAULT_AUDIO_SETTINGS.music } };
    }
  } catch { /* Keep in-memory settings when browser storage is unavailable. */ }
  updateAudioSettings(restored, false);
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(restored)); } catch { /* Storage is optional. */ }
}

export function updateAudioSettings(next: AudioSettings, persist = true) {
  settings = parseAudioSettings(next);
  if (persist) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(settings)); } catch { /* Keep the in-memory preference. */ }
  }
  syncMusic();
  for (const voice of voices) {
    voice.volume = settings.sfx.volume / 100;
    if (!settings.sfx.volume) { voice.pause(); voices.delete(voice); }
  }
  listeners.forEach((listener) => listener());
}

export function unlockAudio() { unlocked = true; autoplayBlocked = false; syncMusic(); }
export function syncAudioVisibility() { syncMusic(); }
export function pauseAudio() {
  playAttempt++;
  music?.pause();
  for (const voice of voices) voice.pause();
  voices.clear();
}

export function playSfx(effect: SoundEffect) {
  const src = audioAssets.sfx[effect];
  if (typeof document === "undefined" || !src || !unlocked || document.hidden || !settings.sfx.volume) return;
  if (effect === "cloudHover" && voices.size > 0) return;
  const now = performance.now();
  if (now - (lastPlayed.get(effect) ?? -Infinity) < (effect === "cloudHover" ? 350 : 100)) return;
  lastPlayed.set(effect, now);
  // Keep quick repeated interactions from building up unlimited overlapping audio.
  if (voices.size >= 4) {
    const oldest = voices.values().next().value;
    oldest?.pause();
    if (oldest) voices.delete(oldest);
  }
  const voice = new Audio(src);
  voice.volume = settings.sfx.volume / 100;
  const release = () => voices.delete(voice);
  voice.addEventListener("ended", release, { once: true });
  voice.addEventListener("error", release, { once: true });
  voices.add(voice);
  void voice.play().catch(release);
}
