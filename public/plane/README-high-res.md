# AI-restored main airplane

Built-in image_gen edit, using the existing plane.webp as the edit target. No CLI/API fallback was used.

## Saved assets

- plane.webp: retained original website source (2752 x 1536, visible bounds 910,284,1064,540).
- plane-ai-native.png: unmodified native AI output, 1725 x 912, with transparency.
- plane-high-res-v1.webp: website asset, 4256 x 2160, quality 96 and full-quality alpha. The restored AI output is cropped to its visible bounds (33,25,1675,864) and mapped into the original 1064 x 540 coordinate system at 4x for delivery. This is an AI detail restoration followed by a high-resolution export, not a claim of native 4K model output.

The original crop was supplied with 24 px transparent padding. RGB values of fully transparent pixels were cleared before editing to avoid invisible source artifacts influencing the model. The original file was preserved.

## Alignment

The original rig, camera scale, window mask, portrait and swing coordinates are retained. The shutter uses the same high-resolution source, with the old aperture (310,254,82,120) scaled exactly by 4 to (1240,1016,328,480). This keeps the overlay position and size unchanged and avoids a low-resolution shutter patch.

Normalized graphite contour checks before replacement: original vertical frame edges x=291/301/395/406, restored x=290/300/395/406; original horizontal frame edges y=236/247/377/388, restored y=238/248/377/389. Compare at the opening zoom and with the shutter closed when changing this asset again.

## Exact final prompt

transparent_background=true

Use case: precise-object-edit / high-resolution restoration.
Input image 1 is the EDIT TARGET: the exact airplane asset already used in an animated website. Perform a faithful AI super-resolution restoration of this very image. This is not a redesign or a new airplane.
Return the highest native resolution available, ideally 4448 x 2352 pixels (four times the 1112 x 588 input canvas), with the airplane itself occupying almost the full width as in the reference. Reconstruct fine paper grain, crisp continuous graphite pencil contours, subtle paper folds and sparse hatching that were blurred by low-resolution sampling. Keep its warm ivory matte cardstock, restrained beige shading and delicate hand-drawn ink papercraft aesthetic. Detail should hold up in a close-up at 1200 CSS pixels.
MANDATORY GEOMETRY LOCK: preserve the original exact left-facing silhouette, profile, proportions, perspective, rounded nose, cockpit windows, tall swept tail fin, small rear stabilizer and the large foreground wing. Preserve every contour's placement relative to the reference canvas. No added engines, landing gear, markings or new parts. Keep the same seven small passenger windows, in the same positions and sizes.
MOST IMPORTANT: keep the large rounded rectangular main window and its doubled graphite rim in exactly the same position, size and shape. In the original airplane's tight 1064 x 540 bounding box the main inner aperture is x=310, y=254, width=82, height=120; its center is 32.99% from the left and 58.15% from the top. The reference canvas adds 24px transparent padding on each side; preserve that framing proportionally. Do not shift or enlarge this window or redraw its shape. Keep its interior as the original closed ivory panel; no person.
Preserve genuine transparent alpha outside the airplane. Do not draw black/white/checkerboard background, shadows outside the existing edge, glow, halo, text, watermark, or a surrounding scene. Only restore clarity and texture while preserving geometry and color.

