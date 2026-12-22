// Designed covers: one HTML page per article, drawn from its cover card (src/content/covers/<slug>.json).
// Site palette turned up: night sky, gold, electric violet, magenta. Two formats:
//   wide 1280x720  - site cover, Open Graph, LinkedIn article cover
//   tall 1080x1350 - LinkedIn post (4:5)
// Rendered to JPEG by scripts/make-covers.mjs. Articles without a card keep the "Notturno" cover (cover.mjs).

export const FORMATS = { wide: { w: 1280, h: 720 }, tall: { w: 1080, h: 1350 } };

const C = { night: '#0B1028', deep: '#1B2152', plum: '#2E2763', gold: '#F5C66B', pale: '#FBE3A8', violet: '#A98BFF', magenta: '#FF4FD8', ink: '#F4EFE3', soft: '#C9C3EE', paper: '#FFF8EC', berry: '#B0158F' };
const ACCENT = { gold: C.gold, violet: C.violet, magenta: C.magenta };
const D_OUT = 'M20 25a7 7 0 0 1 7-7h15a30 30 0 0 1 0 60H27a7 7 0 0 1-7-7z';
const D_IN = 'M36 36a4 4 0 0 1 4-4h4a16 16 0 0 1 0 32h-4a4 4 0 0 1-4-4z';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** [words] become highlighted spans. */
const hl = (s, color) => esc(s).replace(/\[([^\]]+)\]/g, `<span style="color:${color}">$1</span>`);

function seeded(s) {
  let h = 2166136261;
  for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => ((h = (Math.imul(h, 1664525) + 1013904223) >>> 0) / 4294967296);
}
function stars(seed, w, h, n) {
  const rnd = seeded(seed);
  let o = '';
  for (let i = 0; i < n; i++) o += `<circle cx="${(rnd() * w).toFixed(0)}" cy="${(rnd() * h).toFixed(0)}" r="${(rnd() * 1.7 + 0.4).toFixed(1)}" fill="#fff" opacity="${(rnd() * 0.55 + 0.2).toFixed(2)}"/>`;
  return `<svg class="abs" style="inset:0" width="${w}" height="${h}">${o}</svg>`;
}
/** Night sky with a magenta and a violet glow; the corners move with the seed so covers differ. */
function sky(seed) {
  const rnd = seeded(seed + ':sky');
  const a = `${(60 + rnd() * 40).toFixed(0)}% ${(rnd() * 20).toFixed(0)}%`;
  const b = `${(rnd() * 25).toFixed(0)}% ${(60 + rnd() * 40).toFixed(0)}%`;
  return `radial-gradient(70% 60% at ${a},rgba(255,79,216,.5),rgba(255,79,216,0) 70%),radial-gradient(80% 70% at ${b},rgba(122,60,255,.6),rgba(122,60,255,0) 70%),linear-gradient(160deg,${C.night} 0%,${C.deep} 60%,${C.plum} 100%)`;
}
const fit = (text, steps) => {
  const n = text.replace(/[[\]]/g, '').length;
  for (const [max, size] of steps) if (n <= max) return size;
  return steps[steps.length - 1][1];
};

function frame({ slug, fmt, footer, body, bg }) {
  const { w, h } = FORMATS[fmt];
  const tall = fmt === 'tall';
  const s = tall ? 56 : 44;
  const sig = `<div class="abs sig" style="left:${tall ? 80 : 70}px;bottom:${tall ? 56 : 46}px;font-size:${tall ? 28 : 22}px">
    <svg width="${s}" height="${s}" viewBox="18 16 64 64"><path d="${D_OUT}" fill="${C.ink}"/><path d="${D_IN}" fill="${C.gold}"/></svg><span>${esc(footer)}</span></div>`;
  return `<body style="width:${w}px;height:${h}px;background:${bg ?? sky(slug)}">${stars(slug, w, h, tall ? 150 : 110)}${body}${sig}</body>`;
}

const kicker = (c, fmt, color = C.gold) => `<div class="abs mono" style="left:${fmt === 'tall' ? 80 : 70}px;top:${fmt === 'tall' ? 90 : 66}px;font-size:${fmt === 'tall' ? 26 : 20}px;color:${color}">${esc(c.kicker)}</div>`;
function headline(c, fmt, acc, { width, top } = {}) {
  const tall = fmt === 'tall';
  const size = tall ? fit(c.headline, [[28, 96], [48, 84], [70, 72]]) : fit(c.headline, [[28, 68], [48, 60], [70, 52]]);
  return `<div class="abs serif" style="left:${tall ? 80 : 70}px;top:${top ?? (tall ? 140 : 104)}px;width:${width ?? (tall ? 920 : 560)}px;font-size:${size}px;line-height:1.06">${hl(c.headline, acc)}</div>`;
}
const sub = (c, fmt, acc, pos) => (c.sub ? `<div class="abs" style="${pos};font-size:${fmt === 'tall' ? 32 : 25}px;line-height:1.35;color:${C.soft}">${hl(c.sub, acc)}</div>` : '');
const subWide = (c, acc) => sub(c, 'wide', acc, 'left:70px;top:430px;width:540px');
const subTall = (c, acc) => sub(c, 'tall', acc, 'left:80px;top:1120px;width:920px');

// ---- layouts ----

function map(c, fmt, acc) {
  const tall = fmt === 'tall';
  const { w, h } = FORMATS[fmt];
  const box = tall ? { x: 130, y: 540, w: 820, h: 480 } : { x: 680, y: 170, w: 520, h: 400 };
  const fs = tall ? 26 : 19;
  const P = Object.fromEntries(c.map.nodes.map((n) => [n.id, { ...n, px: box.x + n.x * box.w, py: box.y + n.y * box.h, r: n.hot ? (tall ? 15 : 13) : tall ? 10 : 8 }]));
  const edges = c.map.edges.map(([a, b, d]) => `<line x1="${P[a].px}" y1="${P[a].py}" x2="${P[b].px}" y2="${P[b].py}" stroke="${C.gold}" stroke-width="3" opacity=".8"${d ? ' stroke-dasharray="10 10"' : ''}/>`).join('');
  const nodes = Object.values(P).map((p) => {
    const col = p.hot ? acc : C.pale;
    const dy = p.below ? p.r * 2.6 + fs + 4 : -(p.r * 2.6 + 8);
    return `<circle cx="${p.px}" cy="${p.py}" r="${p.r * 2.6}" fill="${p.hot ? acc : C.gold}" opacity=".25"/><circle cx="${p.px}" cy="${p.py}" r="${p.r}" fill="${col}"/>`
      + `<text x="${p.px}" y="${p.py + dy}" text-anchor="middle" font-family="IBM Plex Mono" font-size="${fs}" letter-spacing="2" fill="${p.hot ? acc : C.ink}">${esc(p.label)}</text>`;
  }).join('');
  return kicker(c, fmt) + headline(c, fmt, acc) + `<svg class="abs" style="inset:0" width="${w}" height="${h}">${edges}${nodes}</svg>` + (tall ? subTall(c, acc) : subWide(c, acc));
}

function receipt(c, fmt, acc) {
  const tall = fmt === 'tall';
  const r = c.receipt;
  const fs = tall ? 30 : 22;
  const box = tall ? 'left:150px;top:470px;width:780px;transform:rotate(3deg);padding:60px 60px 70px' : 'left:730px;top:-20px;width:470px;height:700px;transform:rotate(4deg);padding:70px 40px 0';
  const rows = r.lines.map(([a, b]) => `<div style="display:flex;justify-content:space-between;gap:20px;margin:${tall ? 22 : 17}px 0"><span>${esc(a)}</span><span style="color:${C.berry};text-align:right">${esc(b)}</span></div>`).join('');
  const paper = `<div class="abs" style="${box};background:${C.paper};box-shadow:0 30px 80px rgba(255,79,216,.35);font-family:'IBM Plex Mono',monospace;font-size:${fs}px;color:${C.night}">
    <div style="text-align:center;letter-spacing:4px">${esc(r.title)}</div><div style="border-top:3px dashed ${C.night};margin:22px 0"></div>${rows}
    <div style="border-top:3px dashed ${C.night};margin:22px 0"></div><div style="display:flex;justify-content:space-between;font-weight:600;font-size:${fs + 2}px"><span>${esc(r.total[0])}</span><span>${esc(r.total[1])}</span></div></div>`;
  return kicker(c, fmt) + headline(c, fmt, acc, tall ? {} : { width: 600 }) + (tall ? '' : subWide(c, acc)) + paper;
}

function number(c, fmt, acc) {
  const tall = fmt === 'tall';
  const n = c.number;
  const vs = tall ? fit(n.value, [[3, 400], [5, 300], [9, 210]]) : fit(n.value, [[3, 300], [5, 230], [9, 180]]);
  const glow = `<div class="abs" style="right:-160px;top:-180px;width:760px;height:760px;border-radius:50%;background:radial-gradient(circle,${acc} 0%,rgba(0,0,0,0) 65%);opacity:.45"></div>`;
  const big = `<div class="abs serif" style="left:${tall ? 66 : 58}px;top:${tall ? 130 : 96}px;font-size:${vs}px;line-height:1;color:${C.gold};text-shadow:0 0 60px rgba(245,198,107,.35);white-space:nowrap">${esc(n.value)}${n.unit ? `<span style="font-size:${Math.round(vs * 0.5)}px"> ${esc(n.unit)}</span>` : ''}</div>`;
  const top = tall ? 160 + vs : 120 + vs;
  const head = `<div class="abs serif" style="left:${tall ? 80 : 70}px;top:${top}px;width:${tall ? 920 : 1100}px;font-size:${tall ? 66 : 48}px;line-height:1.1">${hl(c.headline, acc)}</div>`;
  const cap = `<div class="abs" style="left:${tall ? 80 : 70}px;top:${top + (tall ? 260 : 130)}px;width:${tall ? 920 : 1000}px;font-size:${tall ? 34 : 26}px;line-height:1.35;color:${C.soft}">${hl(n.caption, acc)}</div>`;
  return glow + kicker(c, fmt, acc) + big + head + cap;
}

function split(c, fmt, acc) {
  const tall = fmt === 'tall';
  const { w, h } = FORMATS[fmt];
  const half = (x, k, col, pos) => `<div class="abs" style="${pos}">
    <div class="mono" style="font-size:${tall ? 26 : 19}px;color:${k === 'a' ? acc : C.gold}">${esc(x.label)}</div>
    <div class="serif" style="font-size:${tall ? fit(x.big, [[6, 170], [8, 140], [10, 112]]) : fit(x.big, [[6, 104], [8, 84], [10, 68]])}px;line-height:1.05;white-space:nowrap;color:${col};margin-top:8px">${esc(x.big)}</div>
    <div style="font-size:${tall ? 36 : 24}px;line-height:1.3;color:${k === 'a' ? C.soft : C.ink};margin-top:14px">${hl(x.text, acc)}</div></div>`;
  const shade = tall
    ? `<div class="abs" style="left:0;top:${h / 2 + 40}px;width:${w}px;height:${h / 2}px;background:radial-gradient(80% 80% at 100% 100%,rgba(245,198,107,.4),rgba(245,198,107,0) 70%),linear-gradient(160deg,rgba(46,39,99,.85),rgba(11,16,40,.95))"></div>`
    : `<div class="abs" style="left:${w / 2}px;top:0;width:${w / 2}px;height:${h}px;background:radial-gradient(80% 80% at 100% 100%,rgba(245,198,107,.4),rgba(245,198,107,0) 70%),linear-gradient(160deg,rgba(46,39,99,.85),rgba(11,16,40,.95))"></div>`;
  const head = `<div class="abs serif" style="left:${tall ? 80 : 70}px;top:${tall ? 140 : 100}px;width:${tall ? 920 : 1140}px;font-size:${tall ? 56 : 40}px;line-height:1.1">${hl(c.headline, acc)}</div>`;
  const a = tall ? 'left:80px;top:380px;width:920px' : 'left:70px;top:230px;width:520px';
  const b = tall ? `left:80px;top:${h / 2 + 130}px;width:920px` : `left:${w / 2 + 50}px;top:230px;width:520px`;
  return shade + kicker(c, fmt) + head + half(c.split.a, 'a', C.ink, a) + half(c.split.b, 'b', C.gold, b);
}

function plan(c, fmt, acc) {
  const tall = fmt === 'tall';
  const p = c.plan;
  const fs = tall ? 34 : 22, dot = tall ? 52 : 36;
  const steps = p.steps.map((s) => {
    const col = s.done ? C.gold : acc;
    return `<div style="display:flex;gap:${tall ? 22 : 16}px;align-items:center;font-size:${fs}px;margin:${tall ? 20 : 13}px 0"><span style="flex:none;width:${dot}px;height:${dot}px;border-radius:50%;border:3px solid ${col};color:${col};display:flex;align-items:center;justify-content:center;font-size:${Math.round(dot * 0.55)}px">${s.done ? '✓' : '…'}</span><span>${esc(s.text)}</span></div>`;
  }).join('');
  const btn = p.buttons.map((b, i) => `<div style="padding:${tall ? '16px 40px' : '10px 26px'};border-radius:40px;${i === 0 ? `background:${C.gold};color:${C.night};font-weight:600` : `border:2px solid ${C.soft};color:${C.soft}`};font-size:${tall ? 30 : 20}px">${esc(b)}</div>`).join('');
  const pos = tall ? 'left:80px;top:470px;width:920px;padding:44px 48px' : 'left:660px;top:110px;width:560px;padding:30px 34px';
  const card = `<div class="abs" style="${pos};border-radius:26px;background:rgba(11,16,40,.75);border:2px solid ${acc};box-shadow:0 30px 80px rgba(122,60,255,.45)">
    <div class="mono" style="font-size:${tall ? 22 : 16}px;color:${acc};margin-bottom:${tall ? 24 : 14}px">${esc(p.title)}</div>${steps}
    ${btn ? `<div style="display:flex;gap:16px;margin-top:${tall ? 30 : 18}px">${btn}</div>` : ''}</div>`;
  return kicker(c, fmt) + headline(c, fmt, acc, tall ? {} : { width: 560 }) + card + (tall ? subTall(c, acc) : subWide(c, acc));
}

function sign(c, fmt, acc) {
  const tall = fmt === 'tall';
  const s = c.sign;
  // Room left for the two words once padding, arrow and gaps are taken; Fraunces caps are ~0.68em wide.
  const room = tall ? 860 - 100 - 160 - 40 : 580 - 72 - 100 - 40;
  const fs = Math.min(tall ? 76 : 58, Math.floor(room / ((s.from.length + s.to.length) * 0.68)));
  const pos = tall ? 'left:110px;top:640px;width:860px;height:220px;transform:rotate(-5deg);padding:0 50px' : 'left:650px;top:220px;width:580px;height:170px;transform:rotate(-6deg);padding:0 36px';
  const board = `<div class="abs" style="${pos};background:${C.gold};border-radius:16px;box-shadow:0 24px 60px rgba(255,79,216,.4);display:flex;align-items:center;justify-content:space-between;gap:20px">
    <span class="serif" style="font-size:${fs}px;color:${C.night}">${esc(s.from)}</span>
    <svg style="flex:none" width="${tall ? 160 : 100}" height="60" viewBox="0 0 200 60" preserveAspectRatio="none"><rect x="0" y="22" width="150" height="16" fill="${C.night}"/><polygon points="150,0 200,30 150,60" fill="${C.night}"/></svg>
    <span class="serif" style="font-size:${fs}px;color:${C.night}">${esc(s.to)}</span></div>`;
  const note = `<div class="abs mono" style="${tall ? 'left:200px;top:930px' : 'left:780px;top:440px'};font-size:${tall ? 30 : 22}px;color:${acc};transform:rotate(${tall ? -5 : -6}deg)">${esc(s.note)}</div>`;
  return kicker(c, fmt) + headline(c, fmt, acc, tall ? {} : { width: 600 }) + board + note + (tall ? subTall(c, acc) : subWide(c, acc));
}

function photo(c, fmt, acc, { photoUrl }) {
  const tall = fmt === 'tall';
  const { w, h } = FORMATS[fmt];
  const area = tall ? `left:0;top:0;width:${w}px;height:820px` : `left:${w * 0.42}px;top:0;width:${w * 0.58}px;height:${h}px`;
  const fade = tall ? `linear-gradient(180deg,rgba(11,16,40,0) 35%,${C.night} 64%)` : `linear-gradient(90deg,${C.night} 40%,rgba(11,16,40,0) 62%)`;
  const img = `<div class="abs" style="${area};background:url('${photoUrl}') center/cover;filter:grayscale(1) contrast(1.15) brightness(.85)"></div>
    <div class="abs" style="${area};background:linear-gradient(160deg,${C.deep},${C.plum});mix-blend-mode:color"></div>
    <div class="abs" style="inset:0;background:${fade}"></div>`;
  const tag = `<div class="abs mono" style="${tall ? 'left:80px;top:60px' : `left:${w * 0.42 + 40}px;top:50px`};padding:8px 16px;background:${C.gold};color:${C.night};font-size:${tall ? 24 : 18}px">${esc(c.photo.tag)}</div>`;
  if (tall) return img + tag + headline(c, fmt, acc, { top: 840 }) + sub(c, fmt, acc, 'left:80px;top:1130px;width:920px');
  return img + kicker(c, fmt) + headline(c, fmt, acc, { width: 500 }) + sub(c, fmt, acc, 'left:70px;top:430px;width:470px') + tag;
}

function poster(c, fmt, acc, { photoUrl }) {
  const tall = fmt === 'tall';
  // The artwork is a tilted print in a paper frame; the image file is already cropped to about 4:5.
  const pos = tall ? 'left:205px;top:135px;width:670px;height:829px;transform:rotate(-3deg)' : 'left:730px;top:50px;width:486px;height:600px;transform:rotate(-3deg)';
  const print = `<div class="abs" style="${pos};border:${tall ? 12 : 10}px solid #F3E9D2;background:#F3E9D2 url('${photoUrl}') center/cover;box-shadow:0 30px 80px rgba(255,79,216,.45)"></div>`;
  const credit = `<div class="abs" style="right:${tall ? 60 : 40}px;bottom:${tall ? 66 : 20}px;font-size:${tall ? 16 : 13}px;color:#8E89B8">${esc(c.poster.credit)}</div>`;
  if (tall) {
    const head = `<div class="abs serif" style="left:80px;top:985px;width:920px;font-size:80px;line-height:1.02">${hl(c.headline, acc)}</div>`;
    return print + `<div class="abs mono" style="left:80px;top:70px;font-size:24px;color:${C.gold}">${esc(c.kicker)}</div>` + head + sub(c, fmt, acc, 'left:80px;top:1165px;width:920px') + credit;
  }
  return print + kicker(c, fmt) + headline(c, fmt, acc, { width: 600 }) + subWide(c, acc) + credit;
}

const LAYOUTS = { map, receipt, number, split, plan, sign, photo, poster };

/**
 * @param {object} c       the cover card
 * @param {'wide'|'tall'} fmt
 * @param {{slug:string, footer:string, fontCss:string, photoUrl?:string}} o
 * @returns {string} a complete HTML document
 */
export function coverHtml(c, fmt, o) {
  const acc = ACCENT[c.accent ?? 'magenta'];
  const body = LAYOUTS[c.layout](c, fmt, acc, o);
  return `<!doctype html><html><head><meta charset="utf-8"><style>${o.fontCss}
*{box-sizing:border-box}html,body{margin:0;overflow:hidden}
body{position:relative;font-family:'IBM Plex Sans',sans-serif;color:${C.ink}}
.serif{font-family:Fraunces,Georgia,serif;font-weight:600}.mono{font-family:'IBM Plex Mono',monospace;letter-spacing:4px;text-transform:uppercase}
.abs{position:absolute}.sig{display:flex;align-items:center;gap:14px;color:${C.soft}}</style></head>${frame({ slug: o.slug, fmt, footer: o.footer, body })}</html>`;
}
