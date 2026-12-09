import fs from 'node:fs';
import path from 'node:path';
import * as esbuild from 'esbuild';
const meta = JSON.parse(fs.readFileSync('./meta.json', 'utf8'));
const SRC = path.join(process.env.RB_SRC || '../../../react-bits', 'src/content');
const OUT = path.resolve('../../rb');
const VERSION = process.env.RB_VERSION || '1';
fs.rmSync(path.join(OUT, 'c'), { recursive: true, force: true });
fs.rmSync(path.join(OUT, 'chunks'), { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync('./entries', { recursive: true });
const entryPoints = { rb: './src/rb.jsx' };
for (const m of meta) {
  const f = `./entries/${m.name}.js`;
  fs.writeFileSync(f, `export { default } from ${JSON.stringify(path.join(SRC, m.category, m.name, m.name + '.jsx'))};\n`);
  entryPoints[`c/${m.name}`] = f;
}
const res = await esbuild.build({
  entryPoints, bundle: true, splitting: true, format: 'esm', outdir: OUT, minify: true, metafile: true,
  jsx: 'automatic', loader: { '.js': 'jsx', '.jsx': 'jsx', '.png': 'file', '.jpg': 'file', '.webp': 'file', '.svg': 'file', '.woff2': 'file', '.glb': 'file' },
  assetNames: 'assets/[name]-[hash]', chunkNames: 'chunks/[name]-[hash]', target: 'es2020', legalComments: 'none',
  nodePaths: ['./node_modules'],
  define: { 'process.env.NODE_ENV': '"production"', __RB_CSS__: JSON.stringify(Object.fromEntries(meta.filter(m => m.css).map(m => [m.name, 1]))), __RB_VERSION__: JSON.stringify(VERSION) },
  logLevel: 'warning'
});
const outs = res.metafile.outputs;
const rel = p => path.relative(OUT, path.resolve(p));
const closure = (file, seen = new Set()) => { if (seen.has(file)) return seen; seen.add(file); const o = outs[path.relative(process.cwd(), path.join(OUT, file))] || outs[Object.keys(outs).find(k => rel(k) === file)]; for (const i of (o?.imports || [])) if (i.kind === 'import-statement') closure(rel(i.path), seen); return seen; };
const core = [...closure('rb.js')];
const sizeOf = f => fs.statSync(path.join(OUT, f)).size;
const FILL = new Set(['ASCIIText', 'ParticleText', 'WarpText', 'TextCursor', 'FallingText']);
const SAMPLE_IMG = '__RB__/samples/landscape.jpg';
const fixSample = m => { const s = { ...m.sample };
  for (const [k, v] of Object.entries(s)) if (typeof v === 'string' && /^\/(?!\/)[^\s]*\.(png|jpe?g|webp|gif|avif|svg)$/i.test(v)) s[k] = SAMPLE_IMG;
  if (s.mediaType === 'video' && typeof s.src === 'string' && s.src.startsWith('/')) { s.mediaType = 'image'; s.src = SAMPLE_IMG; delete s.poster; }
  return s; };
const WEBGPU = new Set(meta.filter(m => m.deps.includes('vgpu')).map(m => m.name));
const components = meta.map(m => {
  const files = [...closure(`c/${m.name}.js`)].filter(f => !core.includes(f));
  const cssF = `c/${m.name}.css`;
  const assets = Object.keys(outs).map(rel).filter(f => f.startsWith('assets/'));
  if (fs.existsSync(path.join(OUT, cssF))) files.push(cssF);
  const props = m.props.filter(p => p.kind !== 'skip' && !['className', 'style', 'ref', 'children'].includes(p.name)).map(p => ({ name: p.name, kind: p.kind, type: p.type, default: p.default, options: p.options, description: p.description }));
  const fill = FILL.has(m.name);
  return { name: m.name, category: m.category, slug: m.slug, files, size: files.reduce((a, f) => a + sizeOf(f), 0), deps: m.deps, webgpu: WEBGPU.has(m.name) || undefined, fill: fill || undefined, minH: fill ? (m.box.h || m.box.minH || 300) : undefined, height: m.category === 'Backgrounds' ? (m.box.h || 500) : undefined, props, sample: fixSample(m), children: m.children, box: m.box };
});
const assets = Object.keys(outs).map(rel).filter(f => f.startsWith('assets/'));
fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify({ version: VERSION, source: 'https://reactbits.dev', license: 'MIT + Commons Clause, see LICENSE-react-bits.md', core, assets, components }));
fs.copyFileSync(path.join(process.env.RB_SRC || '../../../react-bits', 'LICENSE.md'), path.join(OUT, 'LICENSE-react-bits.md'));
console.log('components', components.length, 'core', core, 'core size', core.reduce((a, f) => a + sizeOf(f), 0));
const big = [...components].sort((a, b) => b.size - a.size).slice(0, 6).map(c => `${c.name} ${(c.size / 1024).toFixed(0)}KB`);
console.log('largest', big.join(', '), '| assets', assets.length);
console.log('total KB', (fs.readdirSync(OUT, { recursive: true }).filter(f => fs.statSync(path.join(OUT, f)).isFile()).reduce((a, f) => a + sizeOf(f), 0) / 1024).toFixed(0));
