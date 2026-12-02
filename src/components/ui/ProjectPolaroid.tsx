"use client";

import { useState } from "react";
import Image from "next/image";
import type { ProjectItem } from "@/data/projects";
import ProjectImageViewer from "./ProjectImageViewer";

function ProductSketch({ kind }: { kind: ProjectItem["previewKind"] }) {
  if (kind === "pending") return <div className="project-preview-pending"><svg viewBox="0 0 64 48" fill="none" aria-hidden="true"><rect x="5" y="5" width="54" height="38" rx="2" /><circle cx="21" cy="17" r="4" /><path d="m6 35 14-12 11 10 10-8 17 14" /></svg><strong>Project screenshots</strong><span>To be added</span></div>;
  return <div className={`product-sketch product-sketch--${kind}`} aria-hidden="true">
    <div className="product-sketch__bar"><i /><i /><i /><span>{kind === "commerce" ? "cloudshop / store" : "syncboard / workspace"}</span></div>
    {kind === "commerce" ? <>
      <div className="product-sketch__heading">Product catalog</div>
      <div className="product-sketch__products">{["Ceramics", "Everyday objects", "Soft essentials"].map((label, i) => <div key={label}>
        <div className={`product-sketch__object product-sketch__object--${i}`} /><span>{label}</span><b>Explore ↗</b>
      </div>)}</div>
      <div className="product-sketch__footer">Browse products</div>
    </> : <div className="product-sketch__canvas">
      <span className="sketch-note sketch-note--one">Project<br />notes</span>
      <svg viewBox="0 0 300 180" preserveAspectRatio="none"><path d="M85 70 C140 25 140 145 215 105 M207 94 l10 12 -15 2" /></svg>
      <span className="sketch-note sketch-note--two">Shared<br />workspace</span>
      <span className="sketch-cursor">↖ teammate</span>
    </div>}
    <span className="product-sketch__caption">Interface study · illustrative preview</span>
  </div>;
}

export default function ProjectPolaroid({ project }: { project: ProjectItem }) {
  const [blueprint, setBlueprint] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [screenshotIndex, setScreenshotIndex] = useState(0);
  const [viewerOpen, setViewerOpen] = useState(false);
  const screenshot = project.screenshots?.[screenshotIndex];
  const imageSrc = screenshot?.src ?? project.previewImage;
  const imageAlt = screenshot?.alt ?? project.previewAlt;
  const hasGallery = (project.screenshots?.length ?? 0) > 1;
  const viewerImages = project.screenshots?.length ? project.screenshots : imageSrc ? [{ src: imageSrc, alt: imageAlt, label: "Product view" }] : [];
  const canExpand = viewerImages.length > 0 && !imageFailed;
  return <div className="project-visual">
    <div className="project-polaroid" data-blueprint={blueprint}>
      <span className="project-paperclip" aria-hidden="true" />
      <div className="project-polaroid__rotor">
        <div className="project-polaroid__face project-polaroid__front" inert={blueprint} aria-hidden={blueprint}>
          <button className="project-preview-button" data-screenshot={Boolean(screenshot)} onClick={() => setViewerOpen(true)} disabled={!canExpand} aria-label={`View ${project.title} image larger`} aria-haspopup="dialog">
            {imageSrc && !imageFailed ? <Image src={imageSrc} alt={imageAlt} fill sizes="(max-width: 760px) 85vw, 400px" unoptimized onError={() => setImageFailed(true)} /> : <ProductSketch kind={project.previewKind} />}
            {canExpand && <span className="project-flip-corner" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5M4 4l6 6m10-6-6 6M4 20l6-6m10 6-6-6" /></svg></span>}
          </button>
          <p className="project-impact">{project.impactMetric}</p>
          <span className="project-photo-caption">{screenshot ? `${screenshotIndex + 1} / ${project.screenshots!.length} · ${screenshot.label}` : project.isSample ? "Product concept / sample dossier" : `${project.code} / Product view`}</span>
        </div>
        <div className="project-polaroid__face project-polaroid__back" inert={!blueprint} aria-hidden={!blueprint}>
          <div className="blueprint-heading"><span>Engineering blueprint</span><span>{project.code}</span></div>
          <ol className="blueprint-flow" aria-label="System architecture">
            {project.architectureFlow.map((node, index) => <li key={`${index}-${node}`}>
              <span className="blueprint-flow__number">{String(index + 1).padStart(2, "0")}</span><span>{node}</span>
              {index < project.architectureFlow.length - 1 && <svg className="blueprint-flow__arrow" viewBox="0 0 20 24" aria-hidden="true"><path d="M10 1v19m-4-4 4 4 4-4" /></svg>}
            </li>)}
          </ol>
          {project.engineeringOnBack && (project.hardestChallenge || project.engineeringNote) && <div className="blueprint-field-note"><strong>{project.engineeringLabel ?? "Technical focus"}</strong>{project.hardestChallenge && <><p>{project.hardestChallenge.problem}</p><p>{project.hardestChallenge.solution}</p></>}{project.engineeringNote && <p>{project.engineeringNote}</p>}</div>}
          <p className="blueprint-note">{project.architectureNote ?? (project.isSample ? "Proposed architecture / concept study" : "System architecture")}</p>
        </div>
      </div>
    </div>
    <div className="project-screenshot-nav" role="group" aria-label="Project screenshots" inert={blueprint || !hasGallery} aria-hidden={blueprint || !hasGallery} style={{ visibility: blueprint || !hasGallery ? "hidden" : "visible" }}>{project.screenshots?.map((shot, index) => <button type="button" key={shot.src} aria-pressed={screenshotIndex === index} onClick={() => { setScreenshotIndex(index); setImageFailed(false); }}><span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>{shot.label}</button>)}</div>
    <button className="project-flip-button" onClick={() => setBlueprint((value) => !value)} aria-pressed={blueprint}>
      <span aria-hidden="true">{blueprint ? "↺" : "↻"}</span>{blueprint ? "View product" : "Flip to engineering"}
    </button>
    <p className="project-visual-note">{blueprint ? "System architecture and technical notes." : canExpand ? "Select the image to view it larger." : "Project preview to be added."}</p>
    {viewerOpen && canExpand && <ProjectImageViewer title={project.title} images={viewerImages} initialIndex={screenshotIndex} onClose={() => setViewerOpen(false)} />}
  </div>;
}
