// Four-colour restyle of the compiled Tailwind CSS: every palette literal becomes a token.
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

// The palette: white, #76ABAE teal, #303841 ink, #FF5722 orange; #EFE8DD only inside the 3D cube viewer frames.
// Every shade is one of them or a mix of two of them (in OKLab), never a fifth hue.
const CREAM = '#FFFFFF', FRAME = '#EFE8DD', TEAL = '#76ABAE', INK = '#303841', ORANGE = '#FF5722';
function toOklab(hex) { const [L, C, h] = toOklch(hex2rgb(hex)); return [L, C*Math.cos(h*Math.PI/180), C*Math.sin(h*Math.PI/180)]; }
const mixLab = (A, B, t) => A.map((v, i) => v*t + B[i]*(1-t));        // t = share of A
const labStr = ([L, a, b]) => { const C = Math.hypot(a, b), h = (Math.atan2(b, a)*180/Math.PI + 360) % 360; return `${(L*100).toFixed(2)}% ${C.toFixed(4)} ${h.toFixed(2)}`; };
const P = { cream: toOklab(CREAM), teal: toOklab(TEAL), ink: toOklab(INK), orange: toOklab(ORANGE) };
const BASE = { blue: P.teal, red: P.orange, green: mixLab(P.teal, P.ink, 0.55), yellow: mixLab(P.orange, P.cream, 0.55) };
const FAMILY = { blue:'blue', indigo:'blue', sky:'blue', cyan:'blue', violet:'blue',
  purple:'red', fuchsia:'red', pink:'red', rose:'red', red:'red', orange:'red',
  amber:'yellow', yellow:'yellow', emerald:'green', green:'green', teal:'green', lime:'green',
  gray:'neutral', slate:'neutral', zinc:'neutral', neutral:'neutral', stone:'neutral' };
const NEUTRAL = { 50:1, 100:0.9, 200:0.8, 300:0.68, 400:0.62, 500:0.33, 600:0.2, 700:0.17, 800:0.11, 900:0.06, 950:0 };   // share of cream over ink
const TINT = { 50:0.1, 100:0.18, 200:0.32, 300:0.55, 400:0.78, 500:0.9 };      // share of the colour over cream
const SHADE = { 600:1, 700:0.8, 800:0.6, 900:0.4, 950:0.25 };                   // share of the colour over ink

const lookup = new Map();   // "r,g,b" -> token name
const tokens = {};          // token name -> "L% C h"
for (const [fam, role] of Object.entries(FAMILY)) for (const [shade, hex] of Object.entries(tw[fam] || {})) {
  const name = `--c-${role}-${shade}`; lookup.set(hex2rgb(hex).slice(0,3).join(','), name);
  if (tokens[name]) continue;
  if (role === 'neutral') { tokens[name] = labStr(mixLab(P.cream, P.ink, NEUTRAL[shade])); continue; }
  const B = BASE[role]; tokens[name] = labStr(shade in TINT ? mixLab(B, P.cream, TINT[shade]) : mixLab(B, P.ink, SHADE[shade]));
}
// The cube's own sticker colours (the face legend beside the 3D cube) keep their exact values, so the legend still matches the cube.
for (const [k, hex] of Object.entries({ green:'#00B347', red:'#E8162B', white:'#F8F8F4', orange:'#FF6A00', yellow:'#FFD60A', blue:'#0A63F5' })) { const v = hex2rgb(hex); const [L, C, h] = toOklch(v); lookup.set(v.join(','), `--sticker-${k}`); tokens[`--sticker-${k}`] = `${(L*100).toFixed(2)}% ${C.toFixed(4)} ${h.toFixed(2)}`; }
lookup.set('255,255,255', '--c-white'); lookup.set('0,0,0', '--c-black');
tokens['--c-white'] = labStr(P.cream); tokens['--c-black'] = labStr(P.ink);
for (const k of Object.keys(P)) tokens[`--p-${k}`] = labStr(P[k]);
tokens['--p-frame'] = labStr(toOklab(FRAME));
// The 3D viewer frames: the box whose child (or grandchild) holds the cube's canvas.
const FRAME_SEL = String.raw`:is([class*="bg-gradient-to-"], .lg\:col-span-8):has(> div > .cursor-grab > canvas, > .cursor-grab > canvas)`;

let hits = 0, misses = new Set();
css = css.split('{opacity:.4}.group:hover').join('{opacity:.4;cursor:not-allowed;filter:grayscale(1)}.group:hover');
css = css.replace('.transition-all{transition-property:all;', '.transition-all{transition-property:color,background-color,border-color,opacity,transform,box-shadow;');
const sub = (rgb, a, orig) => { const t = lookup.get(rgb.join(',')); if (!t) { misses.add(orig); return orig; } hits++;
  return a == null || a === '' ? `oklch(var(${t}))` : `oklch(var(${t}) / ${a})`; };
css = css.replace(/rgb\((\d+) (\d+) (\d+)(?: \/ ([^)]+))?\)/g, (m, r, g, b, a) => sub([+r,+g,+b], a, m));
css = css.replace(/(?<!\\)#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})\b(?![\w-])/g, (m) => {
  if (m === '#0000') return m; const v = hex2rgb(m); return sub(v.slice(0,3), v[3] != null ? +v[3].toFixed(3) : null, m); });

// Light mode (cream): pale text shades that read on ink are darkened so they read on cream too.
const light = { '--c-neutral-400': tokens['--c-neutral-600'] };
for (const role of ['blue','red','yellow','green']) for (const sh of [300, 400]) light[`--c-${role}-${sh}`] = tokens[`--c-${role}-800`];
// Light text on a light fill (teal, orange, peach) turns to ink, so every filled button reads.
const inkOnFill = [];
for (const [fam, role] of Object.entries(FAMILY)) if (['blue','red','yellow'].includes(role)) for (const sh of [400,500,600,700]) inkOnFill.push(`.bg-${fam}-${sh}.text-white`);
const tokenBlock = ':root{' + Object.entries(tokens).map(([k, v]) => `${k}:${v}`).join(';') + '}\n#root > div:not(.dark), ' + FRAME_SEL + '{' + Object.entries(light).map(([k, v]) => `${k}:${v}`).join(';') + '}';
const fillRule = ':is(' + inkOnFill.join(',') + '){color:oklch(var(--on-fill))}';

// Dark mode: its own four colours, #222831 night, #393E46 slate, #948979 taupe, #DFD0B8 sand; every shade is one of them or a mix of two.
const D = { night: toOklab('#222831'), slate: toOklab('#393E46'), taupe: toOklab('#948979'), sand: toOklab('#DFD0B8') };
const dark = {};
const DN = { 950: D.night, 900: D.slate, 800: mixLab(D.taupe, D.slate, 0.15), 700: mixLab(D.taupe, D.slate, 0.3), 600: mixLab(D.taupe, D.slate, 0.55),
  500: D.taupe, 400: mixLab(D.sand, D.taupe, 0.3), 300: mixLab(D.sand, D.taupe, 0.5), 200: mixLab(D.sand, D.taupe, 0.75), 100: mixLab(D.sand, D.taupe, 0.9), 50: D.sand };
for (const [sh, v] of Object.entries(DN)) dark[`--c-neutral-${sh}`] = labStr(v);
// Roles: a turn and the active state in sand, a reverse turn and errors in taupe, a double turn and success in night, hints in a sand-taupe mix.
const DBASE = { blue: D.sand, red: D.taupe, green: D.night, yellow: mixLab(D.sand, D.taupe, 0.5) };
for (const [role, B] of Object.entries(DBASE)) {
  const ramp = { 50: mixLab(B, D.slate, 0.9), 100: mixLab(B, D.slate, 0.8), 200: mixLab(B, D.slate, 0.65), 300: role === 'green' ? D.sand : B, 400: role === 'green' ? D.sand : B,
    500: mixLab(B, D.sand, 0.85), 600: B, 700: mixLab(B, D.slate, 0.8), 800: mixLab(B, D.slate, 0.55), 900: mixLab(B, D.slate, 0.35), 950: mixLab(B, D.night, 0.2) };
  if (role === 'green') { ramp[500] = mixLab(D.night, D.slate, 0.6); ramp[700] = D.night; }
  for (const [sh, v] of Object.entries(ramp)) dark[`--c-${role}-${sh}`] = labStr(v);
}
Object.assign(dark, { '--c-white': labStr(D.sand), '--c-black': labStr(D.night), '--p-ink': labStr(D.night), '--on-fill': labStr(D.night), '--p-frame': labStr(D.sand) });
tokens['--on-fill'] = tokens['--p-ink'];
const darkBlock = '\n.dark{' + Object.entries(dark).map(([k, v]) => `${k}:${v}`).join(';') + '}';
fs.writeFileSync(outFile, fs.readFileSync(themeFile, 'utf8').replace('/*__PALETTE__*/', () => tokenBlock.replace(':root{', ':root{--on-fill:' + tokens['--p-ink'] + ';') + darkBlock).replace('/*__COMPILED__*/', () => css + '\n' + fillRule));
console.log('replaced', hits, 'left as found', [...misses].join(' '));
