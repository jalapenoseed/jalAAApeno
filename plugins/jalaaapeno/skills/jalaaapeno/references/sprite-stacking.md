# Sprite stacking

Use this for rotating pixel vehicles, props, buildings, characters and modular equipment in a top-down or oblique world. Keep hand-drawn poses for side views if horizontal slices lose the silhouette. The kit's `snes` style only filters a 3D frame. For a sprite-stack request, build and show actual slices.

## Start with a turntable

Serve the included `assets/stack.html` to drag the coupe, separate its ten slices and reassemble it. For a smaller starting point, serve this HTML beside `sprite-stack.js`. It runs without Three.js. In a game, keep the simulation in world units and project ground anchors into the low-resolution canvas once per frame.

```html
<canvas id="scene" width="160" height="96"
  style="width:480px;height:288px;image-rendering:pixelated"></canvas>
<script type="module">
import { makeRacer, drawStacks } from './sprite-stack.js'
const ctx = document.querySelector('#scene').getContext('2d')
const stack = makeRacer()
function frame(ms) {
  ctx.fillStyle = '#122439'
  ctx.fillRect(0, 0, 160, 96)
  drawStacks(ctx, [{ stack, x: 80, y: 52, angle: ms / 1000 }])
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
</script>
```

Replace the demo coupe with the game's own art. Work on a grid such as 320×180 or 256×224. Choose the largest integer magnification that fits and letterbox. If the screen is smaller, adjust the logical canvas and camera. Keep interpolation off for the final blit.

## Build a stack

- **From a sheet.** Draw one transparent, equal-size cell per horizontal cut. Layer zero touches the ground. March up one voxel per cell, left to right across rows with no gutters. Use a shared pivot in cell coordinates measured from the top left. Keep empty layers when separating parts. Load a same-origin image, await `image.decode()`, then call `sliceSheet(image, { width: 24, height: 32, layers: 12, first: 0, pivot: [12,16] })`. Advance `first` by 12 per pose. Decode once at load.
- **From orthographic art.** Collect or generate aligned, unlit front, right, back, left and optional overhead views of the same pose. Remove backgrounds, perspective and cast shadows. Match baseline, scale and centre. Front and back are W × Z, sides D × Z, overhead W × D. Overhead has front at bottom. Viewed from the object's right, front is on the left of the image. Use natural opposing views without manually mirroring them. Call `fromViews({ front, right, back, left, top })` on decoded images, canvases or RGBA ImageData. The masks intersect to form a rough volume. Alpha below 128 becomes empty. This estimate cannot recover hidden cavities. Inspect slices, carve gaps or arches, and repaint edges, top faces and identifiable asymmetries. A vanishing part often means two masks disagree.
- **From a mesh.** Voxelize an original model at the target grid spacing, fill interior cells and quantize colours to a shared palette. Export horizontal cuts in sheet order. Compare side, top and diagonal silhouettes against the references. Reserve a highlight for important interaction points. Keep thin details at least two texels deep where rotation loses them.

## Animate and check

Pass all overlapping parts to one `drawStacks(ctx, items, { tilt: 0.65 })` call. Each item has a `stack`, integer screen anchor `x,y`, clockwise `angle` in radians and optional vertical lift `z` in pixels. Ground depth compresses by `tilt`. Project a local mount offset (u,v) by adding `u*cos(a) - v*sin(a)` to x and `tilt*(u*sin(a) + v*cos(a))` to y. Add its height to z. Let a turret aim independently of the chassis. Match all part anchors before drawing. Swap complete poses on gameplay events. Keep collider footprints, feet and shadows on the ground while the art bobs or jumps.

Draw shadows first, then geometry and finally the HUD. The renderer composites the scene from low to high slices. Equal levels use ground y and submission order as tie-breakers. Split transparent effects into a separate pass. For crowds, profile on target and cache isolated poses at 16 or 32 headings. Preserve per-layer rendering for objects that pass through each other.

Inspect eight headings at gameplay scale, an animated 360° turn, two crossing actors and one gear swap. Check for drift, holes, upside-down ordering, blurred edges and popping feet. Confirm a complete revolution reproduces the starting pixels. For a making-of, reveal cuts from the bottom up, assemble them, then rotate the finished object in play.
