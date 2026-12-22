// Renders the cover of every article to JPEG:
//   src/assets/covers/<slug>.jpg           1280x720  site cover and Open Graph (Astro <Image> and getImage() make the
//                                                    sized WebP/JPEG at build), LinkedIn article cover
//   src/assets/covers/linkedin/<slug>.jpg  1080x1350 LinkedIn post (only articles with a cover card); not used by the site
// An article with a cover card (src/content/covers/<slug>.json) gets its designed cover (src/lib/cover-layouts.mjs);
// one without a card gets the "Notturno" cover (src/lib/cover.mjs).
// Run after adding an article, changing its title or editing its card: npm run covers
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';
import sharp from 'sharp';
import { findChrome } from './lib-chrome.mjs';
import { coverSvg, COVER_W, COVER_H } from '../src/lib/cover.mjs';
import { coverHtml, FORMATS } from '../src/lib/cover-layouts.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const en = JSON.parse(fs.readFileSync(path.join(root, 'src/i18n/en.json'), 'utf8'));
const articlesDir = path.join(root, 'src/content/articles');
const cardsDir = path.join(root, 'src/content/covers');
const outDir = path.join(root, 'src/assets/covers');
const tallDir = path.join(outDir, 'linkedin');
const font = (pkg, file) => pathToFileURL(path.join(root, 'node_modules/@fontsource', pkg, 'files', file)).href;
const fontCss = `@font-face{font-family:Fraunces;font-weight:600;src:url(${font('fraunces', 'fraunces-latin-600-normal.woff2')})}
@font-face{font-family:'IBM Plex Mono';font-weight:400;src:url(${font('ibm-plex-mono', 'ibm-plex-mono-latin-400-normal.woff2')})}
@font-face{font-family:'IBM Plex Sans';font-weight:400;src:url(${font('ibm-plex-sans', 'ibm-plex-sans-latin-400-normal.woff2')})}`;

/** title, track and kind from the flat frontmatter. */
function frontmatter(file) {
  const text = fs.readFileSync(file, 'utf8');
  const fm = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
  const get = (k) => {
    const raw = fm.match(new RegExp(`^${k}:\\s*(.*)$`, 'm'))?.[1]?.trim();
    return raw?.startsWith('"') ? JSON.parse(raw) : raw;
  };
  return { title: get('title'), track: get('track'), kind: get('kind') };
}

const articles = fs
  .readdirSync(articlesDir)
  .filter((f) => f.endsWith('.md'))
  .map((f) => ({ slug: f.replace(/\.md$/, ''), ...frontmatter(path.join(articlesDir, f)) }))
  .filter((a) => a.kind === 'article')
  .map((a) => {
    const cardFile = path.join(cardsDir, `${a.slug}.json`);
    return { ...a, card: fs.existsSync(cardFile) ? JSON.parse(fs.readFileSync(cardFile, 'utf8')) : null };
  });

for (const d of [outDir, tallDir]) fs.mkdirSync(d, { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'covers-'));
const browser = await chromium.launch({ executablePath: findChrome() });
const tab = await browser.newPage();

async function shoot(html, w, h, name) {
  await tab.setViewportSize({ width: w, height: h });
  const page = path.join(tmp, `${name}.html`);
  fs.writeFileSync(page, html);
  await tab.goto(pathToFileURL(page).href);
  await tab.evaluate(() => document.fonts.ready);
  await tab.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))));
  return tab.screenshot({ type: 'png' });
}

for (const a of articles) {
  let wide;
  if (a.card) {
    const o = { slug: a.slug, footer: en.cover.footer, fontCss };
    const art = a.card.photo ?? a.card.poster;
    if (art) o.photoUrl = pathToFileURL(path.join(root, 'public', art.src)).href;
    wide = await shoot(coverHtml(a.card, 'wide', o), FORMATS.wide.w, FORMATS.wide.h, `${a.slug}-wide`);
    const tall = await shoot(coverHtml(a.card, 'tall', o), FORMATS.tall.w, FORMATS.tall.h, `${a.slug}-tall`);
    await sharp(tall).jpeg({ quality: 86, mozjpeg: true }).toFile(path.join(tallDir, `${a.slug}.jpg`));
  } else {
    const svg = coverSvg({
      slug: a.slug,
      title: a.title,
      label: `${en.tracks[a.track].short} · ${en.cover.article}`.toUpperCase(),
      footer: en.cover.footer,
    });
    const html = `<!doctype html><html><head><meta charset="utf-8"><style>${fontCss}
html,body{margin:0;width:${COVER_W}px;height:${COVER_H}px;overflow:hidden;background:#0B1028}svg{display:block}
</style></head><body>${svg}</body></html>`;
    wide = await shoot(html, COVER_W, COVER_H, `${a.slug}-wide`);
  }
  await sharp(wide).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(outDir, `${a.slug}.jpg`));
}
await browser.close();
fs.rmSync(tmp, { recursive: true, force: true });

// Files of articles (or cards) that no longer exist.
const files = (dir) => fs.readdirSync(dir, { withFileTypes: true }).filter((d) => d.isFile()).map((d) => d.name);
const want = {
  [outDir]: new Set(articles.map((a) => `${a.slug}.jpg`)),
  [tallDir]: new Set(articles.filter((a) => a.card).map((a) => `${a.slug}.jpg`)),
};
for (const [dir, set] of Object.entries(want)) for (const f of files(dir)) if (!set.has(f)) fs.rmSync(path.join(dir, f));

// Read back what is on disk.
const expect = [];
for (const a of articles) {
  expect.push([path.join(outDir, `${a.slug}.jpg`), COVER_W, COVER_H, 'jpeg']);
  if (a.card) expect.push([path.join(tallDir, `${a.slug}.jpg`), FORMATS.tall.w, FORMATS.tall.h, 'jpeg']);
}
let ok = 0;
for (const [file, w, h, fmt] of expect) {
  if (!fs.existsSync(file)) { console.log(`MISSING ${path.relative(root, file)}`); continue; }
  const m = await sharp(file).metadata();
  if (m.width === w && m.height === h && m.format === fmt) ok++;
  else console.log(`WRONG ${path.relative(root, file)}: ${m.width}x${m.height} ${m.format}`);
}
const extra = Object.entries(want).reduce((n, [dir, set]) => n + files(dir).filter((f) => !set.has(f)).length, 0);
const designed = articles.filter((a) => a.card).length;
console.log(`Covers: ${articles.length} articles (${designed} designed, ${articles.length - designed} Notturno), ${ok}/${expect.length} files right, ${extra} extra file(s)`);
console.log(ok === expect.length && extra === 0 ? 'ESITO: fatto' : 'ESITO: non fatto');
