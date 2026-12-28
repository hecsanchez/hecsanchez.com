import { test } from 'node:test';
import assert from 'node:assert/strict';
import middleware, { preferredLocale } from '../middleware.ts';

const cases: Array<[string | null, 'es' | 'en']> = [
  [null, 'en'], ['', 'en'], ['fr-FR', 'en'], ['*', 'en'],
  ['es-MX', 'es'], ['es-ES,es;q=0.9', 'es'], ['ES-mx', 'es'], ['en-US,en;q=0.9', 'en'],
  ['es;q=0.4,en;q=0.9', 'en'], ['en;q=0.4,es;q=0.9', 'es'],
  ['en;q=0.8,es;q=0.8', 'en'], ['es;q=0.8,en;q=0.8', 'es'],
  ['es;q=0.9,en', 'en'], ['en;q=0.9,es', 'es'],
  ['fr-FR,es;q=0.8,en;q=0.6', 'es'], ['fr-FR,en;q=0.8,es;q=0.6', 'en'],
  ['es;q=0,en;q=0.2', 'en'], ['en;q=0,es;q=0.2', 'es'], ['es;q=0', 'en'],
  ['es;q=0,*;q=1', 'en'], ['en;q=0,*;q=1', 'es'],
  ['*;q=1,es;q=0.5', 'en'], ['*;q=1,en;q=0.5', 'es'],
  ['*;q=0,es;q=0.5', 'es'], ['*;q=0', 'en'], ['en;q=0,es;q=0', 'en'],
  ['es;q=0.123,en;q=0.122', 'es'], [' es-MX ; Q = 0.800 , en-US ; q=0.700 ', 'es'],
  ['es;q=1.1,en;q=0.5', 'en'], ['es;q=-1,en;q=0.5', 'en'],
  ['es;q=NaN,en;q=0.5', 'en'], ['es;q=0.9999,en;q=0.5', 'en'],
  ['es;q=bogus', 'en'], ['esoteric', 'en'], ['x-es', 'en'],
  ['en;q=0.3,es;q=0.8,en;q=0.9', 'en'],
];
for (const [header, expected] of cases) test(`root locale ${JSON.stringify(header)} → ${expected}`, () => {
  assert.equal(preferredLocale(header), expected);
});

test('navigation returns a temporary empty redirect with non-cacheable negotiated headers', async () => {
  for (const method of ['GET', 'HEAD']) {
    const response = middleware(new Request('https://www.hecsanchez.com/', { method, headers: { 'Accept-Language': 'es-MX' } }))!;
    assert.equal(response.status, 307);
    assert.equal(response.headers.get('Location'), '/es/');
    assert.equal(response.headers.get('Vary'), 'Accept-Language');
    assert.equal(response.headers.get('Cache-Control'), 'private, no-store');
    assert.equal(response.headers.get('Set-Cookie'), null);
    assert.equal(await response.text(), '');
  }
});

test('query encoding, duplicates, empty values and campaign parameters survive without choosing a destination', () => {
  const query = '?utm_source=review&x=1&x=2&space=uno%20dos&plus=uno+dos&encoded=%2fes%2f%3Fa%3D1&empty=&flag&next=https%3A%2F%2Fexample.invalid%2F';
  for (const [language, locale] of [['es-MX', 'es'], ['en-US', 'en']]) {
    const response = middleware(new Request('https://www.hecsanchez.com/' + query, { headers: { 'Accept-Language': language } }))!;
    assert.equal(response.headers.get('Location'), `/${locale}/${query}`);
  }
});

test('locale paths, aliases, files, APIs and non-navigation methods bypass the middleware', () => {
  for (const path of ['/es/', '/en/', '/es/contacto/', '/en/services/', '/api/subscribe', '/_astro/site.css', '/robots.txt', '/sitemap.xml', '/index', '/index.html']) {
    assert.equal(middleware(new Request('https://www.hecsanchez.com' + path, { headers: { 'Accept-Language': 'es' } })), undefined, path);
  }
  for (const method of ['POST', 'PUT', 'DELETE', 'OPTIONS']) assert.equal(middleware(new Request('https://www.hecsanchez.com/', { method })), undefined);
});

test('crawler user agents and synthetic cookies do not override language preferences', () => {
  for (const agent of ['Mozilla/5.0', 'Googlebot/2.1', 'bingbot/2.0', 'OAI-SearchBot/1.3']) {
    for (const language of [null, 'es-MX', 'en-US']) {
      const headers = new Headers({ 'User-Agent': agent, Cookie: 'locale=es; lang=en; NEXT_LOCALE=es' });
      if (language) headers.set('Accept-Language', language);
      const response = middleware(new Request('https://www.hecsanchez.com/', { headers }))!;
      assert.equal(response.headers.get('Location'), language === 'es-MX' ? '/es/' : '/en/');
    }
  }
});