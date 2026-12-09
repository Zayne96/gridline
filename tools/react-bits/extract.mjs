// Reads React Bits sources and writes meta.json: per component category, files, props (type/default/description),
// sample props from the docs usage snippet, and demo container sizing.
import fs from 'node:fs';
import path from 'node:path';
import { parse } from '@babel/parser';
import _traverse from '@babel/traverse';
import _generate from '@babel/generator';
const traverse = _traverse.default || _traverse;
const generate = _generate.default || _generate;

const SRC = path.join(process.env.RB_SRC || '../../../react-bits', 'src');
const CATS = (process.argv[2] || 'TextAnimations,Backgrounds').split(',');
const P = code => parse(code, { sourceType: 'module', plugins: ['jsx'], errorRecovery: true });

// Evaluate a literal-only AST node (strings, numbers, booleans, arrays/objects of those). Returns undefined if not literal.
function lit(node) {
  if (!node) return undefined;
  switch (node.type) {
    case 'StringLiteral': case 'NumericLiteral': case 'BooleanLiteral': return node.value;
    case 'NullLiteral': return null;
    case 'TemplateLiteral': return node.expressions.length ? undefined : node.quasis.map(q => q.value.cooked).join('');
    case 'UnaryExpression': { const v = lit(node.argument); if (typeof v !== 'number') return undefined; return node.operator === '-' ? -v : node.operator === '+' ? v : undefined; }
    case 'ArrayExpression': { const out = []; for (const e of node.elements) { const v = lit(e); if (v === undefined) return undefined; out.push(v); } return out; }
    case 'ObjectExpression': { const o = {}; for (const p of node.properties) { if (p.type !== 'ObjectProperty' || p.computed) return undefined; const k = p.key.name ?? p.key.value; const v = lit(p.value); if (v === undefined) return undefined; o[k] = v; } return o; }
    case 'BinaryExpression': { const a = lit(node.left), b = lit(node.right); if (typeof a === 'number' && typeof b === 'number') { return ({ '*': a * b, '/': a / b, '+': a + b, '-': a - b })[node.operator]; } return undefined; }
    default: return undefined;
  }
}
// Evaluate a default string from propData like '"p"', '0.5', '[1,2]', 'undefined'
function evalDefault(s) {
  if (typeof s !== 'string') return undefined;
  const t = s.trim();
  if (!t || t === 'undefined' || t === '—' || t === '-') return undefined;
  try { const ast = parse(`(${t})`, { plugins: ['jsx'] }); const v = lit(ast.program.body[0].expression); return v; } catch { return undefined; }
}
function propKind(type, def) {
  const t = String(type || '').trim();
  const opts = [...t.matchAll(/'([^']*)'|"([^"]*)"/g)].map(m => m[1] ?? m[2]);
  if (opts.length >= 2 && /^(\s*('[^']*'|"[^"]*")\s*\|?\s*)+$/.test(t)) return { kind: 'enum', options: opts };
  if (/function|=>|ReactNode|ref|Element|callback/i.test(t)) return { kind: 'skip' };
  if (/^boolean$/i.test(t)) return { kind: 'boolean' };
  if (/^number$/i.test(t)) return { kind: 'number' };
  if (/\[\]|array|object|\{|Record|tuple/i.test(t)) return { kind: 'json' };
  if (/^string$/i.test(t) || /string/.test(t)) {
    if (typeof def === 'string' && /^(#[0-9a-f]{3,8}|rgba?\(|hsla?\()/i.test(def)) return { kind: 'color' };
    return { kind: 'string' };
  }
  if (typeof def === 'number') return { kind: 'number' };
  if (typeof def === 'boolean') return { kind: 'boolean' };
  if (Array.isArray(def) || (def && typeof def === 'object')) return { kind: 'json' };
  return { kind: 'string' };
}
const kebab = s => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/([A-Z])([A-Z][a-z])/g, '$1-$2').toLowerCase();

const out = [];
for (const cat of CATS) {
  for (const name of fs.readdirSync(path.join(SRC, 'content', cat)).sort()) {
    const dir = path.join(SRC, 'content', cat, name);
    const jsx = path.join(dir, `${name}.jsx`);
    if (!fs.existsSync(jsx)) { console.warn('skip', name); continue; }
    const css = fs.existsSync(path.join(dir, `${name}.css`));
    const rec = { name, category: cat, css, props: [], sample: {}, children: null, box: {}, deps: [] };
    // deps
    const src = fs.readFileSync(jsx, 'utf8');
    rec.deps = [...new Set([...src.matchAll(/from\s+['"]([^'".][^'"]*)['"]/g)].map(m => m[1].split('/')[0].startsWith('@') ? m[1].split('/').slice(0, 2).join('/') : m[1].split('/')[0]))].filter(d => d !== 'react');
    // usage sample
    const codeFile = fs.readdirSync(path.join(SRC, 'constants/code', cat)).find(f => f.toLowerCase() === `${name.toLowerCase()}code.js`);
    if (codeFile) {
      const ast = P(fs.readFileSync(path.join(SRC, 'constants/code', cat, codeFile), 'utf8'));
      let usage = null;
      traverse(ast, { ObjectProperty(p) { if ((p.node.key.name || p.node.key.value) === 'usage') { const v = p.node.value; usage = v.type === 'TemplateLiteral' ? v.quasis.map(q => q.value.cooked).join('') : v.value; } } });
      if (usage) {
        rec.usage = usage;
        try {
          const u = P(usage);
          let done = false;
          traverse(u, { JSXElement(p) {
            if (done) return; const op = p.node.openingElement; const nm = op.name.name;
            if (nm !== name) return; done = true;
            for (const a of op.attributes) {
              if (a.type !== 'JSXAttribute') continue; const k = a.name.name; let v;
              if (!a.value) v = true; else if (a.value.type === 'StringLiteral') v = a.value.value; else if (a.value.type === 'JSXExpressionContainer') v = lit(a.value.expression);
              if (v !== undefined && k !== 'className' && k !== 'style') rec.sample[k] = v;
              if (k === 'style' || k === 'className') rec[k === 'style' ? 'sampleStyle' : 'sampleClass'] = a.value?.type === 'StringLiteral' ? a.value.value : (lit(a.value?.expression) ?? null);
            }
            const kids = p.node.children.filter(c => !(c.type === 'JSXText' && !c.value.trim()));
            if (kids.length === 1 && kids[0].type === 'JSXText') rec.children = kids[0].value.replace(/\s+/g, ' ').trim();
            else if (kids.length === 1 && kids[0].type === 'JSXExpressionContainer') { const v = lit(kids[0].expression); if (typeof v === 'string') rec.children = v; }
            else if (kids.length) rec.childrenComplex = true;
          } });
        } catch (e) { rec.usageError = String(e.message); }
      }
    }
    // propData + demo sizing
    const demoFile = path.join(SRC, 'demo', cat, `${name}Demo.jsx`);
    if (fs.existsSync(demoFile)) {
      const ast = P(fs.readFileSync(demoFile, 'utf8'));
      traverse(ast, {
        VariableDeclarator(p) {
          if (p.node.id.name !== 'propData' || p.node.init?.type !== 'ArrayExpression') return;
          for (const el of p.node.init.elements) {
            if (el?.type !== 'ObjectExpression') continue; const o = {};
            for (const pr of el.properties) { if (pr.type !== 'ObjectProperty') continue; const k = pr.key.name ?? pr.key.value; o[k] = lit(pr.value) ?? (pr.value.type === 'TemplateLiteral' ? generate(pr.value).code : undefined); }
            if (!o.name) continue;
            const def = evalDefault(o.default);
            const k = propKind(o.type, def);
            rec.props.push({ name: o.name, type: o.type, default: def, defaultText: o.default, description: o.description, ...k });
          }
        },
        JSXOpeningElement(p) {
          if (rec.box.found) return;
          const cls = p.node.attributes.find(a => a.name?.name === 'className');
          if (!cls || !/demo-container/.test(cls.value?.value || '')) return;
          rec.box.found = true;
          for (const a of p.node.attributes) {
            const k = a.name?.name; if (!k) continue; let v = a.value?.type === 'StringLiteral' ? a.value.value : lit(a.value?.expression);
            if (['h', 'minH', 'height', 'fontSize', 'fontWeight', 'bg', 'p', 'overflow'].includes(k) && v !== undefined) rec.box[k] = v;
          }
        }
      });
    }
    delete rec.box.found;
    rec.slug = `${kebab(cat)}/${kebab(name)}`;
    out.push(rec);
  }
}
fs.writeFileSync('./meta.json', JSON.stringify(out, null, 1));
const k = {}; out.forEach(r => r.props.forEach(p => k[p.kind] = (k[p.kind] || 0) + 1));
console.log('components', out.length, 'prop kinds', k);
console.log('no sample', out.filter(r => !Object.keys(r.sample).length && !r.children).map(r => r.name).join(', '));
console.log('complex children', out.filter(r => r.childrenComplex).map(r => r.name).join(', '));
console.log('usage errors', out.filter(r => r.usageError).map(r => r.name + ': ' + r.usageError).join('\n'));
console.log('deps', [...new Set(out.flatMap(r => r.deps))].join(', '));
