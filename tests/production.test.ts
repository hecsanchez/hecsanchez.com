import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { aiConfig } from '../src/features/ai/config.ts';
import { readdirSync } from 'node:fs';
import { resolveProjectImage } from '../src/lib/projectImages.ts';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { companyCopy } from '../src/data/company.ts';

test('Contact has one in-page calendar path, persistent fallback and no external booking anchors', () => {
  for (const path of ['es/contacto', 'en/contact']) {
    const html = readFileSync(`dist/${path}/index.html`, 'utf8');
    assert.doesNotMatch(html, /<a\b[^>]+href="https:\/\/cal\.com\//);
    assert.match(html, /id="contact-calendar-link" href="#contact-calendar"/);
    assert.match(html, /id="contact-calendar" tabindex="-1" aria-labelledby="contact-calendar-title"/);
    assert.equal((html.match(/id="cal-inline"/g) ?? []).length, 1);
    assert.equal((html.match(/id="contact-email-link"/g) ?? []).length, 1);
    assert.equal(html.includes('calendar-new-tab'), false);
    assert.ok(html.includes("'https://app.cal.com/embed/embed.js'"));
    assert.ok(html.includes("Cal.ns.booking('inline'"));
    assert.ok(html.includes('<noscript>'));
    const main = html.match(/<main\b[^>]*>(.*?)<\/main>/s)![1];
    assert.ok(main.indexOf('id="contact-calendar"') < main.indexOf('contact-preparation'));
  }
});

test('Services remains a truthful localized decision page with distinct paths and preserved metadata', () => {
  for (const locale of ['es', 'en'] as const) {
    const html = readFileSync(`dist/${locale}/${locale === 'es' ? 'servicios' : 'services'}/index.html`, 'utf8');
    const copy = companyCopy[locale].services;
    assert.ok(html.includes(copy.h1)); assert.ok(html.includes(copy.intro));
    for (const id of ['diagnostic', 'first-project', 'fractional-cto', 'build-team']) assert.equal((html.match(new RegExp(`id="${id}"`, 'g')) ?? []).length, 1);
    assert.ok(html.includes(locale === 'es' ? '90 días' : '90-day plan'));
    assert.ok(html.includes(locale === 'es' ? 'precio fijo acordado antes de empezar' : 'fixed price agreed before we start'));
    assert.ok(html.includes(locale === 'es' ? 'No incluye desarrollo.' : 'Development is not included.'));
    assert.ok(html.includes(locale === 'es' ? 'href="/es/cto-fraccionario"' : 'href="/en/fractional-cto"'));
    assert.ok(html.includes(locale === 'es' ? '/es/sistemas-a-la-medida/' : '/en/custom-systems/'));
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)![1])['@graph'];
    const entity = graph.find((item: { '@type': string }) => item['@type'] === 'WebPage').mainEntity;
    assert.equal(entity.name, copy.h1); assert.equal(entity.description, copy.intro);
  }
});

test('every delivered page uses the licensed Instrument pipeline without Inter, while Caslon loading stays available', () => {
  const files = readdirSync('dist', { recursive: true }).map(String);
  const fontFiles = files.filter(file => /\.(?:woff2?|ttf|otf)$/.test(file));
  assert.ok(fontFiles.some(file => /instrument-sans-latin.*\.woff2$/.test(file)));
  assert.equal(fontFiles.some(file => /(?:^|\/)inter[-.]/i.test(file)), false);
  for (const file of files.filter(file => /\.(?:html|css)$/.test(file))) {
    const source = readFileSync(`dist/${file}`, 'utf8');
    assert.doesNotMatch(source, /Inter Variable|@fontsource-variable\/inter|inter-(?:latin|cyrillic|greek|vietnamese|wght)/i, file);
    if (!file.endsWith('.html') || /http-equiv="refresh"/i.test(source)) continue;
    assert.match(source, /font-family:\s*["']?Instrument Sans Variable["']?;/, file);
    assert.match(source, /font-display:\s*swap/, file);
    assert.ok(source.includes('https://use.typekit.net/ujh3wif.css'), file);
  }
});

test('production preserves existing professional pages, feeds and newsletter form', () => {
  for (const route of ['es', 'en', 'es/automatizacion-comercial', 'es/contacto', 'en/contact', 'es/privacidad', 'en/privacy', 'es/como-trabajo', 'en/how-i-work', 'es/proyectos/the-woods-crm', 'en/projects/the-woods-crm', 'es/escritos', 'en/writing']) {
    assert.ok(existsSync(`dist/${route}/index.html`), route);
  }
  for (const locale of ['es', 'en']) {
    const home = readFileSync(`dist/${locale}/index.html`, 'utf8');
    assert.equal(home.includes('subscribe-block-form'), false);
    const writing = readFileSync(`dist/${locale}/${locale === 'es' ? 'escritos' : 'writing'}/index.html`, 'utf8');
    assert.ok(writing.includes('subscribe-block-form'));
    assert.ok(existsSync(`dist/${locale}/${locale === 'es' ? 'escritos' : 'writing'}/rss.xml`));
  }
});

test('agency pages preserve commercial invariants, approved proof and reciprocal locale routes', () => {
  for (const [route, alternate] of [['en/for-agencies','es/para-agencias'],['es/para-agencias','en/for-agencies']]) {
    const html = readFileSync(`dist/${route}/index.html`, 'utf8');
    assert.ok(html.includes(`https://www.hecsanchez.com/${route}/`));
    assert.ok(html.includes(`https://www.hecsanchez.com/${alternate}/`));
    for (const price of ['$2,000','$4,000','$6,000']) assert.ok(html.includes(price));
    for (const slug of ['lia','the-woods-crm','beni','estateflow','clarisse']) assert.ok(html.includes(`/${route.startsWith('en')?'en/projects':'es/proyectos'}/${slug}`));
    assert.ok(html.includes('https://github.com/RinDig/Interpretable-Context-Methodology'));
    assert.ok(html.includes('https://arxiv.org/abs/2603.16021'));
    assert.ok(html.includes('data-agency-form'));
    assert.ok(html.includes('mailto:hi@hecsanchez.com'));
    assert.doesNotMatch(html, /\u2013|\bhec(?:\s+s[aá]nchez)?(?:[’']|&#39;|&#x27;)s\s+engineering\s+engine/i);
    assert.ok(html.includes(route.startsWith('en') ? 'My Engineering Engine' : 'Mi Engineering Engine'));
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)![1])['@graph'];
    const service = graph.find((node: Record<string, unknown>) => node['@type'] === 'WebPage').mainEntity;
    assert.equal(service.name, 'Engineering Engine');
    assert.ok(html.includes('class="engine-price-card engine-future" aria-disabled="true"'));
    assert.ok(html.includes('class="engine-unavailable-label"'));
    assert.equal((html.match(/class="engine-project-image"/g) ?? []).length, 5);
    for (const path of ['the-woods-crm/hero-public.webp', 'lia/claims-detail.webp', 'beni/wallet-public.webp', 'estateflow/hero-public.webp', 'clarisse/01-mesas-overview-iniciales-1440.webp']) {
      assert.ok(html.includes(`/projects/${path}`), path);
    }
    assert.equal(/first.milestone guarantee|cancel anytime|only 5 left|cal\.com/i.test(html.match(/<main\b[^>]*>(.*?)<\/main>/s)![1]),false);
    assert.ok(readFileSync('dist/sitemap-0.xml','utf8').includes(`/${route}/`));
  }
});

test('R3 preserves every MDX byte, legal literal, provider implementation and feed source', () => {
  const base = '17dc586e8b716de11e1db339f9d843f865149ba9';
  const files = execFileSync('git', ['ls-tree', '-r', '--name-only', base], { encoding: 'utf8' }).trim().split('\n');
  const protectedFiles = files.filter(file => /^src\/(?:content\/|features\/|data\/(?!project-presentation)|lib\/)/.test(file) || /rss\.xml\.ts$/.test(file) || /^(?:api|workers)\//.test(file));
  const hash = (value: string | Buffer) => createHash('sha256').update(value).digest('hex');
  for (const file of protectedFiles) assert.equal(hash(readFileSync(file)), hash(execFileSync('git', ['show', `${base}:${file}`])), file);
  const legalFile = 'src/components/sections/PrivacyPage.astro';
  const before = execFileSync('git', ['show', `${base}:${legalFile}`], { encoding: 'utf8' });
  const after = readFileSync(legalFile, 'utf8');
  const legal = (source: string) => [source.match(/const sections:[\s\S]*?\n\];/)![0], ...[...source.matchAll(/<p class="mt-4 text-(?:sm text-)?\[var\(--color-fg-muted\)\]">([\s\S]*?)<\/p>/g)].map(match => match[1]), source.match(/<p class="mt-10"><a href="mailto:[\s\S]*?<\/p>/)![0]];
  assert.equal(legal(before).length, 6);
  assert.equal(hash(JSON.stringify(legal(after))), hash(JSON.stringify(legal(before))), 'All policy text, dates, contact and Engineering Engine paragraphs remain exact');
});

test('R3 article navigation is limited to structured essays and all writing forms remain in normal flow', () => {
  const files = readdirSync('dist', { recursive: true }).map(String).filter(file => /\/(?:writing|escritos)\/[^/]+\/index\.html$/.test(file));
  assert.equal(files.length, 20);
  for (const file of files) {
    const page = readFileSync(`dist/${file}`, 'utf8');
    const structured = /data-essay="(?:mga-tech-stack|delivery-illusion|team-slowed-down)"/.test(page);
    assert.equal(page.includes('class="essay-contents"'), structured, file);
    assert.equal((page.match(/data-newsletter=/g) ?? []).length, 1, file);
    assert.doesNotMatch(page, /subscribe-floating|subscribe-trigger/, file);
    assert.ok(page.includes('class="essay-author"'), file);
  }
});

test('only published AI routes and entries can exist in a production build', () => {
  const published = aiConfig.journey === 'published';
  const preview = process.env.VERCEL_ENV === 'preview';
  assert.equal(existsSync('dist/es/ia/index.html'), published || preview);
  assert.equal(existsSync('dist/es/ia/gracias/index.html'), published || preview);
  assert.equal(existsSync('dist/es/ia/kit/index.html'), false);
  assert.equal(existsSync('dist/es/ia/taller/index.html'), false);
  assert.equal(existsSync('dist/en/ia/index.html'), false);
  const home = readFileSync('dist/es/index.html', 'utf8');
  assert.equal(home.includes('Kit gratuito'), published || preview);
  assert.equal(home.includes('href="/es/ia/"'), published || preview);
});

test('sitemap excludes resource success, draft and unselected offers', () => {
  const sitemap = readFileSync('dist/sitemap-0.xml', 'utf8');
  assert.equal(sitemap.includes('/es/ia/gracias'), false);
  assert.equal(sitemap.includes('/es/ia/kit'), false);
  assert.equal(sitemap.includes('/es/ia/taller'), false);
  assert.equal(sitemap.includes('https://www.hecsanchez.com/es/ia/'), aiConfig.journey === 'published');
  assert.ok(sitemap.includes('https://www.hecsanchez.com/es/'));
  assert.ok(sitemap.includes('https://www.hecsanchez.com/en/'));
  assert.ok(sitemap.includes('https://www.hecsanchez.com/es/automatizacion-comercial/'));
  assert.equal(existsSync('dist/en/automatizacion-comercial/index.html'), false);
});

test('Yepkey replaces current portfolio routes and preserves permanent Zaplink redirects', () => {
  for (const prefix of ['es/proyectos', 'en/projects']) {
    const page = readFileSync(`dist/${prefix}/yepkey/index.html`, 'utf8');
    assert.ok(page.includes('Yepkey.io'));
    assert.ok(page.includes('/projects/yepkey/hero.webp'));
    assert.ok(page.includes('/projects/yepkey/mobile.webp'));
    assert.ok(page.includes(`https://www.hecsanchez.com/${prefix}/yepkey/`));
    const redirect = readFileSync(`dist/${prefix}/zaplink/index.html`, 'utf8');
    assert.ok(redirect.includes('http-equiv="refresh"'));
    assert.ok(redirect.includes(`/${prefix}/yepkey`));
  }
  const sitemap = readFileSync('dist/sitemap-0.xml', 'utf8');
  assert.ok(sitemap.includes('/es/proyectos/yepkey/'));
  assert.ok(sitemap.includes('/en/projects/yepkey/'));
  assert.equal(sitemap.includes('/zaplink'), false);
  const deployment = JSON.parse(readFileSync('vercel.json', 'utf8'));
  assert.equal(deployment.redirects.length, 5);
  assert.deepEqual(deployment.redirects.find((r: { source: string }) => r.source === '/sitemap.xml'), { source: '/sitemap.xml', destination: '/sitemap-index.xml', permanent: true });
  for (const prefix of ['es/proyectos', 'en/projects']) {
    for (const slash of ['', '/']) {
      const rule = deployment.redirects.find((redirect: { source: string }) => redirect.source === `/${prefix}/zaplink${slash}`);
      assert.ok(rule, `HTTP redirect for /${prefix}/zaplink${slash}`);
      assert.equal(rule.destination, `/${prefix}/yepkey/`);
      assert.equal(rule.permanent, true);
    }
  }
});

test('LÍA builds both public case studies with reciprocal metadata, six measured images and index entries', () => {
  const sitemap = readFileSync('dist/sitemap-0.xml', 'utf8');
  const files = ['02-configuracion-proyecto', '01-mapeo-crm', '03-campana-aprobacion',
    '04-importacion-consentimiento', '05-conocimiento-proyecto', '06-inventario-unidades'];
  for (const [locale, prefix, alternate] of [
    ['es', 'es/proyectos', 'en/projects'], ['en', 'en/projects', 'es/proyectos'],
  ]) {
    const url = `https://www.hecsanchez.com/${prefix}/lia/`;
    const page = readFileSync(`dist/${prefix}/lia/index.html`, 'utf8');
    assert.ok(sitemap.includes(`<loc>${url}</loc>`));
    assert.ok(page.includes(`<link rel="canonical" href="${url}"`));
    assert.ok(page.includes(`hreflang="${locale === 'es' ? 'en' : 'es'}" href="https://www.hecsanchez.com/${alternate}/lia/"`));
    assert.ok(page.includes('hreflang="x-default" href="https://www.hecsanchez.com/en/projects/lia/"'));
    assert.ok(page.includes('property="og:image" content="https://www.hecsanchez.com/projects/lia/02-configuracion-proyecto.webp"'));
    assert.ok(page.includes('name="twitter:image" content="https://www.hecsanchez.com/projects/lia/02-configuracion-proyecto.webp"'));
    assert.equal(page.includes('noindex'), false);
    const graph = JSON.parse(page.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)![1])['@graph'];
    const webPage = graph.find((node: Record<string, unknown>) => node['@type'] === 'WebPage');
    assert.equal(webPage.url, url);
    assert.equal(webPage.inLanguage, locale === 'es' ? 'es-MX' : 'en-US');
    assert.ok(webPage.name.includes('LÍA'));
    assert.match(webPage.description, locale === 'en' ? /in production.*real clients/ : /en producción.*clientes reales/);
    assert.doesNotMatch(page, /\u2013|fictional|fictitious|fictici[oa]s?|demostraci[oó]n|local demonstration|prototyp[eo]|prototipo/i);
    for (const file of files) {
      const image = resolveProjectImage(`lia/${file}.webp`);
      assert.ok(image, file);
      assert.equal(image.width, file === '01-mapeo-crm' ? 1112 : 1920);
      assert.equal(image.height, 1200);
      assert.ok(existsSync(`dist${image.src}`));
      const tag = page.match(new RegExp(`<img[^>]+src="${image.src}"[^>]*>`))?.[0];
      assert.ok(tag, file);
      assert.ok(tag.includes(`width="${image.width}"`));
      assert.ok(tag.includes(`height="${image.height}"`));
      assert.match(tag, /alt="[^"]*LÍA[^"]*"/);
    }
    const index = readFileSync(`dist/${prefix}/index.html`, 'utf8');
    assert.ok(index.includes('id="lia"'));
    assert.ok(index.includes(`href="/${prefix}/lia"`));
    const listGraph = JSON.parse(index.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)![1])['@graph'];
    const collection = listGraph.find((node: Record<string, unknown>) => node['@type'] === 'CollectionPage');
    assert.ok(collection.mainEntity.itemListElement.some((entry: { name: string; url: string }) => entry.name === 'LÍA' && entry.url === `https://www.hecsanchez.com/${prefix}/#lia`));
    const home = readFileSync(`dist/${locale}/index.html`, 'utf8');
    assert.ok(home.includes(`href="/${prefix}"`));
    assert.equal(home.includes(`href="/${prefix}/lia/"`), false);
  }
});

test('Clarisse builds bilingual case studies with approved proof, responsive assets and portfolio metadata', () => {
  const sitemap = readFileSync('dist/sitemap-0.xml', 'utf8');
  const files = ['01-mesas-overview-iniciales-1440', '02-mesas-drag-to-seat-1440',
    '03-mesas-ipad-tap-to-assign-1024', '07-imprimir-plano-pdf-a4',
    '04-invitados-rsvp-1440', '05-resumen-boda-1440', '06-cronograma-1440'];
  for (const [locale, prefix, alternate] of [['en', 'en/projects', 'es/proyectos'], ['es', 'es/proyectos', 'en/projects']]) {
    const url = `https://www.hecsanchez.com/${prefix}/clarisse/`;
    const page = readFileSync(`dist/${prefix}/clarisse/index.html`, 'utf8');
    assert.ok(sitemap.includes(`<loc>${url}</loc>`));
    assert.ok(page.includes(`<link rel="canonical" href="${url}"`));
    assert.ok(page.includes(`hreflang="${locale === 'en' ? 'es' : 'en'}" href="https://www.hecsanchez.com/${alternate}/clarisse/"`));
    assert.ok(page.includes('hreflang="x-default" href="https://www.hecsanchez.com/en/projects/clarisse/"'));
    assert.ok(page.includes(`property="og:image" content="https://www.hecsanchez.com/projects/clarisse/${files[0]}.webp"`));
    assert.ok(page.includes('href="https://holaclarisse.com"'));
    assert.ok(page.includes(locale === 'en' ? 'fictional seeded demo data in the current production code' : 'datos de demostración ficticios cargados en el código actual de producción'));
    assert.doesNotMatch(page, /\u2013|paid plans?|paying customers|revenue|FPS|planes de pago|ingresos/i);
    assert.equal(page.includes('noindex'), false);
    const graph = JSON.parse(page.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)![1])['@graph'];
    const webPage = graph.find((node: Record<string, unknown>) => node['@type'] === 'WebPage');
    assert.equal(webPage.url, url);
    assert.equal(webPage.inLanguage, locale === 'en' ? 'en-US' : 'es-MX');
    assert.match(webPage.description, locale === 'en' ? /live/ : /en producción/);
    assert.doesNotMatch(page, /\bbeta\b|early[ -]access|acceso anticipado|pre[ -]?launch|prelanzamiento|\bpilot(?:o|a)?\b/i);
    for (const file of files) {
      const image = resolveProjectImage(`clarisse/${file}.webp`, [640, 960, 1440])!;
      assert.ok(image, file);
      const tag = page.match(new RegExp(`<img[^>]+src="${image.src}"[^>]*>`))?.[0];
      assert.ok(tag, file);
      assert.ok(tag.includes(`width="${image.width}"`) && tag.includes(`height="${image.height}"`));
      assert.ok(tag.includes('srcset=') && tag.includes('sizes='));
      for (const width of [640, 960, 1440]) assert.ok(existsSync(`dist/projects/clarisse/${file}-${width}.webp`));
    }
    const index = readFileSync(`dist/${prefix}/index.html`, 'utf8');
    assert.ok(index.includes('id="clarisse"') && index.includes(`href="/${prefix}/clarisse"`));
    const agency = readFileSync(`dist/${locale}/${locale === 'en' ? 'for-agencies' : 'para-agencias'}/index.html`, 'utf8');
    for (const surface of [page, agency]) {
      assert.ok(surface.includes(locale === 'en' ? 'Product · Live' : 'Producto · En producción'));
      assert.doesNotMatch(surface, /\bbeta\b|early[ -]access|acceso anticipado|pre[ -]?launch|prelanzamiento|\bpilot(?:o|a)?\b/i);
    }
    const collection = JSON.parse(index.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)![1])['@graph']
      .find((node: Record<string, unknown>) => node['@type'] === 'CollectionPage');
    assert.ok(collection.mainEntity.itemListElement.some((entry: { name: string; url: string }) => entry.name === 'Clarisse' && entry.url === `https://www.hecsanchez.com/${prefix}/#clarisse`));
    assert.equal(readFileSync(`dist/${locale}/index.html`, 'utf8').includes(`/${prefix}/clarisse`), false);
  }
});

test('Beni builds live production copy in both languages across pages, cards and metadata', () => {
  for (const [locale, prefix] of [['en', 'en/projects'], ['es', 'es/proyectos']]) {
    const page = readFileSync(`dist/${prefix}/beni/index.html`, 'utf8');
    const index = readFileSync(`dist/${prefix}/index.html`, 'utf8');
    const agency = readFileSync(`dist/${locale}/${locale === 'en' ? 'for-agencies' : 'para-agencias'}/index.html`, 'utf8');
    const indexCard = index.match(/<article id="beni"[^>]*>.*?<\/article>/s)?.[0];
    const agencyCard = agency.match(/<a[^>]*data-agency-portfolio="beni"[^>]*>.*?<\/a>/s)?.[0];
    assert.ok(indexCard && agencyCard);
    assert.doesNotMatch(indexCard, locale === 'en' ? /Product · Live/ : /Producto · En producción/);
    for (const surface of [page, agencyCard]) {
      assert.match(surface, locale === 'en' ? /Product · Live/ : /Producto · En producción/);
      assert.match(surface, locale === 'en' ? /live loyalty platform/ : /plataforma de lealtad en producción/);
      assert.doesNotMatch(surface, /in development|under development|en desarrollo|\bbeta\b|prototyp[eo]|prototipo|unlaunched|not yet launched|early[ -]access|acceso anticipado|pre[ -]?launch|prelanzamiento|I'm building|Estoy desarrollando/i);
    }
    const graph = JSON.parse(page.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)![1])['@graph'];
    const webPage = graph.find((node: Record<string, unknown>) => node['@type'] === 'WebPage');
    assert.equal(webPage.url, `https://www.hecsanchez.com/${prefix}/beni/`);
    assert.match(webPage.description, locale === 'en' ? /live loyalty platform/ : /plataforma de lealtad en producción/);
    assert.ok(readFileSync('dist/sitemap-0.xml', 'utf8').includes(`<loc>https://www.hecsanchez.com/${prefix}/beni/</loc>`));
  }
});

test('project lists remove only maturity labels and case figures expose reviewed complete images', () => {
  const ids = ['lia', 'the-woods-crm', 'hubspot-lead-routing', 'estateflow', 'beni', 'clarisse', 'yepkey'];
  for (const [locale, prefix] of [['es', 'es/proyectos'], ['en', 'en/projects']]) {
    const index = readFileSync(`dist/${prefix}/index.html`, 'utf8');
    for (const id of ids) {
      const entry = index.match(new RegExp(`<article id="${id}"[^>]*>.*?<\\/article>`, 's'))?.[0];
      assert.ok(entry, `${prefix} ${id}`);
      assert.equal((entry.match(/<a\s/g) ?? []).length, 1, `${id} has one descriptive index link`);
      const category = entry.match(/<p class="project-type"[^>]*>(.*?)<\/p>/s)?.[1];
      assert.ok(category);
      assert.doesNotMatch(category, /En desarrollo|En producción|In development|In production|Live|·\s*$/i);
      const detail = readFileSync(`dist/${prefix}/${id}/index.html`, 'utf8');
      const figures = [...detail.matchAll(/<a[^>]+href="([^"]+)"[^>]+class="figure-detail"/g)].map(match => match[1]);
      assert.ok(figures.length, `${id} complete figures`);
      for (const image of figures) {
        assert.ok(existsSync(`dist${image}`), image);
        assert.doesNotMatch(image, /(?:the-woods-crm\/hero\.png|hubspot-lead-routing\/(?:hero|schedule)\.png|estateflow\/hero\.png|beni\/(?:hero\.jpg|dashboard\.png))$/);
      }
      if (id === 'estateflow') assert.ok(detail.includes(locale === 'es' ? 'En desarrollo' : 'In development'));
    }
  }
});

test('Worker capture remains disabled and server credentials are absent from public scripts', () => {
  const workerConfig = readFileSync('workers/signups/wrangler.jsonc', 'utf8');
  for (const flag of ['SIGNUPS_ENABLED', 'RESOURCE_ENABLED', 'NEWSLETTER_CAPTURE_ENABLED', 'QUALIFICATION_ENABLED', 'PRIVACY_REVIEWED', 'RESEND_CONTACTS_VERIFIED', 'DATA_RIGHTS_VERIFIED']) {
    assert.ok(workerConfig.includes(`"${flag}": "false"`));
  }
  assert.ok(workerConfig.includes('"VERIFIED_SENDER": "true"'));
  for (const filename of readdirSync('dist/_astro').filter(name => name.endsWith('.js'))) {
    const script = readFileSync(`dist/_astro/${filename}`, 'utf8');
    assert.equal(/SIGNUPS_SERVICE_TOKEN|SIGNUPS_ADMIN_TOKEN|RESEND_API_KEY|SIGNUPS_WORKER_URL/.test(script), false, filename);
  }
});

test('privacy routes and published kit expose correct canonicals, notice and availability metadata', () => {
  const sitemap = readFileSync('dist/sitemap-0.xml', 'utf8');
  for (const [route, alternate] of [['es/privacidad', 'en/privacy'], ['en/privacy', 'es/privacidad']]) {
    const page = readFileSync(`dist/${route}/index.html`, 'utf8');
    assert.ok(page.includes(`https://www.hecsanchez.com/${route}/`));
    assert.ok(page.includes(`https://www.hecsanchez.com/${alternate}/`));
    assert.ok(page.includes('Cloudflare D1')); assert.ok(page.includes('hi@hecsanchez.com'));
    assert.ok(sitemap.includes(`https://www.hecsanchez.com/${route}/`));
  }
  if (aiConfig.journey === 'published') {
    const landing = readFileSync('dist/es/ia/index.html', 'utf8');
    const success = readFileSync('dist/es/ia/gracias/index.html', 'utf8');
    assert.ok(landing.includes('data-enabled="true"'));
    assert.ok(landing.includes('Guía v1.1 de 10 páginas'));
    assert.ok(landing.includes('/es/privacidad/'));
    assert.equal(landing.includes('name="robots"'), false);
    assert.ok(success.includes('noindex, nofollow'));
    assert.ok(success.includes('id="access-ready" hidden'));
  }
});