import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { XMLParser, XMLValidator } from 'fast-xml-parser';
import sharp from 'sharp';
import { homeTrustCompanies } from '../src/data/company.ts';
import { homeCompanyLogos } from '../src/data/company-logos.ts';

const tags = new Set(['svg', 'g', 'path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon']);
const attributes = new Set(['xmlns', 'viewBox', 'width', 'height', 'fill', 'fill-rule', 'clip-rule', 'd', 'x', 'y', 'rx', 'ry', 'cx', 'cy', 'r', 'x1', 'y1', 'x2', 'y2', 'points', 'transform', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin']);

function assertSafeSvg(xml: string) {
  assert.doesNotMatch(xml, /<!|<\?|&/, 'No entities, declarations, comments or processing instructions');
  assert.equal(XMLValidator.validate(xml), true);
  const tree = new XMLParser({ preserveOrder: true, ignoreAttributes: false, processEntities: false }).parse(xml);
  assert.equal(tree.length, 1);
  assert.ok(tree[0].svg, 'One SVG root');
  function walk(nodes: Record<string, any>[]) {
    for (const node of nodes) {
      const tag = Object.keys(node).find(key => key !== ':@')!;
      assert.ok(tags.has(tag), `Unapproved SVG element: ${tag}`);
      for (const [key, value] of Object.entries(node[':@'] ?? {})) {
        const name = key.slice(2);
        assert.ok(attributes.has(name), `Unapproved SVG attribute: ${name}`);
        assert.equal(typeof value, 'string');
        if (name === 'xmlns') assert.equal(value, 'http://www.w3.org/2000/svg');
        else assert.doesNotMatch(value as string, /url\s*\(|https?:|\/\/|data:|javascript:|[<>{}]/i, 'Only self-contained geometry and paint');
      }
      walk(node[tag]);
    }
  }
  walk(tree);
}

function assertSafeRaster(bytes: Buffer, format: string) {
  if (format === 'png') {
    assert.deepEqual(bytes.subarray(0, 8), Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
    const safe = new Set(['IHDR', 'PLTE', 'tRNS', 'IDAT', 'IEND', 'gAMA', 'sRGB', 'pHYs']);
    let offset = 8;
    let ended = false;
    while (offset < bytes.length) {
      const length = bytes.readUInt32BE(offset);
      const chunk = bytes.toString('ascii', offset + 4, offset + 8);
      assert.ok(!ended && safe.has(chunk), `Unexpected PNG chunk: ${chunk}`);
      offset += 12 + length;
      assert.ok(offset <= bytes.length);
      ended = chunk === 'IEND';
    }
    assert.ok(ended);
    assert.equal(offset, bytes.length, 'No appended payload');
  } else {
    assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
    assert.equal(bytes.readUInt32LE(4) + 8, bytes.length, 'No appended payload');
    const safe = new Set(['VP8X', 'VP8 ', 'VP8L', 'ALPH']);
    let offset = 12;
    while (offset < bytes.length) {
      const chunk = bytes.toString('ascii', offset, offset + 4);
      const length = bytes.readUInt32LE(offset + 4);
      assert.ok(safe.has(chunk), `Unexpected WebP chunk: ${chunk}`);
      offset += 8 + length + length % 2;
      assert.ok(offset <= bytes.length);
    }
    assert.equal(offset, bytes.length);
  }
}

test('the six approved companies use five verified local marks and the Lala text fallback', () => {
  assert.deepEqual(homeTrustCompanies, ['Lala', 'Freightliner', 'Cabify', 'Camino Real', 'The Woods', 'Lomas News']);
  assert.deepEqual(homeTrustCompanies.filter(name => !homeCompanyLogos[name]), ['Lala']);
  const logos = Object.values(homeCompanyLogos);
  assert.equal(logos.length, 5);
  assert.deepEqual(readdirSync('public/companies').sort(), logos.map(logo => logo.src.split('/').at(-1)!).sort());
  for (const logo of logos) assert.match(logo.src, /^\/companies\/[a-z-]+\.(svg|png|webp)$/);
});

test('company assets decode at their measured dimensions and contain no active content or unsafe metadata', async () => {
  for (const [name, logo] of Object.entries(homeCompanyLogos)) {
    const bytes = readFileSync(`public${logo.src}`);
    assert.ok(bytes.length < 60_000, name);
    const meta = await sharp(bytes, { failOn: 'warning' }).metadata();
    assert.equal(meta.format, logo.src.split('.').at(-1), name);
    assert.deepEqual([meta.width, meta.height], [logo.width, logo.height], name);
    assert.ok(logo.width * logo.height < 1_000_000, name);
    for (const key of ['exif', 'iptc', 'xmp', 'icc', 'comments'] as const) assert.equal(meta[key], undefined, `${name}: ${key}`);
    assert.ok(!meta.pages || meta.pages === 1, name);
    if (meta.format === 'svg') assertSafeSvg(bytes.toString());
    else {
      assertSafeRaster(bytes, meta.format!);
      assert.equal(meta.hasAlpha, true, name);
      const stats = await sharp(bytes).stats();
      assert.equal(stats.channels[3].min, 0, `${name}: transparent clearspace`);
      assert.ok(stats.channels[3].max > 0, `${name}: nonempty mark`);
    }
  }
});

test('SVG checks reject scripts, event handlers, external and embedded resources, styles and unsafe metadata', () => {
  const unsafe = [
    '<script>alert(1)</script>', '<foreignObject/>', '<image href="data:image/png;base64,AAAA"/>',
    '<path onload="alert(1)"/>', '<path fill="url(https://example.invalid/paint.svg)"/>',
    '<use href="https://example.invalid/logo.svg#mark"/>', '<style>@import "https://example.invalid/style.css";</style>',
    '<metadata><anything/></metadata>', '<path fill="&#106;avascript:alert(1)"/>',
  ];
  for (const content of unsafe) assert.throws(() => assertSafeSvg(`<svg xmlns="http://www.w3.org/2000/svg">${content}</svg>`));
});