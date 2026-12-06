import { APPLICATIONS, type Application, type DesignSpec } from './spec';
import { markDataUri, paintMark } from './mark';
import { animatedSvg } from './motion';
import { resolve, settings, type Resolved } from './theme';

/** The download: the sketch as a small folder of files, zipped in the browser. */

const INK = '#0a0a0a';
const PAPER = '#ffffff';

const encoder = new TextEncoder();

const CRC = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (const byte of bytes) c = CRC[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

interface Entry {
  name: string;
  data: Uint8Array;
}

/** A zip with every file stored as it is: no compression, so no library. */
function zip(entries: Entry[]): Blob {
  const parts: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const name = encoder.encode(entry.name);
    const crc = crc32(entry.data);
    const size = entry.data.length;

    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true);
    local.setUint16(6, 0x0800, true); // names are UTF-8
    local.setUint16(12, 0x21, true); // 1980-01-01
    local.setUint32(14, crc, true);
    local.setUint32(18, size, true);
    local.setUint32(22, size, true);
    local.setUint16(26, name.length, true);
    parts.push(new Uint8Array(local.buffer), name, entry.data);

    const record = new DataView(new ArrayBuffer(46));
    record.setUint32(0, 0x02014b50, true);
    record.setUint16(4, 20, true);
    record.setUint16(6, 20, true);
    record.setUint16(8, 0x0800, true);
    record.setUint16(14, 0x21, true);
    record.setUint32(16, crc, true);
    record.setUint32(20, size, true);
    record.setUint32(24, size, true);
    record.setUint16(28, name.length, true);
    record.setUint32(42, offset, true);
    central.push(new Uint8Array(record.buffer), name);

    offset += 30 + name.length + size;
  }

  const centralSize = central.reduce((sum, part) => sum + part.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, entries.length, true);
  end.setUint16(10, entries.length, true);
  end.setUint32(12, centralSize, true);
  end.setUint32(16, offset, true);

  return new Blob([...parts, ...central, new Uint8Array(end.buffer)] as BlobPart[], { type: 'application/zip' });
}

async function png(svg: string, size: number): Promise<Uint8Array> {
  const image = new Image();
  image.src = markDataUri(svg);
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  canvas.getContext('2d')!.drawImage(image, 0, 0, size, size);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('The picture could not be drawn.');
  return new Uint8Array(await blob.arrayBuffer());
}

const escape = (text: string) =>
  text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

// The download cannot carry the site's own faces, so each has a system stand-in.
const SANS = '"Helvetica Neue", Helvetica, Arial, sans-serif';
const MONO = 'ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace';

/** The one-page site as a file that opens on its own, in the layout and the BONES settings the sketch chose. */
function siteHtml(spec: DesignSpec, mark: string, look: Resolved): string {
  const site = spec.site;
  const layout = site.layout;
  const { ink, accent } = look;
  const own = paintMark(mark, ink, accent);
  const reversed = paintMark(mark, look.reverseInk, accent);
  const display = `font-family: ${look.theme.display === 'sans' ? SANS : MONO}; font-weight: ${look.displayWeight === 350 ? 300 : look.displayWeight}; letter-spacing: ${look.displayTracking};`;
  const sections = site.sections
    .slice(0, 3)
    .map(
      (s, i) =>
        `      <section><p class="n">0${i + 1}</p><h2>${escape(s.title)}</h2><p class="b">${escape(s.body)}</p></section>`,
    )
    .join('\n');
  const words = `${layout === 'centered' ? `<div class="big">${own}</div>\n        ` : ''}<h1>${escape(site.headline)}</h1>
        <p class="sub">${escape(site.sub)}</p>
        <a class="cta" href="#">${escape(site.cta)}</a>`;
  const hero =
    layout === 'split'
      ? `<div class="split">\n      <div class="hero">\n        ${words}\n      </div>\n      <div class="panel">${reversed}</div>\n    </div>`
      : `<div class="hero">\n        ${words}\n    </div>`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(spec.name)}</title>
<meta name="description" content="${escape(spec.descriptor)}">
<link rel="icon" href="../logo/favicon-32.png">
<style>
  :root { --ink: ${ink}; --paper: ${look.ground}; --panel: ${look.reverse}; --soft: color-mix(in srgb, var(--ink) 72%, transparent); --muted: color-mix(in srgb, var(--ink) 56%, transparent); --line: color-mix(in srgb, var(--ink) 14%, transparent); }
  * { box-sizing: border-box; margin: 0; }
  body { font: 400 15px/22px "Helvetica Neue", Helvetica, Arial, sans-serif; color: var(--ink); background: var(--paper); }
  header, .hero, footer { padding: 16px 32px; }
  header { display: flex; align-items: center; gap: 24px; border-bottom: 1px solid var(--line); }
  .brand { display: flex; align-items: center; gap: 8px; ${display} }
  .brand svg { width: 24px; height: 24px; }
  nav { display: flex; gap: 24px; margin-left: auto; font-weight: 500; color: var(--soft); }
  .hero { padding-top: 72px; padding-bottom: 72px; }
  h1 { font-size: 48px; line-height: 52px; ${display} max-width: 16ch; margin-bottom: 16px; }
  .sub { font-size: 20px; line-height: 30px; font-weight: 300; color: var(--soft); max-width: 48ch; margin-bottom: 24px; }
  .cta { display: inline-block; padding: 10px 20px; border-radius: ${look.control}px; background: ${look.buttonBg}; color: ${look.buttonFg}; font-weight: 600; text-decoration: none; }
  .grid { display: grid; grid-template-columns: repeat(3, 1fr); border-top: 1px solid var(--line); }
  section { padding: 32px; border-left: 1px solid var(--line); }
  section:first-child { border-left: 0; }
  .b { color: var(--soft); }
  .n { font: 13px/18px ui-monospace, Menlo, monospace; color: var(--muted); margin-bottom: 8px; }
  h2 { font-size: 20px; line-height: 26px; ${display} margin-bottom: 8px; }
  footer { border-top: 1px solid var(--line); font-size: 13px; color: var(--muted); }

  .centered .hero { text-align: center; }
  .centered h1 { max-width: 18ch; }
  .centered h1, .centered .sub { margin-left: auto; margin-right: auto; }
  .big svg { width: 72px; height: 72px; margin-bottom: 32px; }

  .split .split { display: grid; grid-template-columns: 1fr 1fr; }
  .panel { display: grid; place-items: center; min-height: 240px; padding: 32px; background: var(--panel); }
  .panel svg { width: 160px; height: 160px; }

  .index .hero { padding-top: 96px; padding-bottom: 96px; }
  .index h1 { font-size: 88px; line-height: 1; max-width: 14ch; }
  .index .grid { display: block; border-top: 0; }
  .index section { display: grid; grid-template-columns: 80px 1fr 2fr; gap: 24px; align-items: baseline; padding: 24px 32px; border-left: 0; border-top: 1px solid var(--line); }
  .index .n, .index h2 { margin: 0; }
  .index .b { max-width: 56ch; }

  @media (max-width: 700px) {
    header, .hero, footer { padding-left: 16px; padding-right: 16px; }
    nav { display: none; }
    h1 { font-size: 36px; line-height: 40px; }
    .index h1 { font-size: 44px; }
    .grid, .split .split { grid-template-columns: 1fr; }
    section { padding: 32px 16px; border-left: 0; border-top: 1px solid var(--line); }
    section:first-child { border-top: 0; }
    .index section { grid-template-columns: 1fr; gap: 4px; padding: 24px 16px; }
    .index section:first-child { border-top: 1px solid var(--line); }
  }
</style>
</head>
<body class="${layout}">
  <header>
    <div class="brand">${own}<span>${escape(spec.name)}</span></div>
    <nav>${site.nav.slice(0, 4).map((item) => `<span>${escape(item)}</span>`).join('')}</nav>
  </header>
  <main>
    ${hero}
    <div class="grid">
${sections}
    </div>
  </main>
  <footer>${escape(spec.name)}. ${escape(spec.descriptor)}</footer>
</body>
</html>
`;
}

/** The colours as one picture, for the identity. */
function swatchesSvg(look: Resolved): string {
  const tiles = [
    ['Ink', '#0a0a0a', '#ffffff'],
    ['Paper', '#ffffff', '#0a0a0a'],
    ['Accent', look.accent, look.onAccent],
  ];
  const cells = tiles
    .map(
      ([name, fill, text], i) =>
        `<rect x="${i * 240}" width="240" height="240" fill="${fill}"/><text x="${i * 240 + 20}" y="196" fill="${text}" font-family="Helvetica, Arial, sans-serif" font-size="18" font-weight="600">${name}</text><text x="${i * 240 + 20}" y="220" fill="${text}" font-family="Menlo, monospace" font-size="14">${fill}</text>`,
    )
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 240" width="720" height="240">${cells}<rect x=".5" y=".5" width="719" height="239" fill="none" stroke="#0a0a0a" stroke-opacity=".14"/></svg>`;
}

function brandText(spec: DesignSpec, picked: readonly Application[], files: string[]): string {
  const has = (application: Application) => picked.includes(application);
  const lines = [spec.name, spec.descriptor, '', 'The idea', spec.rationale, ''];
  if (picked.length) lines.push('Where it goes', picked.map((id) => APPLICATIONS.find((a) => a.id === id)!.label).join(', '), '');
  if (has('billboard') || has('station') || has('shirt') || has('livery')) lines.push('The line', spec.line, '');
  if (has('badge')) lines.push('On the badge', `${spec.staff.name}, ${spec.staff.title}`, '');
  if (has('motion')) lines.push('The motion', `${spec.motion.line}`, spec.motion.note, '');
  if (has('identity')) {
    lines.push('Tone', spec.identity.tone.join(', '), '', 'In its own voice', spec.identity.headline, spec.identity.paragraph, '');
    lines.push('Principles', ...spec.identity.principles.map((p, i) => `${i + 1}. ${p.title}. ${p.body}`), '');
  }
  lines.push('How BONES is set', ...settings(spec, picked).map(([name, value]) => `${name.padEnd(13)} ${value}`), '');
  lines.push('Colours', `Ink           ${INK}`, `Paper         ${PAPER}`, '');
  lines.push('Files', ...files, '');
  lines.push(
    'A sketch drawn by Claude with throw-bones, the design desk from kev.studio, in the BONES design system. A starting point, not finished identity work.',
    'These files use the faces your computer has, so a pixel or mono headline is set in your system monospace.',
    '',
  );
  return lines.join('\n');
}

export const kitName = (spec: DesignSpec) =>
  `${spec.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'brand'}-kit.zip`;

/** Builds the zip. `mark` is the prepared mark, still in its two placeholder paints. */
export async function buildKit(spec: DesignSpec, mark: string, picked: readonly Application[]): Promise<Blob> {
  const look = resolve(spec);
  const black = paintMark(mark, INK, look.accent);
  const white = paintMark(mark, PAPER, look.accent);
  const text = (name: string, body: string): Entry => ({ name, data: encoder.encode(body) });

  const entries: Entry[] = [
    text('logo/mark-black.svg', black),
    text('logo/mark-white.svg', white),
    { name: 'logo/mark-black-512.png', data: await png(black, 512) },
    { name: 'logo/mark-white-512.png', data: await png(white, 512) },
    { name: 'logo/favicon-32.png', data: await png(black, 32) },
  ];
  const files = [
    'logo/mark-black.svg, mark-white.svg   the mark, for print and screens',
    'logo/mark-black-512.png, mark-white-512.png   the mark as pictures, clear ground',
    'logo/favicon-32.png   the browser tab icon',
  ];
  if (picked.includes('website')) {
    entries.push(text('website/index.html', siteHtml(spec, mark, look)));
    files.push('website/index.html   the one-page site; open it in a browser');
  }
  if (picked.includes('motion')) {
    entries.push(text('motion/mark-animated.svg', animatedSvg(black, spec.motion)));
    files.push('motion/mark-animated.svg   the mark arriving; open it in a browser to play it');
  }
  if (picked.includes('identity')) {
    entries.push(text('identity/swatches.svg', swatchesSvg(look)));
    files.push('identity/swatches.svg   the colours as one picture');
  }
  return zip([text('brand.txt', brandText(spec, picked, files)), ...entries]);
}
