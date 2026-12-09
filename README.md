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

## Export
**Copy page** or **Download**. Pages that link a stylesheet download both the `.html` and the `.css` file, keeping your file structure.

## Notes
Scripts don't run on the canvas, so JavaScript-driven content (GSAP animations, canvas drawings) shows in its pre-script state. It's all kept in the export.

## Shortcuts
`Ctrl/Cmd+Z` undo · `Ctrl/Cmd+Shift+Z` redo · `Ctrl/Cmd+D` duplicate · `Delete` remove · `Esc` select parent
