# Gridline

A lightweight, Webflow-style visual web design editor that runs entirely in the browser. It's one HTML file with no build step.

**Live:** https://zayne96.github.io/gridline/

## Build or import
- **Start fresh** from the starter page or a blank page, adding sections, containers, flex rows, grids, headings, text, buttons, links and images.
- **Import an existing site** with **Import**:
  - **From a URL**: any GitHub Pages page (or a `github.com/user/repo` link, which is read via raw.githubusercontent.com). Linked stylesheets on the same site are loaded too, and the site's other pages appear in the page menu.
  - **Paste code** or **Files**: an `.html` file plus its `.css`. Add the site URL so images and fonts show.
  - Shortcut: `https://zayne96.github.io/gridline/?import=https://zayne96.github.io/your-site/`

Imported pages keep everything. Single-class rules (`.hero { … }`) and matching breakpoints become editable in the style panel. Everything else (hover states, `:root` variables, animations, complex selectors, scripts) is kept as custom code. Exporting an untouched import renders pixel-identically to the original.

## Edit
- Click to select, double-click text to edit inline, drag layers to reorder
- Combo classes: pick which class (`.button` or `.is-small`) your changes go to
- Box-model padding/margin (drag to scrub), spacing sliders, size, flex/grid, typography, colour, border, effects
- Webflow breakpoints: Desktop, Tablet (≤991), Mobile landscape (≤767), Mobile portrait (≤479). Editable per page; values from wider screens show in amber
- **Code panel**: HTML, CSS and Head tabs with syntax highlighting. Edits apply to the canvas as you type, and canvas edits update the code.
- Undo/redo, autosave in the browser

## React Bits library
**React Bits library** (in the Add panel) opens a catalogue of 101 animated components from [React Bits](https://reactbits.dev): 33 text animations and 68 backgrounds, with search, live previews and every component's settings. Add one and its settings (text, colours, speed, effect…) appear in the right panel; it runs in Live preview.

Components are pre-built "islands": a `<div data-rb="Aurora" data-props='{…}'>` plus one module script. When you Publish, Gridline copies just the files your pages use into the repo's `rb/` folder, so the site never depends on Gridline. Copy page and Download point to Gridline's hosted copy instead.

A few backgrounds (AeroShards, ShapeWaves) need WebGPU, so they run in Chrome and Edge. Components are by David Haz under MIT + Commons Clause: free for your sites and client work, not for reselling as components. Build scripts are in `tools/react-bits/`.

## Live preview
**Live preview** shows the real page with its JavaScript running (GSAP, Lenis, everything), using your edited HTML and CSS. It refreshes as you edit, keeps your scroll position, follows the breakpoint widths, and clicking links to your other pages switches pages in Gridline.

## Publish to GitHub
**Publish** commits the page, its stylesheet and any other pages you edited to the repo in a single commit. GitHub Pages then updates the live site, usually within a minute. Repo, branch and file paths fill in automatically for sites imported from `*.github.io`.

You need a fine-grained token from https://github.com/settings/personal-access-tokens/new with access to only the repos you publish to and **Contents: Read and write**. It's stored only in your browser (optional) and sent only to api.github.com.

## Export
**Copy page** or **Download**. Pages that link a stylesheet download both the `.html` and the `.css` file, keeping your file structure.

## Notes
Scripts don't run on the editing canvas, so JavaScript-driven content shows in its pre-script state there. Use Live preview to see it running. It's all kept in the export.

## Shortcuts
`Ctrl/Cmd+Z` undo · `Ctrl/Cmd+Shift+Z` redo · `Ctrl/Cmd+D` duplicate · `Delete` remove · `Esc` select parent
