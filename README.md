# Ink Papercraft Portfolio

Local Next.js App Router scaffold with TypeScript and GSAP ScrollTrigger.
The opening has no visible text/navigation. Scroll to retract the character,
zoom out, reveal the landscape and clouds, then lower the swing.
Cloud buttons open placeholder content in a native dialog.

## Run

```sh
pnpm install
pnpm dev
```

Open http://localhost:3000. Production check: `pnpm build`.
Type check: `pnpm exec tsc --noEmit`. Lint: `pnpm lint`.

## Structure

```text
public/assets/webp/             Transparent image layers (add later)
src/app/                       Layout, metadata, page and global styles
src/components/scene/
  PapercraftStage.tsx           Owns pinned master timeline and modal state
  AirplaneRig.tsx               Camera, window and swing transform wrappers
  CloudMenuLayer.tsx            Data-driven cloud buttons
  SceneryParallax.tsx           Landscape depth layers and decorative bird
  PaperAsset.tsx                next/image or CSS placeholder renderer
src/components/ui/CloudModal.tsx
src/data/cloudSections.ts       Cloud positions and placeholder copy
src/data/sceneAssets.ts         Asset slots, null until artwork is available
```

## Add artwork

1. Add transparent WebP files to `public/assets/webp/`.
2. Set entries in `src/data/sceneAssets.ts`, e.g.
   `airplane: "/assets/webp/airplane.webp"`. Unused slots stay `null`, so no
   missing image requests are made.
3. Adjust layer bounds in `globals.css` to your artwork. Plane, window character
   and swing are independent slots. The swing asset includes ropes, seat and
   seated character. Align the window mask and camera transform origin
   with your plane's window when replacing the current image. Keep the window area transparent in plane artwork
   if the dark window backing should show through.
4. Replace copy and cloud positions in `cloudSections.ts`. Positions are scene
   percentages with separate mobile coordinates.

The supplied `public/background/background.webp`, `public/plane/plane.webp`
and two PNGs in `public/cloud/` are wired in. Alpha bounds in `sceneAssets.ts`
remove transparent margins at render time without changing the original files.
Cloud composition is currently limited to cloud-6/cloud-8 at the lower left
and lower right viewport corners. All other clouds and menu hit areas are
not rendered. Existing image files and section data remain available for the
next composition steps. The clouds keep their horizontal entrance paths.
Each image slot preserves the visible crop ratio. Images are served at original
quality without additional Next.js recompression. Final plane width is capped
at its 532px visible source width; opening zoom is 2.25x (2x on mobile).

The landscape is a single opaque composition, so it zooms as one full-screen
layer. Separate mountain/valley slots remain available for future parallax
artwork. The second user-provided swing-boy reference is used for the seated
character and the matching window portrait. Real-alpha assets and generation
prompts are in `public/assets/characters/`. The window portrait is one connected
silhouette, with the raised arm joined naturally to the shoulder. It is centered
and fitted to the aperture with equal side margins and its aspect ratio intact.
GSAP gently sways the entire portrait by ±0.8 degrees, pauses when it retracts,
and resumes on returning to the opening. Reduced motion does not run this loop.
The plane
mask follows the inner panel at left 29.13%, top 47.04%, width 7.71%, height
22.22% of the visible plane crop. The shutter uses the same plane image cropped
to its 41×60px interior, so it closes without adding fuselage-colored borders.

## Animation

Three independent timelines live in `PapercraftStage.tsx`:

- Initial entrance: a small text-free loading indicator waits at least 250ms
  for the plane and background to decode (bounded at 2.5s). The plane then
  enters from the right over 1.45s using power3.out. Scrolling is unlocked when
  it settles. This plays once per mount and is not repeated on resize.
- Camera/scenery: scroll-linked with `scrub: 0.75`, mapped to 1.15 viewport
  heights (1.35 on mobile). Relative units: retract 0, zoom 1–5.6, end 5.6.
  The shutter lowers while the character retracts. Zoom reaches its final
  framing exactly at the end of the scroll range, without an empty hold.
- Clouds/swing: scroll-triggered, with no scrub. At 95% of the pin's scroll
  range, it plays using real seconds, even if scrolling stops. Clouds slide
  horizontally for 1.2s with 0.16s stagger. The swing begins after 0.35s and
  unfolds over 1.4s; gentle swaying starts after the entrance completes.

`REVEAL_TIMING` controls the threshold and real-time durations. Crossing back
above the threshold reverses the entrance at its own speed and pauses swaying.
Crossing down again resumes it without restarting. Cloud distances are
recalculated on refresh. Menu rendering is deferred while the corner clouds
are being composed. The keyboard skip button completes all three timelines.
`SCROLL_FEEL` softens wheel/trackpad movement to 35% of the native distance;
keyboard and touch scrolling keep their native behavior. The wheel listener
is scoped to the stage, preserves browser zoom gestures, and is cleaned up.

GSAP matchMedia reverts scoped animations and pin spacers on unmount and
breakpoint changes. Loading timers and the temporary scroll lock are cleaned
up on unmount. Reduced motion shows the final scene with no loader, flight,
pin or loop. The stage fills 100dvh; native scroll remains available while
both scrollbar tracks are hidden, with no reserved gutter.
Keyboard users can focus the hidden skip-opening button to jump to the full scene.
The dialog supports Escape, focus trapping/restoration, backdrop dismissal
and body scroll locking. No final portfolio claims or contact links are set.

Typography uses system fonts until final font files are ready; it can be
replaced with next/font/local without requiring a remote font fetch at build.
