/**
 * The model's mark, made safe and made to fill its box.
 *
 * The markup is parsed as a document (nothing in it runs), kept only where it
 * is plain geometry in the two allowed paints, and its viewBox is cut to the
 * drawing, so a mark that was drawn small still sits full size beside the name.
 */

const NS = 'http://www.w3.org/2000/svg';
const TAGS = new Set(['svg', 'g', 'rect', 'circle', 'ellipse', 'line', 'polygon', 'polyline', 'path']);
const ATTRS = new Set([
  'viewBox', 'x', 'y', 'width', 'height', 'cx', 'cy', 'r', 'rx', 'ry', 'x1', 'y1', 'x2', 'y2', 'points', 'd',
  'fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'fill-rule', 'clip-rule', 'transform', 'opacity',
]);
const PAINTS = new Set(['none', 'currentColor', 'var(--accent)']);

function clean(el: Element): void {
  for (const child of [...el.children]) {
    if (TAGS.has(child.localName) && child.localName !== 'svg') clean(child);
    else child.remove();
  }
  for (const attr of [...el.attributes]) {
    if (!ATTRS.has(attr.name)) el.removeAttribute(attr.name);
    else if ((attr.name === 'fill' || attr.name === 'stroke') && !PAINTS.has(attr.value)) {
      el.setAttribute(attr.name, 'currentColor');
    }
  }
}

/** The widest stroke in the drawing: getBBox measures geometry and leaves strokes out. */
function widestStroke(root: Element): number {
  let widest = 0;
  for (const el of root.querySelectorAll('*')) {
    const stroke = el.getAttribute('stroke');
    if (stroke && stroke !== 'none') widest = Math.max(widest, Number(el.getAttribute('stroke-width')) || 1);
  }
  return widest;
}

/** Returns the mark as clean SVG markup on a square viewBox, or null when it is not a drawing. */
export function prepareMark(raw: string): string | null {
  const parsed = new DOMParser().parseFromString(raw.trim(), 'image/svg+xml');
  const source = parsed.documentElement;
  if (source.localName !== 'svg' || parsed.querySelector('parsererror')) return null;
  clean(source);
  if (!source.children.length) return null;

  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', source.getAttribute('viewBox') ?? '0 0 64 64');
  const group = document.createElementNS(NS, 'g');
  for (const child of [...source.children]) group.append(document.importNode(child, true));
  svg.append(group);

  // Measured in the page, off to the side, then taken out again.
  svg.setAttribute('width', '64');
  svg.setAttribute('height', '64');
  svg.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden';
  document.body.append(svg);
  const box = group.getBBox();
  svg.remove();
  svg.removeAttribute('style');
  svg.removeAttribute('width');
  svg.removeAttribute('height');

  if (box.width > 0 || box.height > 0) {
    const side = Math.max(box.width, box.height) + widestStroke(group);
    const round = (n: number) => Math.round(n * 100) / 100;
    svg.setAttribute(
      'viewBox',
      [box.x + box.width / 2 - side / 2, box.y + box.height / 2 - side / 2, side, side].map(round).join(' '),
    );
  }
  return new XMLSerializer().serializeToString(svg);
}

/** The mark in real colours, ready to be a file or an image. */
export function paintMark(svg: string, ink: string, accent: string): string {
  return svg.replaceAll('currentColor', ink).replaceAll('var(--accent)', accent);
}

export function markDataUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
