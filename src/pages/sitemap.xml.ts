import { site } from '../site';
import { getWorks } from '../lib/works';

const pages = ['/', '/instruments/', '/works/', '/photography/', '/photography/santur/', '/film/', '/about/', '/shop/', '/work-with-me/', '/live/', '/press-kit/', '/copyright-and-privacy/'];

export async function GET() {
  const paths = [...pages, ...(await getWorks()).map((w) => `/works/${w.id}/`)];
  const at = (p: string) => new URL(p, site.url).href;
  const urls = paths.flatMap((p) => {
    const both = `<xhtml:link rel="alternate" hreflang="en" href="${at(p)}"/><xhtml:link rel="alternate" hreflang="tr" href="${at(`/tr${p}`)}"/>`;
    return [p, `/tr${p}`].map((x) => `<url><loc>${at(x)}</loc>${both}</url>`);
  });
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
}
