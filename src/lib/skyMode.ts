export type SkyMode = "day" | "night";

export const SKY_MODE_STORAGE_KEY = "dat:sky-mode";
export const DEFAULT_SKY_MODE: SkyMode = "day";

let preference: SkyMode | undefined;
const listeners = new Set<() => void>();

export function getServerSkyMode(): SkyMode { return DEFAULT_SKY_MODE; }

export function getSkyMode(): SkyMode {
  if (preference !== undefined) return preference;
  try {
    preference = localStorage.getItem(SKY_MODE_STORAGE_KEY) === "night" ? "night" : DEFAULT_SKY_MODE;
  } catch {
    return DEFAULT_SKY_MODE;
  }
  return preference;
}

export function subscribeSkyMode(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function saveSkyMode(mode: SkyMode) {
  preference = mode;
  try { localStorage.setItem(SKY_MODE_STORAGE_KEY, mode); } catch { /* Keep the selection for this visit. */ }
  listeners.forEach((listener) => listener());
}
