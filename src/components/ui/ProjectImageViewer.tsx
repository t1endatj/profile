"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

type ViewerImage = { src: string; alt: string; label: string };

export default function ProjectImageViewer({ title, images, initialIndex, onClose }: {
  title: string; images: ViewerImage[]; initialIndex: number; onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  const [index, setIndex] = useState(initialIndex);
  const [zoomed, setZoomed] = useState(false);
  const [failed, setFailed] = useState(false);
  const image = images[index];
  useLayoutEffect(() => { closeRef.current = onClose; }, [onClose]);

  useLayoutEffect(() => {
    const dialog = dialogRef.current!;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialog.showModal();
    return () => {
      dialog.close();
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (viewport) { viewport.scrollTop = 0; viewport.scrollLeft = 0; }
  }, [index, zoomed]);

  function move(direction: number) {
    if (images.length < 2) return;
    setIndex((current) => (current + direction + images.length) % images.length);
    setZoomed(false);
    setFailed(false);
  }

  return createPortal(<dialog ref={dialogRef} className="project-image-viewer" aria-labelledby="project-image-viewer-title"
    onCancel={(event) => { event.preventDefault(); event.stopPropagation(); closeRef.current(); }}
    onClick={(event) => { event.stopPropagation(); if (event.target === event.currentTarget) closeRef.current(); }}
    onKeyDown={(event) => {
      // Keep the underlying project dossier on the current project.
      event.stopPropagation();
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") { event.preventDefault(); move(event.key === "ArrowRight" ? 1 : -1); }
    }}>
    <header className="project-image-viewer__header">
      <div><p>Project screenshots</p><h2 id="project-image-viewer-title">{title}</h2></div>
      <div className="project-image-viewer__actions">
        <button type="button" onClick={() => setZoomed((value) => !value)} disabled={failed} aria-pressed={zoomed} aria-label={zoomed ? "Fit image to screen" : "Zoom image"} title={zoomed ? "Fit to screen" : "Zoom image"}>
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="6" /><path d="m15 15 6 6M7 10h6" />{!zoomed && <path d="M10 7v6" />}</svg>
        </button>
        <button type="button" onClick={() => closeRef.current()} autoFocus aria-label="Close image viewer" title="Close image viewer"><span aria-hidden="true">×</span></button>
      </div>
    </header>
    <div ref={viewportRef} className="project-image-viewer__viewport" data-zoomed={zoomed} onClick={(event) => { if (event.target === event.currentTarget) closeRef.current(); }}>
      {failed ? <p className="project-image-viewer__error" role="alert">This image could not be loaded.</p> : <img key={image.src} className="project-image-viewer__image" src={image.src} alt={image.alt} onClick={() => setZoomed((value) => !value)} onError={() => setFailed(true)} />}
    </div>
    <footer className="project-image-viewer__footer">
      <button type="button" onClick={() => move(-1)} disabled={images.length < 2} aria-label="Previous image">←</button>
      <p aria-live="polite"><span>{index + 1} / {images.length}</span>{image.label}</p>
      <button type="button" onClick={() => move(1)} disabled={images.length < 2} aria-label="Next image">→</button>
    </footer>
  </dialog>, document.body);
}
