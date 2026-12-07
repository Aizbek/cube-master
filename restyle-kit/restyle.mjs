// Werkstatt restyle of the compiled Tailwind CSS: every palette literal becomes a token.
import fs from 'node:fs'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); const tw = require('tailwindcss/colors');
const [,, inFile, outFile, themeFile] = process.argv;
let css = fs.readFileSync(inFile, 'utf8');

// sRGB <-> OKLCH
const lin = c => (c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
function toOklch([r, g, b]) { r = lin(r); g = lin(g); b = lin(b);
  const l = Math.cbrt(0.4122214708*r+0.5363325363*g+0.0514459929*b), m = Math.cbrt(0.2119034982*r+0.6806995451*g+0.1073969566*b), s = Math.cbrt(0.0883024619*r+0.2817188376*g+0.6299787005*b);
  const L = 0.2104542553*l+0.7936177850*m-0.0040720468*s, A = 1.9779984951*l-2.4285922050*m+0.4505937099*s, B = 0.0259040371*l+0.7827717662*m-0.8086757660*s;
  return [L, Math.hypot(A, B), (Math.atan2(B, A) * 180 / Math.PI + 360) % 360]; }
function inGamut(L, C, h) { const a = C*Math.cos(h*Math.PI/180), b = C*Math.sin(h*Math.PI/180);
  const l = (L+0.3963377774*a+0.2158037573*b)**3, m = (L-0.1055613458*a-0.0638541728*b)**3, s = (L-0.0894841775*a-1.2914855480*b)**3;
  const rgb = [4.0767416621*l-3.3077115913*m+0.2309699292*s, -1.2684380046*l+2.6097574011*m-0.3413193965*s, -0.0041960863*l-0.7034186147*m+1.7076147010*s];
  return rgb.every(v => v >= -0.0005 && v <= 1.0005); }
const maxC = (L, h) => { let lo = 0, hi = 0.4; for (let i = 0; i < 24; i++) { const mid = (lo+hi)/2; inGamut(L, mid, h) ? lo = mid : hi = mid; } return lo; };
const hex2rgb = h => { h = h.replace('#',''); if (h.length <= 4) h = [...h].map(c => c+c).join(''); return [0,2,4].map(i => parseInt(h.slice(i,i+2),16)).concat(h.length === 8 ? [parseInt(h.slice(6,8),16)/255] : []); };

// The theme: Werkstatt primaries plus the cube's own green; a warm putty-to-charcoal neutral ramp.
const HUE = { blue: [264, 0.2], red: [33, 0.205], yellow: [92, 0.165], green: [150, 0.15] };
const FAMILY = { blue:'blue', indigo:'blue', sky:'blue', cyan:'blue', violet:'blue',
  purple:'red', fuchsia:'red', pink:'red', rose:'red', red:'red', orange:'red',
  amber:'yellow', yellow:'yellow', emerald:'green', green:'green', teal:'green', lime:'green',
  gray:'neutral', slate:'neutral', zinc:'neutral', neutral:'neutral', stone:'neutral' };
const NEUTRAL = { 50:84, 100:80, 200:76, 300:70, 400:66, 500:47, 600:40, 700:31, 800:25, 900:20, 950:15.5 };

const lookup = new Map();   // "r,g,b" -> token name
const tokens = {};          // token name -> "L% C h"
const fmt = (L, C, h) => `${(L*100).toFixed(1)}% ${C.toFixed(3)} ${h}`;
for (const [fam, role] of Object.entries(FAMILY)) for (const [shade, hex] of Object.entries(tw[fam] || {})) {
  const name = `--c-${role}-${shade}`; lookup.set(hex2rgb(hex).slice(0,3).join(','), name);
  if (tokens[name]) continue;
  if (role === 'neutral') { const L = NEUTRAL[shade]/100; tokens[name] = fmt(L, L > 0.6 ? 0.022 : 0.0055, L > 0.6 ? 80 : 70); continue; }
  let [L] = toOklch(hex2rgb(hex)); const [h, Ct] = HUE[role];
  if (+shade >= (role === 'yellow' ? 600 : 500)) L *= 0.88;
  if (+shade <= 100) { tokens[name] = fmt(+shade === 50 ? 0.885 : 0.855, +shade === 50 ? 0.03 : 0.05, h); continue; }
  const cap = +shade >= 950 ? 0.035 : +shade >= 900 ? 0.06 : Ct; tokens[name] = fmt(L, Math.min(Ct, cap, maxC(L, h) * 0.92), h);
}
// The cube's own sticker colours (arbitrary classes in the build) keep their exact values, as tokens.
for (const [k, hex] of Object.entries({ green:'#00B347', red:'#E8162B', white:'#F8F8F4', orange:'#FF6A00', yellow:'#FFD60A', blue:'#0A63F5' })) { const v = hex2rgb(hex); const [L, C, h] = toOklch(v); lookup.set(v.join(','), `--sticker-${k}`); tokens[`--sticker-${k}`] = `${(L*100).toFixed(2)}% ${C.toFixed(4)} ${h.toFixed(2)}`; }
lookup.set('255,255,255', '--c-white'); lookup.set('0,0,0', '--c-black');
tokens['--c-white'] = '91.5% 0.016 84'; tokens['--c-black'] = '13% 0.006 60';

let hits = 0, misses = new Set();
css = css.split('{opacity:.4}.group:hover').join('{opacity:.4;cursor:not-allowed;filter:grayscale(1)}.group:hover');
css = css.replace('.transition-all{transition-property:all;', '.transition-all{transition-property:color,background-color,border-color,opacity,transform,box-shadow;');
const sub = (rgb, a, orig) => { const t = lookup.get(rgb.join(',')); if (!t) { misses.add(orig); return orig; } hits++;
  return a == null || a === '' ? `oklch(var(${t}))` : `oklch(var(${t}) / ${a})`; };
css = css.replace(/rgb\((\d+) (\d+) (\d+)(?: \/ ([^)]+))?\)/g, (m, r, g, b, a) => sub([+r,+g,+b], a, m));
css = css.replace(/#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})\b(?![\w-])/g, (m) => {
  if (m === '#0000') return m; const v = hex2rgb(m); return sub(v.slice(0,3), v[3] != null ? +v[3].toFixed(3) : null, m); });

// Light mode (putty): pale text shades that read on charcoal are darkened so they read on putty too.
const light = { '--c-neutral-400': '45.0% 0.009 70' };
for (const role of ['blue','red','yellow','green']) for (const sh of [300, 400]) light[`--c-${role}-${sh}`] = tokens[`--c-${role}-700`];
const tokenBlock = ':root{' + Object.entries(tokens).map(([k, v]) => `${k}:${v}`).join(';') + '}\n#root > div:not(.dark){' + Object.entries(light).map(([k, v]) => `${k}:${v}`).join(';') + '}';
fs.writeFileSync(outFile, fs.readFileSync(themeFile, 'utf8').replace('/*__PALETTE__*/', () => tokenBlock).replace('/*__COMPILED__*/', () => css));
console.log('replaced', hits, 'left as found', [...misses].join(' '));
