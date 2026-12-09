# React Bits build

Builds `../../rb/`, the island bundles Gridline uses for its React Bits library.

1. Clone https://github.com/DavidHDev/react-bits next to this repo (or set `RB_SRC=/path/to/react-bits`).
2. `npm install`
3. `node extract.mjs TextAnimations,Backgrounds` reads each component's prop table, usage sample and demo sizing into `meta.json`.
4. `node build.mjs` bundles every component with esbuild into `rb/c/<Name>.js` (+ `.css`), with shared chunks in `rb/chunks/`, the loader `rb/rb.js` and `rb/manifest.json`.

Thumbnails in `rb/thumbs/` are captured from `rb/preview.html?c=<Name>` with a headless browser.

Components: React Bits by David Haz, MIT + Commons Clause (see `rb/LICENSE-react-bits.md`).
