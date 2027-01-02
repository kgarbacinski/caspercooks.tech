# What the MIT license does not cover

The code in this repository is MIT licensed (see [LICENSE](./LICENSE)). The items below are not.
If you build your own site from this code, replace them.

## All rights reserved (Kacper Garbacinski)

| What | Where |
|---|---|
| Diorama artwork: rooms, island, cables, figure, sprites, depth maps | `public/diorama/` |
| Brand street facades | `public/sections/` |
| Avatars, icons, social preview images, video covers | `public/logos/nft_avatar*`, `app/icon.png`, `app/apple-icon.png`, `app/opengraph-image.jpg`, `app/twitter-image.jpg`, `public/tiktok-*` |
| The demo animation | `docs/demo.webp` |
| The likeness of Kacper Garbacinski, in any image | everywhere |
| The "KG" initials and seal | everywhere |
| Biography, project descriptions, contact details and other texts about Kacper, including those inside source files | `components/`, `app/`, `PROFILE_README.md`, `BRIEF_REDESIGN_V2.md` |
| Blog articles and their images, except the game content listed below | `components/blog/`, `app/blog/`, `public/blog/` |

The diorama artwork was generated with Google Gemini and then cut into layers. The depth maps were made from it with
Depth Anything V2.

## Belongs to others

- **Company logos** in `public/logos/` (every file except `nft_avatar*`) and company names anywhere in the site or the
  artwork belong to their respective owners. They are here to show where Kacper worked and what he founded. You get no right to use them.
- **Game content from Gothic II** visible in `public/blog/echa-irdorath/` belongs to the game's rights holders.

## Fonts

Fraunces and JetBrains Mono, both under the SIL Open Font License 1.1. You can use them under that license:
[Fraunces](./app/fonts/OFL-Fraunces.txt), [JetBrains Mono](./app/fonts/OFL-JetBrainsMono.txt).

## Libraries

Installed from npm, each under its own license. The ones the site imports (Next.js, React, Framer Motion, Lenis,
react-icons, Resend) are MIT. Three things to know:

- `react-icons` is MIT, but the icons come from other projects. This site uses Font Awesome
  (free icons: CC BY 4.0) and, in the tech stack, Simple Icons (CC0 1.0). Brand icons are trademarks of their owners.
- `gsap` is listed in `package.json` but not imported. It is not MIT: it has its own
  [standard license](https://gsap.com/standard-license).
- Next.js can install `sharp`, whose prebuilt `libvips` binaries are LGPL-3.0-or-later.
