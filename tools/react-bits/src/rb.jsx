// Gridline React Bits island loader. Mounts React Bits components into elements with data-rb="Name" data-props='{...}'.
// Components: React Bits by David Haz (https://reactbits.dev), MIT + Commons Clause. See LICENSE-react-bits.md.
import { createElement, Component } from 'react';
import { createRoot } from 'react-dom/client';
const BASE = new URL('./', import.meta.url);
const CSS = __RB_CSS__;
const roots = new WeakMap();
function loadCss(name) {
  if (document.querySelector(`link[data-rb-css="${name}"]`)) return;
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL(`c/${name}.css`, BASE).href; l.dataset.rbCss = name; document.head.appendChild(l);
}
class Boundary extends Component {
  constructor(p) { super(p); this.state = { err: null }; }
  static getDerivedStateFromError(err) { return { err }; }
  componentDidCatch(e) { console.error('[Gridline React Bits]', this.props.name, e); }
  render() { return this.state.err ? null : this.props.children; }
}
const parse = el => { try { return JSON.parse(el.getAttribute('data-props') || '{}'); } catch (e) { console.warn('[Gridline React Bits] bad data-props on', el, e); return {}; } };
const cache = {};
function loadComp(name) { return cache[name] || (cache[name] = import(new URL(`c/${name}.js`, BASE).href).then(m => m.default)); }
function draw(el, C, name, props) { const { children, ...rest } = props; roots.get(el).render(createElement(Boundary, { name }, createElement(C, rest, children))); }
async function mount(el) {
  if (roots.has(el)) return;
  const name = el.getAttribute('data-rb');
  if (!/^[A-Za-z0-9]+$/.test(name || '')) return;
  roots.set(el, null);
  if (CSS[name]) loadCss(name);
  let C;
  try { C = await loadComp(name); } catch (e) { console.error('[Gridline React Bits] could not load', name, e); roots.delete(el); return; }
  el.textContent = '';
  roots.set(el, createRoot(el));
  el.__rbC = C;
  draw(el, C, name, parse(el));
  el.setAttribute('data-rb-ready', '');
}
function update(el, props) { if (props) el.setAttribute('data-props', JSON.stringify(props)); const r = roots.get(el); if (r && el.__rbC) draw(el, el.__rbC, el.getAttribute('data-rb'), parse(el)); else mount(el); }
function scan(root = document) { root.querySelectorAll('[data-rb]').forEach(mount); }
window.GridlineRB = { scan, mount, update, version: __RB_VERSION__ };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => scan()); else scan();
