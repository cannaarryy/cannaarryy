# Canary / Digital Studio

## Original work
The human avatar, glasses, swept hair, overshirt, articulated arms, workstation,
chair, keyboard, plant and cup are built from original geometry in
components/avatar/createStudio.ts. The fallback drawing in
public/avatar/studio.svg is also original. No external avatar or model is loaded.

Project artwork in components/studio/ProjectVisual.tsx is an original conceptual
illustration, labelled in the interface. It is not a screenshot or a claim about
project usage, performance or customer numbers.

## Fonts
Manrope — Copyright 2019 The Manrope Project Authors.
Instrument Serif — Copyright 2022 The Instrument Serif Project Authors.
Both are SIL Open Font License 1.1, served locally with their notices in
public/licenses/. Packages are pinned in package-lock.json.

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
is respected. No WebGL: original vector portrait and normal DOM content.
The scene stops continuous rendering when out of view. DPR is capped at 1.5.

Only ClientFlow, Notyx Logs and Notyx FPS Booster are presented, verified public
on 2026-12-01. No email address or private project is shown.
