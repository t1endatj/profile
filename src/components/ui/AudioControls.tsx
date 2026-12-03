"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { getAudioSettings, getServerAudioSettings, pauseAudio, restoreAudioSettings, subscribeAudioSettings, syncAudioVisibility, unlockAudio, updateAudioSettings, type AudioChannel } from "@/lib/audio";

export default function AudioControls() {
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

  const audible = settings.music.volume > 0 || settings.sfx.volume > 0;

  return <div ref={rootRef} className="sound-control">
    <button ref={buttonRef} type="button" className="scene-control-button sound-trigger" data-audio-trigger aria-label="Sound settings" aria-expanded={open} aria-controls={panelId} aria-haspopup="dialog" title="Sound settings" onClick={() => { unlockAudio(); setOpen((value) => !value); }}>
      <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path d="m5.5 12 5-.2 6.8-5.1.5 18.6-7.3-5.1-4.7-.1Z" fill="#ede4d2" />
        <path d="m10.5 11.8.2 8.4M7.5 14.3l.1 3.8" opacity=".45" strokeWidth=".8" />
        {audible ? <><path d="M21 11.2c2.6 2.4 2.6 7.2.1 9.6M24.8 7.5c4.6 4.6 4.8 12.4.3 17" /><path d="m23.5 9 .8.8M26.2 22.5l-.7.9" opacity=".3" strokeWidth=".8" /></> : <path d="m22 13 5 6m-.2-6.2-4.6 6.6" />}
      </svg>
    </button>
    {open && <div id={panelId} className="sound-panel" role="dialog" aria-label="Sound settings">
      <div className="sound-panel__heading"><span>Sound</span><button type="button" aria-label="Close sound settings" onClick={() => { setOpen(false); buttonRef.current?.focus({ preventScroll: true }); }}>×</button></div>
      {(["music", "sfx"] as const).map((channel) => <div key={channel} className="sound-channel" data-muted={settings[channel].volume === 0}>
        <div className="sound-channel__heading"><label htmlFor={`${panelId}-${channel}`}>{channel === "music" ? "Music" : "SFX"}</label></div>
        <div className="sound-channel__volume"><input id={`${panelId}-${channel}`} type="range" min="0" max="100" step="1" value={settings[channel].volume} aria-label={channel === "music" ? "Music volume" : "Sound effects volume"} style={{ "--volume": `${settings[channel].volume}%` } as CSSProperties} onChange={(event) => changeVolume(channel, Number(event.target.value))} /><span aria-hidden="true">{settings[channel].volume}</span></div>
      </div>)}
    </div>}
  </div>;
}
