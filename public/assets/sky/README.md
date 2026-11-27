# Papercraft sky decorations

Generated with the built-in image_gen tool using the supplied bird/paper-plane screenshot as the style reference. No API/CLI fallback was used.

## Files

| Asset | Original | Web version |
| --- | --- | --- |
| bird-rising | source/bird-rising.png | bird-rising.webp |
| bird-gliding | source/bird-gliding.png | bird-gliding.webp |
| bird-banking | source/bird-banking.png | bird-banking.webp |
| paper-plane-gliding | source/paper-plane-gliding.png | paper-plane-gliding.webp |
| paper-plane-banking | source/paper-plane-banking.png | paper-plane-banking.webp |

All PNG originals retain the generated alpha channel. The 512 px WebP copies preserve transparency; the five web assets total 57,944 bytes. Alpha bounds in src/data/skyDetailAssets.ts crop the transparent margins at render time. The source screenshot is saved as source/style-reference.png.

SkyDetails.tsx places six decorations, including a second mirrored gliding bird. They reveal with the scenery, drift gently after the scene is ready, and remain behind the main airplane. Reduced motion disables the drift.

## Exact final prompts

Each prompt used transparent_background=true and the supplied screenshot as referenced_image_paths.

### bird-rising

Use case: illustration-story. Edit the supplied reference into ONE isolated decoration sprite for an Ink Papercraft portfolio. Reference image 1 provides the exact visual style: warm ivory matte paper #F5F2EB, fine irregular soft graphite #70695D outlines, very sparse pencil hatching, delicate folded/cut paper thickness, muted low contrast storybook illustration, very subtle edge shadow. Remove the sky, clouds and all other subjects. Output a genuinely transparent background with clean alpha, no checkerboard, no scene, no text, no border or watermark. Entire subject centered and uncropped, occupying about 70 percent of the frame, generous transparent margin. Keep it simple and recognizable when displayed only 30 to 65 pixels wide. One tiny stylized paper bird like the birds in the reference, flying toward the right in a gentle upstroke. Wings lifted into an asymmetrical open V, rounded tiny head and beak, short forked tail. Minimal broad paper silhouette rather than detailed feathers.

### bird-gliding

Use case: illustration-story. Edit the supplied reference into ONE isolated decoration sprite for an Ink Papercraft portfolio. Reference image 1 provides the exact visual style: warm ivory matte paper #F5F2EB, fine irregular soft graphite #70695D outlines, very sparse pencil hatching, delicate folded/cut paper thickness, muted low contrast storybook illustration, very subtle edge shadow. Remove the sky, clouds and all other subjects. Output a genuinely transparent background with clean alpha, no checkerboard, no scene, no text, no border or watermark. Entire subject centered and uncropped, occupying about 70 percent of the frame, generous transparent margin. Keep it simple and recognizable when displayed only 30 to 65 pixels wide. One tiny stylized paper bird like the birds in the reference, gliding toward the left, with both wings spread almost horizontally in a shallow sweeping arc, small head and beak, short tapered tail. Three quarter side view; calm graceful silhouette, no detailed feathers.

### bird-banking

Use case: illustration-story. Edit the supplied reference into ONE isolated decoration sprite for an Ink Papercraft portfolio. Reference image 1 provides the exact visual style: warm ivory matte paper #F5F2EB, fine irregular soft graphite #70695D outlines, very sparse pencil hatching, delicate folded/cut paper thickness, muted low contrast storybook illustration, very subtle edge shadow. Remove the sky, clouds and all other subjects. Output a genuinely transparent background with clean alpha, no checkerboard, no scene, no text, no border or watermark. Entire subject centered and uncropped, occupying about 70 percent of the frame, generous transparent margin. Keep it simple and recognizable when displayed only 30 to 65 pixels wide. One tiny stylized paper bird like the birds in the reference, banking upward toward the right, one wing raised and one wing angled downward, slight curve in its body, small beak and a short split tail. A distinct dynamic turning pose, no detailed feathers.

### paper-plane-gliding

Use case: illustration-story. Edit the supplied reference into ONE isolated decoration sprite for an Ink Papercraft portfolio. Reference image 1 provides the exact visual style: warm ivory matte paper #F5F2EB, fine irregular soft graphite #70695D outlines, very sparse pencil hatching, delicate folded/cut paper thickness, muted low contrast storybook illustration, very subtle edge shadow. Remove the sky, clouds and all other subjects. Output a genuinely transparent background with clean alpha, no checkerboard, no scene, no text, no border or watermark. Entire subject centered and uncropped, occupying about 70 percent of the frame, generous transparent margin. Keep it simple and recognizable when displayed only 30 to 65 pixels wide. One folded ivory paper airplane in three quarter side view flying toward the left and slightly downward. Long sharp triangular nose, two broad folded wings with clearly readable graphite fold lines and soft beige shading between folds. Match the little origami plane visible on the left side of the reference, no bird features.

### paper-plane-banking

Use case: illustration-story. Edit the supplied reference into ONE isolated decoration sprite for an Ink Papercraft portfolio. Reference image 1 provides the exact visual style: warm ivory matte paper #F5F2EB, fine irregular soft graphite #70695D outlines, very sparse pencil hatching, delicate folded/cut paper thickness, muted low contrast storybook illustration, very subtle edge shadow. Remove the sky, clouds and all other subjects. Output a genuinely transparent background with clean alpha, no checkerboard, no scene, no text, no border or watermark. Entire subject centered and uncropped, occupying about 70 percent of the frame, generous transparent margin. Keep it simple and recognizable when displayed only 30 to 65 pixels wide. One folded ivory paper airplane in a three quarter TOP view banking upward toward the right. Shorter wide triangular delta wings, a crisp central ridge and asymmetric perspective that shows one wing larger than the other; a distinct upward turning pose, delicate pencil fold lines. Match the reference paper material, no bird features.

