import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getProject } from '../src/data/projects.ts';
import { resolveProjectImage } from '../src/lib/projectImages.ts';

const clarisse = getProject('clarisse');

test('Clarisse publishes its live production status and seeded screenshot disclosure in both languages', () => {
  assert.equal(clarisse.url, 'https://holaclarisse.com');
  assert.equal(clarisse.draft, false);
  assert.equal(clarisse.featured, false);
  assert.deepEqual(clarisse.stack, []);
  const copy = JSON.stringify(clarisse);
  assert.doesNotMatch(copy, /\u2013|\bhec[’']s\s+engineering\s+engine/i);
  assert.doesNotMatch(copy, /paid plans?|paying customers|revenue|FPS|infrastructure|security fixes|planes de pago|ingresos|infraestructura/i);
  assert.doesNotMatch(copy, /\bbeta\b|early[ -]access|acceso anticipado|pre[ -]?launch|prelanzamiento|\bpilot(?:o|a)?\b/i);
  assert.match(clarisse.category.en, /Live/);
  assert.match(clarisse.category.es, /En producción/);
  assert.match(clarisse.cardDescription.en, /live/);
  assert.match(clarisse.cardDescription.es, /en producción/);
  assert.match(clarisse.intro[0].en, /live/);
  assert.match(clarisse.intro[0].es, /en producción/);
  assert.match(clarisse.intro.map(p => p.en).join(' '), /fictional seeded demo data in the current production code/);
  assert.match(clarisse.intro.map(p => p.es).join(' '), /datos de demostración ficticios.*código actual de producción/);
  assert.match(copy, /Founder and product lead of Clarisse\. He leads product direction, design and engineering\./);
  assert.match(copy, /Fundador y líder de producto de Clarisse\. Dirige el producto, el diseño y la ingeniería\./);
});

test('approved Clarisse screenshots resolve with measured responsive WebP sources and a seat-planner lead', () => {
  assert.equal(clarisse.hero?.file, 'clarisse/01-mesas-overview-iniciales-1440.webp');
  const images = [clarisse.hero!, ...clarisse.sections.flatMap(section => section.image ? [section.image] : [])];
  assert.equal(images.length, 7);
  for (const image of images) {
    const resolved = resolveProjectImage(image.file, image.responsiveWidths);
    assert.ok(resolved, image.file);
    assert.equal(resolved.width, image.file.includes('ipad') ? 2048 : image.file.includes('pdf') ? 3120 : 2880);
    assert.equal(resolved.height, image.file.includes('ipad') ? 1536 : image.file.includes('pdf') ? 2204 : 1800);
    assert.equal(resolved.portrait, false);
    assert.ok(image.alt.en.includes('Clarisse') && image.alt.es.includes('Clarisse'));
    assert.ok(image.caption?.en && image.caption.es);
    for (const width of [640, 960, 1440]) {
      const variant = image.file.replace(/\.webp$/, `-${width}.webp`);
      assert.equal(resolveProjectImage(variant)?.width, width, variant);
      assert.ok(resolved.srcset?.includes(`/projects/${variant} ${width}w`));
    }
    assert.ok(resolved.srcset?.endsWith(`${resolved.src} ${resolved.width}w`));
  }
  assert.equal(resolveProjectImage('lia/02-configuracion-proyecto.webp')?.srcset, undefined);
});