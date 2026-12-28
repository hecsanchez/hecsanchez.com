import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { commercial, homeTrustCompanies } from '../src/data/company.ts';
import { homeCompanyLogos } from '../src/data/company-logos.ts';
import { aiConfig } from '../src/features/ai/config.ts';

const origin = 'https://www.hecsanchez.com';
const pairs = [
  ['es/servicios', 'en/services'], ['es/sistemas-a-la-medida', 'en/custom-systems'],
  ['es/industrias', 'en/industries'],
  ['es/industrias/autopartes-y-manufactura', 'en/industries/auto-parts-and-manufacturing'],
  ['es/industrias/logistica-y-aduanas', 'en/industries/logistics-and-customs'],
  ['es/industrias/distribucion-y-mayoreo', 'en/industries/wholesale-distribution'],
  ['es/industrias/textil-y-confeccion', 'en/industries/textiles-and-apparel'],
];
const html = (route: string) => readFileSync(`dist/${route}/index.html`, 'utf8');

test('all fourteen launch routes have reciprocal metadata, correct languages and sitemap entries', () => {
  const sitemap = readFileSync('dist/sitemap-0.xml', 'utf8');
  assert.equal((sitemap.match(/<loc>/g) ?? []).length, aiConfig.journey === 'published' ? 70 : 69);
  for (const pair of pairs) for (const [index, route] of pair.entries()) {
    const page = html(route);
    const alternate = pair[index === 0 ? 1 : 0];
    assert.ok(page.includes(`<link rel="canonical" href="${origin}/${route}/"`), route);
    assert.ok(page.includes(`hreflang="${index === 0 ? 'en' : 'es'}" href="${origin}/${alternate}/"`), route);
    assert.ok(page.includes(`hreflang="x-default" href="${origin}/${pair[1]}/"`), route);
    assert.ok(page.includes(`<html lang="${index === 0 ? 'es-MX' : 'en-US'}"`), route);
    assert.ok(sitemap.includes(`<loc>${origin}/${route}/</loc>`), route);
    assert.equal((page.match(/<h1\b/g) ?? []).length, 1, route);
    assert.doesNotMatch(page, /\u2013|\bTODO:|\bTBD\b|placeholder|lorem ipsum/i, route);
  }
});

test('inventory URLs remain available and no baseline page, article, asset or protected offer is removed or edited', () => {
  const inventory = readFileSync('docs/site-inventory.md', 'utf8').split('## Existing URL inventory')[1].split('## Agency campaign variants')[0];
  const urls = [...inventory.matchAll(/\| https:\/\/www\.hecsanchez\.com([^ ]+) \|/g)].map(match => match[1]);
  for (const path of urls) {
    if (['/404', '/sitemap.xml'].includes(path)) continue;
    if (path.startsWith('/es/ia') && aiConfig.journey !== 'published') continue;
    const file = path === '/' ? 'dist/index.html' : /\.[a-z]+$/.test(path) ? `dist${path}` : `dist${path.replace(/\/$/, '')}/index.html`;
    assert.ok(existsSync(file), path);
  }
  const base = '1e676fd5961e20e7e048856f1abc4fae682bb16a';
  const files = execFileSync('git', ['ls-tree', '-r', '--name-only', base], { encoding: 'utf8' }).trim().split('\n');
  for (const file of files.filter(file => file.startsWith('src/pages/') || file.startsWith('src/content/') || file.startsWith('public/'))) assert.ok(existsSync(file), file);
  const protectedFiles = files.filter(file => file.startsWith('src/content/') || file.startsWith('public/projects/') || /^src\/features\/agencies\//.test(file));
  protectedFiles.push('src/data/projects.ts', 'src/components/sections/ProjectDetailPage.astro', 'src/components/sections/AgenciesPage.astro', 'src/components/agencies/AgencyApplication.astro', 'src/components/sections/FoundersPage.astro', 'src/components/sections/HowIWorkPage.astro', 'src/components/sections/BlogPostPage.astro', 'src/components/ai/AiLanding.astro', 'src/pages/en/for-agencies.astro', 'src/pages/es/para-agencias.astro');
  for (const file of protectedFiles) assert.deepEqual(readFileSync(file), execFileSync('git', ['show', `${base}:${file}`]), file);
});

test('company home and commercial copy hide unconfirmed inputs, while the subscription lives on writing indexes', () => {
  for (const locale of ['es', 'en']) {
    const home = html(locale);
    const main = home.match(/<main\b[^>]*>(.*?)<\/main>/s)![1];
    assert.doesNotMatch(main, /subscribe-block-form|latest writing|últimos artículos/i);
    assert.ok(html(locale === 'es' ? 'es/escritos' : 'en/writing').includes('subscribe-block-form'));
    for (const name of homeTrustCompanies) assert.equal(main.includes(name), commercial.homeClientNamesConfirmed);
    const projects = `/${locale}/${locale === 'es' ? 'proyectos' : 'projects'}`;
    assert.ok(main.includes(`href="${projects}"`));
    for (const project of ['lia', 'hubspot-lead-routing']) assert.ok(!main.includes(`href="${projects}/${project}/"`));
    assert.equal(main.includes(`href="${projects}/the-woods-crm/"`), locale === 'es');
    assert.ok(main.includes(locale === 'es' ? 'Algunas empresas con las que he trabajado' : 'Some companies I’ve worked with'));
    for (const route of [locale, ...pairs.map(pair => pair[locale === 'es' ? 0 : 1])]) {
      const page = html(route);
      if (process.env.VERCEL_ENV === 'preview') assert.doesNotMatch(page, /name="hec-analytics-mode"/);
      if (!commercial.pricesConfirmed) assert.doesNotMatch(page, /(?:MX)?\$\d|25,000|48,000/);
      if (!commercial.customSystemsConfirmed) assert.doesNotMatch(page, /sin costo adicional|at no extra cost|minimum contract|Contrato mínimo/);
      assert.doesNotMatch(page, /href="https:\/\/wa\.me\//);
    }
  }
  const root = readFileSync('dist/index.html', 'utf8');
  assert.doesNotMatch(root, /location\.replace|navigator\.language/);
  assert.ok(root.includes('href="/es/"') && root.includes('href="/en/"'));
  assert.equal(existsSync('dist/en/sales-automation/index.html'), false);
  assert.equal(existsSync('dist/en/ai-kit/index.html'), false);
});

test('both built homepages contain the seven-name semantic trust list and hidden visual repeat with measured local files', () => {
  for (const locale of ['es', 'en']) {
    const proof = html(locale).match(/<section id="selected-work"[^>]*>(.*?)<\/section>/s)?.[1];
    assert.ok(proof, locale);
    assert.match(proof, /<ul role="list"/);
    assert.equal((proof.match(/<li\b/g) ?? []).length, 7);
    for (const name of homeTrustCompanies) assert.ok(proof.includes(`data-company="${name}"`), name);
    const images = [...proof.matchAll(/<img\b[^>]*>/g)].map(match => match[0]);
    assert.equal(images.length, Object.keys(homeCompanyLogos).length * 2);
    assert.match(proof, /class="company-logos company-logos-repeat" aria-hidden="true" inert/);
    for (const image of images) {
      const src = image.match(/\bsrc="([^"]+)"/)?.[1];
      assert.ok(src && /^\/companies\/[a-z-]+\.(svg|png|webp)$/.test(src), image);
      assert.ok(existsSync(`dist${src}`), src);
      const logo = Object.values(homeCompanyLogos).find(logo => logo.src === src)!;
      assert.ok(image.includes(`width="${logo.width}"`) && image.includes(`height="${logo.height}"`), src);
      assert.ok(image.includes('alt=""'), 'Visually hidden list text supplies the accessible company name once');
      assert.doesNotMatch(image, /\b(?:srcset|onerror|onload)=|https?:\/\//);
    }
    assert.equal((proof.match(/class="sr-only"/g) ?? []).length, 7, 'Company names remain available to assistive technology once');
    assert.doesNotMatch(proof, /company-logo-name|company-logo-fallback/, 'No visible captions or fallback wordmarks');
    const home = html(locale);
    assert.doesNotMatch(home.match(/<main\b[^>]*>.*?<section\b[^>]*>(.*?)<\/section>/s)![1], /<img\b/, 'Hero has no portrait');
    assert.match(home.match(/<section id="about-hec"[^>]*>(.*?)<\/section>/s)![1], locale === 'es' ? /<img[^>]+src="\/images\/hec-portrait-640.webp"[^>]+alt="Hec Sánchez"/ : /<img[^>]+src="\/hecsanchez.png"[^>]+alt="Hec Sánchez"/, 'Portrait belongs to the about section');
  }
});

test('every generated internal link and fragment resolves, with consistent canonical hosts and reciprocal translations', () => {
  function walk(dir: string): string[] { return readdirSync(dir, { withFileTypes: true }).flatMap(entry => entry.isDirectory() ? walk(`${dir}/${entry.name}`) : entry.name.endsWith('.html') ? [`${dir}/${entry.name}`] : []); }
  for (const file of walk('dist')) {
    const page = readFileSync(file, 'utf8');
    const route = file.slice(4).replace(/index\.html$/, '');
    for (const match of page.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
      const url = new URL(match[1].replaceAll('&amp;', '&'), origin + route);
      if (![origin, 'https://hecsanchez.com'].includes(url.origin)) continue;
      if (url.pathname === '/sitemap.xml') continue;
      const target = /\.[a-z\d]+$/i.test(url.pathname) ? `dist${decodeURI(url.pathname)}` : `dist${decodeURI(url.pathname).replace(/\/$/, '')}/index.html`;
      assert.ok(existsSync(target), `${file}: ${match[1]}`);
      if (url.hash && target.endsWith('.html')) {
        const content = readFileSync(target, 'utf8');
        assert.ok(content.includes(`id="${decodeURIComponent(url.hash.slice(1))}"`), `${file}: ${match[1]}`);
      }
    }
    if (page.includes('http-equiv="refresh"')) continue;
    const canonical = page.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    assert.equal(canonical, origin + route, file);
    for (const alternate of page.matchAll(/<link rel="alternate" hreflang="(es|en)" href="([^"]+)"/g)) {
      const url = new URL(alternate[2]);
      assert.equal(url.origin, origin, file);
      if (route === '/') continue;
      const other = readFileSync(`dist${url.pathname}index.html`, 'utf8');
      assert.ok(other.includes(`href="${canonical}"`), `${file}: reciprocal ${alternate[2]}`);
    }
  }
});