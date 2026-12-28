import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
const [filename, pattern] = process.argv.slice(2);
let fetches = 0;
globalThis.fetch = async () => { fetches++; throw Error('Locale routing must not call a provider.'); };
const { default: middleware } = await import(pathToFileURL(filename).href);
const matcher = new RegExp(pattern);
assert(matcher.test('/'));
for (const path of ['/es/', '/en/', '/es/contacto/', '/api/subscribe', '/_astro/site.css', '/robots.txt', '/sitemap-index.xml']) assert(!matcher.test(path), path);
for (const [header, expected] of [['es-MX', 'es'], ['en-US', 'en'], ['es;q=0.2,en;q=0.9', 'en'], ['en;q=0.2,es;q=0.9', 'es'], ['', 'en']]) {
  const response = middleware(new Request('https://www.hecsanchez.com/?x=1&x=2&encoded=%2Fes%2F', { headers: { 'Accept-Language': header } }));
  assert(response instanceof Response);
  assert.equal(response.status, 307);
  assert.equal(response.headers.get('Location'), `/${expected}/?x=1&x=2&encoded=%2Fes%2F`);
  assert.equal(response.headers.get('Vary'), 'Accept-Language');
  assert.equal(response.headers.get('Cache-Control'), 'private, no-store');
  assert.equal(await response.text(), '');
}
assert.equal(middleware(new Request('https://www.hecsanchez.com/index')), undefined);
assert.equal(fetches, 0);
console.log('Packaged root Routing Middleware: Node 24 Web API, weighted locales, query, cache and emitted route boundaries pass.');