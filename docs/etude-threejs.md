# Study: Three.js for the Archive Botanique scene

> Study only (ticket #1304, follow-up of #1296). Nothing is migrated, no dependency is added.
> The stack's source of truth stays [../../docs/DEPLOYMENT.md](../../docs/DEPLOYMENT.md), then `deploiement.json`:
> adopting the dependency is decided **after reading this note**, and starts there.

## Recommendation: **NO-GO for the scene, GO (optional) for a small decorative layer later**

Replacing the scene by Three.js would multiply the JS weight by ~8 and bring real accessibility and fallback costs,
for a gain the cabinet does not need (it is a photo plus interactive DOM tubes). A later, isolated, lazy-loaded
ambient layer (neon glow, dust) behind the DOM could be reconsidered once N3 (shop) is done.

## What "the scene" is today (measured)

| Item | Fact |
|---|---|
| Rendering | `<img>` cabinet photo (webp, 1400×2100) + DOM tubes drawn as inline SVG (`js/drawing.js`) + CSS neons |
| Interaction | real `<button>`/links, keyboard, `aria-*`, URL routing (`js/route.js`), search, table panel |
| JS | `archive.js` 53.8 KB, `drawing.js` 29.6 KB, `specimens.js` 28.9 KB, `route.js` 4.6 KB |
| Gzipped code (HTML+CSS+JS) | ≈ **52 KB** |
| Images | 4 cabinets, webp ≈ 151–161 KB each (only the shown one is loaded, lazy) |
| Motion | respects `prefers-reduced-motion` (`js/archive.js:189`) |

## HAL reference (what Three.js costs in this portfolio)

HAL (`Hal/package.json`, three 0.186.1) uses it for a full-screen decor canvas (`--z-decor: 0`,
`Hal/docs/architecture-interface.md`), e.g. `public/themes/naturaliste/decor.js` (procedural ground, trees,
fireflies; materials and geometries disposed on teardown). Not static: the canvas is decoration behind the UI, never
the UI itself.

## Comparison

| Criterion | Current scene (DOM/SVG/photo) | Three.js scene | Figure |
|---|---|---|---|
| Weight | ≈ 52 KB gz code | + `three.module.js` 131 KB gz **and** `three.core.js` 286 KB gz = **≈ 417 KB gz** untreeshaken; ≈ 150–200 KB gz with a bundler and tree-shaking (estimate). The repo has no bundler: the app is served as static files | **×3 to ×8** |
| Mobile performance | no GPU loop; layout only | continuous `requestAnimationFrame` + WebGL context: battery and thermal cost; needs DPR cap, pause on `visibilitychange`, and a context-loss handler | not measured (no device test) |
| Accessibility | native: focus, screen reader, zoom, text search, find-in-page | a canvas exposes nothing: every tube would need a DOM twin anyway for focus, labels and reading order (WCAG 2.1 AA 1.1.1, 2.1.1, 4.1.2) | the DOM stays, so Three.js is **additive**, not a replacement |
| No-WebGL fallback | none needed | mandatory: the current scene would have to be kept as the fallback → two scenes to maintain | 2 code paths |
| Refonte effort | — | re-model cabinet (photo → 3D or textured plane), re-do tube SVG as sprites/textures, picking (raycaster) in place of clicks, table-panel animation, route sync (`route.js`), 4 neon variants | estimate **8–15 working days**, plus tests (`tests/smoke.mjs` is DOM-based) |
| Identity ("Botanical Archive", four neons) | exact: the photo is the identity | risk of losing the photographic material; a 3D re-creation is a redesign | high |
| New dependency / supply chain | none | one (`three`), to be declared in `deploiement.json` first | root rules |

## Decision criteria for a future go

Reconsider if **all** hold: the shop (N3) is done; a decorative layer brings real value (user feedback); it can be
**lazy-loaded, optional, off under `prefers-reduced-motion` and on low-end/no-WebGL**, with the DOM scene untouched
underneath; and the gzipped payload stays under ~200 KB.

## Limits of this study (honest)

- **No prototype was run**: no browser or phone available in this automated pass, and no dependency may be added to
  this folder. Weights above are measured on HAL's installed `three@0.186.1` (gzip -9) and on this app's files; the
  tree-shaken size, mobile frame rate and effort are **estimates**.
- To confirm before any go: a throwaway page outside the production scene (`docs/` or a branch), measured on a
  mid-range phone (frame time, battery, memory) and with WebGL disabled.
