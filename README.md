# caspercooks.tech

A portfolio built as a papercraft diorama: five rooms on a floating island, with depth that reacts to your cursor.
The depth comes from flat images, depth maps and small WebGL shaders. There are no 3D model files.

**Live: [caspercooks.tech](https://caspercooks.tech)**

![The island unfolds, two rooms are explored with the cursor, then the page switches from DEV to CEO](./docs/demo.webp)

> **Would you use a clean starter version of this?** One neutral room, plus instructions for an AI agent to build your
> own. [Tell me in this issue](https://github.com/kgarbacinski/caspercooks.tech/issues/1) and say which theme you would make.

## What it does

- **Two worlds.** The DEV / CEO switch folds the rooms away and brings in another set. The figure and accent color change too.
- **Rooms with depth.** Hover over a room with a mouse and it lifts, shifts in perspective and is lit by a lamp that follows the cursor.
- **Rooms as navigation.** Each room links to the matching section of the page.
- **Paper sounds.** Synthesized with the Web Audio API, with no audio files. Off until you turn them on.
- **Workshop receipt.** `⌘K` or `Ctrl+K` prints a short brief that can prefill the contact form.
- **Reduced motion.** With `prefers-reduced-motion`, the WebGL effects do not run.

## How the 2.5D works

1. **Layers.** The island is a base image with five separately cut rooms and a figure placed on top. Positions are
   percentages of one frame, in [`layout.ts`](./components/diorama/layout.ts).
2. **Depth maps.** Each room has a small grayscale image: white is near, black is far. They were made with
   Depth Anything V2.
3. **Parallax.** When you hover over a room on the island, [`DepthRoom.tsx`](./components/diorama/DepthRoom.tsx) replaces
   its image with a WebGL canvas that draws one rectangle. For every pixel, the fragment shader reads the depth and shifts the image lookup:

   ```glsl
   float d = texture2D(uDep, q).r;
   return q - uOff * (d - uRef) * (1. - frz(q));
   ```

   `uOff` follows the cursor (and, in the page sections, the scroll) and `uRef` is the depth that stays still. `frz` freezes the areas under animated parts,
   such as screens, so those layers stay aligned.
   In the page sections, the same effect runs while a room is on screen.
4. **Light.** A second canvas draws the lamp. [Its shader](./components/diorama/paperLight.ts) takes up to 28 steps
   through the depth map towards the light to find what casts a shadow.
5. **Cleanup.** When the effect ends, the plain image returns and the WebGL context is released. If WebGL is not
   available, the image simply stays.

WebGL also draws the opening animation ([`PaperIntro.tsx`](./components/diorama/PaperIntro.tsx)) and, on larger screens
with a mouse, the dust behind the island ([`AtmosphereCanvas.tsx`](./components/diorama/AtmosphereCanvas.tsx)).

All diorama images, for both worlds and every resolution, take 2.8 MB in total. The browser picks the sizes it needs.

## Run it

You need Node.js 20 or newer.

```bash
git clone https://github.com/kgarbacinski/caspercooks.tech.git
cd caspercooks.tech
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). For a production build, run `npm run build` and then `npm start`.

### Contact form

The form sends email through [Resend](https://resend.com). Put your key in `.env.local`:

```bash
RESEND_API_KEY=your_key
```

Without the key, the site works but the form returns an error. Before you deploy your own copy, change the sender and
recipient in [`app/api/contact/route.ts`](./app/api/contact/route.ts).

## Make it yours

This is a real personal site, not a template, so some work is manual:

| To change | Edit |
|---|---|
| Room labels and links | `components/diorama/rooms.ts` |
| Colors | `tailwind.config.ts`, `app/globals.css` and the accent values in `HeroSection.tsx`, `Diorama.tsx` and `Cables.tsx` |
| Texts, projects, companies | the section components in `components/` |
| Page title and description | `app/layout.tsx` |
| Rooms and figure | images and depth maps in `public/diorama/v2/`, then `components/diorama/layout.ts` |

New rooms are the hard part. Animated details, such as the vault door and the robot arm, are positioned for these exact
images, so you also need new values in `Ambient.tsx`, `ambientLayout.ts`, `PaperIntro.tsx`, `Cables.tsx` and `rooms.ts`,
plus new `map-*.png` hit maps. The scripts that generated the layout files are not in this repo.

If you make your own depth maps, check the model license first. Depth Anything V2 Small is Apache-2.0, while the Base,
Large and Giant versions are [CC BY-NC 4.0](https://github.com/DepthAnything/Depth-Anything-V2#license).

## Deploy

- **Docker:** `docker build -t portfolio .`, then `docker run -p 3000:3000 -e RESEND_API_KEY=your_key portfolio`.
- **Your own server:** [`deploy.sh`](./deploy.sh) builds the image, copies it over SSH and restarts the container.

  ```bash
  export RESEND_API_KEY=your_key SSH_HOST=your.server SSH_USER=your_user SSH_PORT=22
  ./deploy.sh
  ```

- **GitHub Actions:** [`deploy.yml`](./.github/workflows/deploy.yml) deploys on every push to `main`. In a fork, set
  the secrets `SSH_HOST`, `SSH_USER`, `SSH_PORT`, `SSH_PRIVATE_KEY` and `RESEND_API_KEY`, or delete the file.

## Built with

Next.js 15, React 19, TypeScript, Tailwind CSS, Framer Motion, Lenis and plain WebGL. `package.json` also lists Three.js,
React Three Fiber, Drei and GSAP, but the code does not import them.

## License

- **Code:** [MIT](./LICENSE). Use it, change it, sell what you build with it, but keep the license notice.
- **Artwork, Kacper's likeness, the KG initials, texts about him and blog articles:** all rights reserved.
- **Company logos:** property of their owners.
- **Fonts:** SIL Open Font License 1.1.

[ASSETS.md](./ASSETS.md) lists exactly what is what.
