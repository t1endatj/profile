"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { getAudioSettings, getServerAudioSettings, pauseAudio, restoreAudioSettings, subscribeAudioSettings, syncAudioVisibility, unlockAudio, updateAudioSettings, type AudioChannel } from "@/lib/audio";
import type { SkyMode } from "@/lib/skyMode";

export default function AudioControls({ skyMode, onSkyModeChange }: {
  skyMode: SkyMode;
  onSkyModeChange: (mode: SkyMode) => void;
}) {
  const [open, setOpen] = useState(false);
  const settings = useSyncExternalStore(subscribeAudioSettings, getAudioSettings, getServerAudioSettings);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    restoreAudioSettings();
    const gesture = () => unlockAudio();
    const onKey = (event: KeyboardEvent) => { if (!event.ctrlKey && !event.metaKey && !event.altKey) gesture(); };
    window.addEventListener("pointerdown", gesture);
    window.addEventListener("click", gesture);
    window.addEventListener("touchend", gesture, { passive: true });
    window.addEventListener("keydown", onKey);
    document.addEventListener("visibilitychange", syncAudioVisibility);
    return () => {
      window.removeEventListener("pointerdown", gesture);
      window.removeEventListener("click", gesture);
      window.removeEventListener("touchend", gesture);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("visibilitychange", syncAudioVisibility);
      pauseAudio();
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => { if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false); };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault(); event.stopPropagation(); setOpen(false); buttonRef.current?.focus({ preventScroll: true });
    };
    const focusOut = (event: FocusEvent) => { if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false); };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    document.addEventListener("focusin", focusOut);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
      document.removeEventListener("focusin", focusOut);
    };
  }, [open]);

  function changeVolume(channel: AudioChannel, volume: number) {
    unlockAudio();
    updateAudioSettings({ ...getAudioSettings(), [channel]: { volume } });
  }

  return <div ref={rootRef} className="sound-control">
    <button ref={buttonRef} type="button" className="scene-control-button sound-trigger" data-audio-trigger aria-label="Settings" aria-expanded={open} aria-controls={panelId} aria-haspopup="dialog" title="Settings" onClick={() => { unlockAudio(); setOpen((value) => !value); }}>
      <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path d="M7 21c-2-4-1-10 3-13 5-4 12-2 15 3 2 3 2 7 0 10M6 25h20" />
        <path className="sound-trigger__paper" d="M12 21c-3-2-3-6 0-9 3-2 7-1 9 2 1 3 0 5-2 7Z" fill="var(--settings-icon-paper, #ede4d2)" />
        <path d="m16 17 3-3m-12-3 2 1m7-6v2m9 3-2 1" />
      </svg>
    </button>
    {open && <div id={panelId} className="sound-panel" role="dialog" aria-label="Settings">
      <div className="sound-panel__heading"><span>Settings</span><button type="button" aria-label="Close settings" onClick={() => { setOpen(false); buttonRef.current?.focus({ preventScroll: true }); }}>×</button></div>
      <fieldset className="sky-switch">
        <legend>Sky</legend>
        <div className="sky-switch__options">
          <button type="button" aria-pressed={skyMode === "day"} onClick={() => onSkyModeChange("day")}>Day</button>
          <button type="button" aria-pressed={skyMode === "night"} onClick={() => onSkyModeChange("night")}>Night</button>
        </div>
      </fieldset>
      {(["music", "sfx"] as const).map((channel) => <div key={channel} className="sound-channel">
        <div className="sound-channel__heading"><label htmlFor={`${panelId}-${channel}`}>{channel === "music" ? "Music" : "SFX"}</label></div>
        <div className="sound-channel__volume"><input id={`${panelId}-${channel}`} type="range" min="0" max="100" step="1" value={settings[channel].volume} aria-label={channel === "music" ? "Music volume" : "Sound effects volume"} style={{ "--volume": `${settings[channel].volume}%` } as CSSProperties} onChange={(event) => changeVolume(channel, Number(event.target.value))} /><span aria-hidden="true">{settings[channel].volume}</span></div>
      </div>)}
    </div>}
  </div>;
}
