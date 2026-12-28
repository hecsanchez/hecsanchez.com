/** Vercel Routing Middleware; Astro remains a static build. */
export const config = { runtime: 'nodejs', matcher: ['/'] };

type Preference = { language: string; quality: number; order: number };

export function preferredLocale(header: string | null): 'es' | 'en' {
  const preferences: Preference[] = [];
  for (const [order, part] of (header ?? '').split(',').entries()) {
    const match = part.trim().match(/^(\*|[a-z]{1,8}(?:-[a-z0-9]{1,8})*)(?:\s*;\s*q\s*=\s*(0(?:\.\d{0,3})?|1(?:\.0{0,3})?))?$/i);
    if (!match) continue;
    preferences.push({ language: match[1].toLowerCase().split('-')[0], quality: match[2] === undefined ? 1 : Number(match[2]), order });
  }
  const strongest = (items: Preference[]) => items.sort((a, b) => b.quality - a.quality || a.order - b.order)[0];
  const wildcard = strongest(preferences.filter(item => item.language === '*'));
  const candidates = (['en', 'es'] as const).map(locale => {
    // An explicit language weight (including q=0) takes precedence over '*'.
    const preference = strongest(preferences.filter(item => item.language === locale)) ?? wildcard;
    return { locale, quality: preference?.quality ?? 0, order: preference?.order ?? Infinity };
  }).filter(item => item.quality > 0).sort((a, b) => b.quality - a.quality || a.order - b.order);
  return candidates[0]?.locale ?? 'en';
}

export default function middleware(request: Request) {
  const url = new URL(request.url);
  // Vercel also includes /index in its compiled '/' matcher. Leave that alias,
  // explicit locale paths and non-navigation methods to the existing routing.
  if (url.pathname !== '/' || !['GET', 'HEAD'].includes(request.method)) return;
  const locale = preferredLocale(request.headers.get('accept-language'));
  return new Response(null, {
    status: 307,
    headers: {
      Location: `/${locale}/${url.search}`,
      Vary: 'Accept-Language',
      'Cache-Control': 'private, no-store',
    },
  });
}