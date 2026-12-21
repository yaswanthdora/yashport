# Muddada Yaswanth Dora — Portfolio

A personal portfolio built with React, Vite, and the React Bits components
ShapeWaves, ParticleText, OrbitImages and ModelViewer.

## Run locally

```bash
npm install
npm run dev
```

Vite prints a local URL (usually `http://localhost:5173`).

To check the production build locally:

```bash
npm run build
npm run preview
```

## Edit your content

Everything editable is in [`src/data.js`](src/data.js):

- `CONFIG` — name, email, GitHub, LinkedIn and the 3D model URL.
- `STACK` — the four hero layers, their roles, descriptions and tools.
- `ABOUT` — the two About paragraphs and the four interests.
- `SKILLS` — skill groups and chips.
- `PROJECTS` — project rows, tech chips, and optional demo/source URLs.
- `ORBIT_IMAGES` — the images that orbit behind the Projects list.

Placeholders to replace before sharing the site:

1. `CONFIG.email`, `CONFIG.github` and `CONFIG.linkedin`.
2. The three `PROJECTS` rows. A `demoUrl` or `sourceUrl` link only appears when
   that field is non-empty.
3. The placeholder project images in `public/projects/` (or point
   `ORBIT_IMAGES` at your own screenshots).
4. The 3D model. The site currently loads the ToyCar sample from a remote URL.
   Put your own file at `public/model.glb` and change `CONFIG.modelUrl` to
   `'/model.glb'`.

## Deploy to Netlify

This repository already includes [`netlify.toml`](netlify.toml).

**Option A — connect a Git repository (recommended)**

1. Push the project to GitHub, GitLab or Bitbucket.
2. In Netlify choose **Add new site → Import an existing project** and pick the
   repository.
3. Use these build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`
4. Deploy. Netlify installs dependencies and serves the generated `dist`
   folder. `netlify.toml` sets the same values and Node 22, so the form should
   be filled in automatically.

**Option B — manual deploy**

```bash
npm install
npm run build
```

Then drag the generated `dist` folder onto the Netlify Deploys page (or run
`npx netlify deploy --prod --dir=dist` if you use the Netlify CLI).

The current placeholder model and its lighting environment load from GitHub,
and fonts load from Google Fonts, so the live site needs network access for
those assets. Self-host them before deploying if you need fully offline assets.

## Project structure

```text
public/
  favicon.svg
  projects/project-*.svg      placeholder orbit artwork
src/
  App.jsx
  data.js                     all editable content
  theme.js                    prefers-color-scheme hook + hex palettes
  index.css                   theme CSS variables, reset, shared styles
  components/
    Header.jsx / .css
    Hero.jsx / .css
    StackLayers.jsx / .css
    About.jsx / .css
    Skills.jsx / .css
    Projects.jsx / .css
    Connect.jsx / .css
    Footer.jsx / .css
    ShapeWaves.jsx / .css     React Bits (official JS + CSS source)
    ParticleText.jsx / .css   React Bits (official JS + CSS source)
    OrbitImages.jsx / .css    React Bits (official JS + CSS source)
    ModelViewer.jsx           React Bits (official JS source; no CSS in registry)
```

## React Bits components

The four React Bits files were copied from the official JS + CSS registry
entries at <https://reactbits.dev>:

- `https://reactbits.dev/r/ShapeWaves-JS-CSS`
- `https://reactbits.dev/r/ParticleText-JS-CSS`
- `https://reactbits.dev/r/OrbitImages-JS-CSS`
- `https://reactbits.dev/r/ModelViewer-JS-CSS`

Their source was left unchanged. The site passes theme hex values from
`src/theme.js`, uses `ShapeWaves`' `onError` to fall back to the plain theme
background when WebGPU is unavailable, and reads the `zoom={false}` API of the
current `ModelViewer` to disable manual zoom (it has no screenshot button).
The loading overlay and an error boundary for the model live in
`About.jsx` / `About.css`.

The React Bits components are MIT + Commons Clause licensed by their authors;
see the React Bits repository for the full license.

## Motion and accessibility notes

- The page respects `prefers-reduced-motion` in CSS and in the React Bits
  components.
- ShapeWaves, ParticleText, OrbitImages and ModelViewer pause or stop rendering
  when they are off-screen or the tab is hidden.
- The stack uses real `<button>` elements with `aria-pressed`, and the hero
  keeps a real `<h1>` for screen readers.
