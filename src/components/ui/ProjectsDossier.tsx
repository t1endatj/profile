"use client";

import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import gsap from "gsap";
import { PROJECTS } from "@/data/projects";
import ProjectPolaroid from "./ProjectPolaroid";
import "./projects-dossier.css";

export default function ProjectsDossier({ onClose }: { onClose: () => void }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const folderRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLElement>(null);
  const stampRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const transitionRef = useRef<gsap.core.Timeline | null>(null);
  const pendingRef = useRef<number | null>(null);
  const closingRef = useRef(false);
  const closeCallback = useRef(onClose);
  const reduceRef = useRef(false);
  const project = PROJECTS[activeIndex];
  useLayoutEffect(() => { closeCallback.current = onClose; }, [onClose]);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const root = document.documentElement;
    const previousOverflow = root.style.overflowY;
    const previousBodyOverflow = document.body.style.overflow;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    reduceRef.current = media.matches;
    root.style.overflowY = "hidden";
    document.body.style.overflow = "hidden";
    dialog.showModal();
    const ctx = gsap.context(() => {
      if (reduceRef.current) return;
      gsap.fromTo(folderRef.current, { y: 64, rotationX: -12, scale: 0.95, autoAlpha: 0 }, {
        y: 0, rotationX: 0, scale: 1, autoAlpha: 1, duration: 0.72, ease: "back.out(1.12)", clearProps: "transform,opacity,visibility",
      });
    }, dialog);
    const onMotionChange = () => {
      reduceRef.current = media.matches;
      if (!media.matches) return;
      transitionRef.current?.progress(1);
      gsap.killTweensOf(folderRef.current);
      gsap.set(folderRef.current, { clearProps: "all" });
    };
    media.addEventListener("change", onMotionChange);
    return () => {
      media.removeEventListener("change", onMotionChange);
      transitionRef.current?.kill();
      ctx.revert();
      dialog.close();
      root.style.overflowY = previousOverflow;
      document.body.style.overflow = previousBodyOverflow;
      opener?.focus({ preventScroll: true });
    };
  }, []);

  useLayoutEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) return;
    if (dialogRef.current) dialogRef.current.scrollTop = 0;
    sheet.querySelectorAll<HTMLElement>(".dossier-layout, .dossier-story, .project-visual").forEach((element) => { element.scrollTop = 0; });
    const ctx = gsap.context(() => {
      if (reduceRef.current) return;
      transitionRef.current = gsap.timeline({ onComplete: () => { transitionRef.current = null; } })
        .fromTo(sheet, { y: 34, rotation: -0.7, autoAlpha: 0 }, {
          y: 0, rotation: 0, autoAlpha: 1, duration: 0.5, ease: "back.out(1.25)", clearProps: "transform,opacity,visibility",
        }, 0)
        .fromTo(stampRef.current, { scale: 1.75, rotation: -17, autoAlpha: 0 }, {
          scale: 1, rotation: -7, autoAlpha: 1, duration: 0.34, ease: "back.out(1.7)",
        }, 0.24);
    }, sheet);
    return () => ctx.revert();
  }, [activeIndex]);

  function selectProject(index: number, focusTab = false) {
    if (closingRef.current || PROJECTS.length < 2) return;
    const next = (index + PROJECTS.length) % PROJECTS.length;
    if (focusTab || sheetRef.current?.contains(document.activeElement)) tabsRef.current[next]?.focus({ preventScroll: true });
    if (pendingRef.current !== null) { pendingRef.current = next; return; }
    if (next === activeIndex) return;
    transitionRef.current?.kill();
    if (reduceRef.current) { setActiveIndex(next); return; }
    pendingRef.current = next;
    // The old sheet actually leaves before React swaps the dossier content.
    transitionRef.current = gsap.timeline({ onComplete: () => {
      const target = pendingRef.current;
      pendingRef.current = null;
      transitionRef.current = null;
      if (target !== null && target !== activeIndex) setActiveIndex(target);
      else gsap.to(sheetRef.current, { y: 0, rotation: 0, autoAlpha: 1, duration: 0.25 });
    } }).to(sheetRef.current, { y: 28, rotation: 0.8, autoAlpha: 0, duration: 0.2, ease: "power2.in" });
  }

  function requestClose() {
    if (closingRef.current) return;
    closingRef.current = true;
    transitionRef.current?.kill();
    if (reduceRef.current) { closeCallback.current(); return; }
    gsap.killTweensOf(folderRef.current);
    transitionRef.current = gsap.timeline({ onComplete: () => closeCallback.current() })
      .to(folderRef.current, { y: 30, rotationX: -6, scale: 0.97, autoAlpha: 0, duration: 0.24, ease: "power2.in" });
  }

  function onKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const isTab = (event.target as HTMLElement).getAttribute("role") === "tab";
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      selectProject((pendingRef.current ?? activeIndex) + (event.key === "ArrowRight" ? 1 : -1), isTab);
    } else if (isTab && (event.key === "Home" || event.key === "End")) {
      event.preventDefault();
      selectProject(event.key === "Home" ? 0 : PROJECTS.length - 1, true);
    }
  }

  return <dialog ref={dialogRef} id="cloud-modal" className="projects-dialog" aria-labelledby="projects-dossier-title"
    onKeyDown={onKeyDown} onCancel={(event) => { event.preventDefault(); requestClose(); }}
    onClick={(event) => { if (event.target === event.currentTarget) requestClose(); }}>
    <div ref={folderRef} className="dossier-folder">
      <header className="dossier-header">
        <div><p className="dossier-eyebrow">Selected projects</p><h2 id="projects-dossier-title">Project dossiers<span aria-hidden="true">.</span></h2></div>
        <button type="button" className="dossier-close" onClick={requestClose} autoFocus aria-label="Close project dossiers"><span aria-hidden="true">×</span><kbd>ESC</kbd></button>
      </header>
      <div className="dossier-tabs" role="tablist" aria-label="Project dossiers">
        {PROJECTS.map((item, index) => <button key={item.id} ref={(node) => { tabsRef.current[index] = node; }}
          type="button" role="tab" id={`tab-${item.id}`} aria-controls="project-dossier-panel" aria-selected={activeIndex === index}
          tabIndex={activeIndex === index ? 0 : -1} onClick={() => selectProject(index)}>{item.tabLabel}</button>)}
      </div>
      <div className="dossier-stack">
        <span className="dossier-backing dossier-backing--one" aria-hidden="true" /><span className="dossier-backing dossier-backing--two" aria-hidden="true" />
        <div className="dossier-cover">
          <div className="dossier-binding" aria-hidden="true"><i /><i /></div>
          <article ref={sheetRef} id="project-dossier-panel" role="tabpanel" aria-labelledby={`tab-${project.id}`} tabIndex={0} className="dossier-sheet">
            <div className="dossier-sheet__folio"><span>{project.code} / {project.isSample ? "Illustrative case study" : "Project record"}</span><span>{String(activeIndex + 1).padStart(2, "0")} — {String(PROJECTS.length).padStart(2, "0")}</span></div>
            {project.isSample && <p className="dossier-sample">Sample dossier · content, status and interface are illustrative.</p>}
            <div className="dossier-layout">
              <ProjectPolaroid key={project.id} project={project} />
              <div className="dossier-story" tabIndex={0} aria-label="Project details">
                <div ref={stampRef} className="dossier-stamp" aria-label={`${project.isSample ? "Sample status: " : "Status: "}${project.statusStamp}`}>{project.statusStamp}{project.isSample && <small>concept file</small>}</div>
                {project.team && <p className="dossier-team">{project.team}</p>}
                <p className="dossier-meta">{project.role}{project.year && <> <span>/</span> {project.year}</>}</p>
                <h3>{project.title}</h3><p className="dossier-summary">{project.summary}</p>
                {project.features && <section className="dossier-features" aria-label="Key features"><h4>Key features</h4><ul>{project.features.map((feature) => <li key={feature}>{feature}</li>)}</ul></section>}
                {project.contribution && <section className="dossier-contribution" aria-label="My contribution"><h4>My contribution</h4><p>{project.contribution}</p></section>}
                {!project.engineeringOnBack && project.hardestChallenge && <section className="dossier-engineering" aria-label="Engineering highlight"><h4>Engineering field notes</h4>
                  <p><strong>The challenge</strong>{project.hardestChallenge.problem}</p>
                  <p><strong>The approach</strong>{project.hardestChallenge.solution}</p>
                </section>}
                <ul className="dossier-tech" aria-label="Technology stack">{project.techStack.map((tech) => <li key={tech}>{tech}</li>)}</ul>
                {project.accessNote && <p className="dossier-access-note">{project.accessNote}</p>}
                <div className="dossier-links" role="group" aria-label="Project access">
                  {project.website.status === "live"
                    ? <a className="dossier-link dossier-link--primary" href={project.website.url} target="_blank" rel="noopener noreferrer">Visit website <span aria-hidden="true">↗</span></a>
                    : <button type="button" className="dossier-link dossier-link--unavailable" disabled>{project.website.status === "offline" ? "Website offline" : "Website unavailable"}</button>}
                  {project.repository.status === "public"
                    ? <a className="dossier-link" href={project.repository.url} target="_blank" rel="noopener noreferrer">View repository <span aria-hidden="true">↗</span></a>
                    : <button type="button" className={`dossier-link dossier-link--unavailable${project.repository.status === "private" ? " dossier-link--private" : ""}`} disabled>{project.repository.status === "private" ? "Private repository" : "Repository unavailable"}</button>}
                </div>
              </div>
            </div>
          </article>
          <footer className="dossier-footer"><div><button type="button" aria-label="Previous project" onClick={() => selectProject(activeIndex - 1)}>←</button><span>{activeIndex + 1} / {PROJECTS.length}</span><button type="button" aria-label="Next project" onClick={() => selectProject(activeIndex + 1)}>→</button></div></footer>
        </div>
      </div>
    </div>
  </dialog>;
}
