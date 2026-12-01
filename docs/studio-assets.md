# Canary / Digital Studio

## Character and studio

The base character is Snow v3 by Blender Foundation. The web adaptation
uses a simplified armature, edited facial geometry and locally served textures.
Canary's pointed cowl, pearl lenses, pleated cape, segmented chest armor,
split feather insignia and forearm guards were modelled for this portfolio.
The WebP fallback is a render of the same dressed character.
See [Snow v3](https://studio.blender.org/characters/snow/v3/),
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) and
[the modification notice](../public/licenses/snow-CC-BY.txt).

To rebuild the GLB, extract Snow v3 with its maps, then open its blend file
in background Blender with auto-execution disabled and run the local exporter.
The exporter and costume geometry live in `scripts/avatar/`.
The browser uses the Draco decoder bundled with Three.js, served from
`public/draco/` under the [Apache licence](../public/licenses/draco-Apache-2.0.txt).
The desk, keyboard, monitor, chair and cup are modelled in
`components/avatar/createWorkstation.ts`.

Project artwork in components/studio/ProjectVisual.tsx is an original conceptual
illustration, labelled in the interface. It is not a screenshot or a claim about
project usage, performance or customer numbers.

## Fonts
Manrope — Copyright 2019 The Manrope Project Authors.
The portfolio serves Manrope locally under SIL Open Font License 1.1.
The licence is in public/licenses/. Packages are pinned in package-lock.json.

## Reference boundary
Visual and interaction research: https://www.moncy.dev/ and
https://github.com/MoncyDev/Portfolio-Website, by Moncy Yohannan.
The PPL v1.0 permits inspiration and study, and prohibits reproducing the
complete website, design, experience and original assets.
No Moncy code, models, textures or proprietary avatar are incorporated.
No asset extraction or decryption was performed.
The introductory segment of https://www.youtube.com/watch?v=QtfpAclIqqk was
observed in the browser; it was not downloaded or treated as a reuse licence.

## Behaviour
Desktop: pointer-driven head, scroll-driven camera and articulated typing pose;
a stationary section maps vertical scroll to the work gallery's horizontal travel.
Mobile: a compact portrait and native horizontal scrolling, with previous/next
controls. Reduced motion: static 3D rendering and a normal grid; the OS preference
is respected. When WebGL is unavailable the matching WebP portrait is shown.
The scene stops continuous rendering when out of view. DPR is capped at 1.5.

Only ClientFlow, Notyx Logs and Notyx FPS Booster are presented, verified public
on 2026-12-01. No email address or private project is shown.
