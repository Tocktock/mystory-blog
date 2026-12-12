import { createHash } from 'node:crypto';
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { parse } from 'parse5';
import subsetFont from 'subset-font';
import { fontStylesheet } from '../src/utils/buildIdentity.mjs';
import { indexBuiltPages } from '../src/utils/sitemapSerialize.mjs';

const source = new URL('./', import.meta.resolve('@fontsource/noto-serif-kr/package.json'));
const latin = Array.from({ length: 256 }, (_, i) => String.fromCodePoint(i)).join('') + '↑↓–‘’—“”…';

// Match BlogPost's heading and emphasis weights. Keep all Hangul in the
// regular face too, since search results can quote any part of a post.
function collect(node, fonts, weight = 400, section = '') {
  if (['head', 'script', 'style', 'pre', 'code', 'svg'].includes(node.tagName)) return;
  const classes = node.attrs?.find((attr) => attr.name === 'class')?.value.split(/\s+/);
  if (classes?.includes('article-body')) section = 'article';
  if (classes?.includes('record-summary')) section = 'summary';
  if (
    node.tagName === 'h2' ||
    (section === 'article' && ['h1', 'h3', 'h4'].includes(node.tagName))
  ) {
    weight = 500;
  }
  if (['strong', 'b', 'th'].includes(node.tagName)) weight = section === 'summary' ? 500 : 600;
  if (node.nodeName === '#text') {
    for (const char of node.value) {
      if (latin.includes(char)) continue;
      const sets = /[ㄱ-ㆎ가-힣]/u.test(char) ? fonts : fonts.symbols;
      sets[400].add(char);
      if (weight !== 400) sets[weight].add(char);
    }
  }
  for (const child of node.childNodes ?? []) collect(child, fonts, weight, section);
}

async function writeFace(out, weight, chars, { supplement = false, subset = 'korean' } = {}) {
  const glyphs = [...chars].sort();
  const font = await readFile(
    new URL(`files/noto-serif-kr-${subset}-${weight}-normal.woff`, source),
  );
  const bytes = await subsetFont(font, (supplement ? '' : latin) + glyphs.join(''), {
    targetFormat: 'woff2',
    preserveNameIds: [0, 13, 14],
  });
  const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
  const file = `noto-serif-kr-${weight}-${hash}.woff2`;
  await writeFile(new URL(file, out), bytes);
  const range = supplement
    ? 'unicode-range:' +
      glyphs.map((char) => 'U+' + char.codePointAt(0).toString(16)).join(',') +
      ';'
    : '';
  return `@font-face{font-family:"Noto Serif KR Site";font-weight:${weight};font-display:swap;src:url(/fonts/${file}) format("woff2");${range}}`;
}

// Fontsource stores symbols such as ↗ and 「」 outside the full Korean file.
// Use its range map so new symbols need no hand-maintained file numbers.
async function symbolFaces(out, symbols) {
  const subsets = JSON.parse(await readFile(new URL('unicode.json', source), 'utf8'));
  const css = [];
  for (const [name, ranges] of Object.entries(subsets)) {
    const intervals = ranges.split(',').map((range) =>
      range
        .slice(2)
        .split('-')
        .map((hex) => parseInt(hex, 16)),
    );
    const subset = name.replace('[', '').replace(']', '');
    for (const [weight, chars] of Object.entries(symbols)) {
      const matched = [...chars].filter((char) => {
        const code = char.codePointAt(0);
        return intervals.some(([from, to = from]) => from <= code && code <= to);
      });
      if (matched.length) {
        css.push(await writeFace(out, weight, matched, { supplement: true, subset }));
      }
    }
  }
  return css;
}

/** @param {URL} dir */
export async function buildBlogFonts(dir) {
  const common = new Set();
  const archive = new Set();
  const rest = new Set();
  const symbols = { 400: new Set(), 500: new Set(), 600: new Set() };
  const fonts = { 500: new Set(), 600: new Set(), symbols };
  for (const [route, file] of indexBuiltPages(fileURLToPath(dir))) {
    const first = ['/', '/search/', '/tags/'].includes(route);
    const listing = route === '/records/' || /^\/(tags|categories|series)\//.test(route);
    const regular = first ? common : listing ? archive : rest;
    collect(parse(await readFile(file, 'utf8')), { 400: regular, ...fonts });
  }
  collect(parse(await readFile(new URL('404.html', dir), 'utf8')), { 400: archive, ...fonts });

  const out = new URL('fonts/', dir);
  await mkdir(out, { recursive: true });
  await copyFile(new URL('LICENSE', source), new URL('OFL.txt', out));
  const css = ['/* Noto Serif KR · Google Inc. · /fonts/OFL.txt */'];
  css.push(await writeFace(out, 400, common));
  // Small pages need only the first face. Share each extra Hangul glyph once.
  for (const chars of [archive.difference(common), rest.difference(common.union(archive))]) {
    if (chars.size) css.push(await writeFace(out, 400, chars, { supplement: true }));
  }
  for (const weight of [500, 600]) {
    if (fonts[weight].size) css.push(await writeFace(out, weight, fonts[weight]));
  }
  css.push(...(await symbolFaces(out, symbols)));
  await writeFile(new URL(fontStylesheet, dir), css.join('\n'));
}
