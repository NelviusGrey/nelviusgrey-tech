/** Check the actual HTML and headers a search crawler receives, without JavaScript. */
import { writeFile } from 'node:fs/promises';

const site = (process.argv[2] ?? 'https://www.nelviusgreytech.com.ng').replace(/\/$/, '');
const headers = { 'user-agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' };
const get = async (url) => {
  const response = await fetch(url, { headers, signal: AbortSignal.timeout(30000) });
  return { response, text: await response.text() };
};
const robots = await get(`${site}/robots.txt`);
const map = await get(`${site}/sitemap.xml`);
const issues = [];
if (!robots.response.ok || /Disallow:\s*\/\s*$/mi.test(robots.text)) issues.push('robots.txt blocks the site or is unavailable');
if (!robots.text.includes('/sitemap.xml')) issues.push('robots.txt does not advertise the sitemap');
if (!map.response.ok) issues.push('sitemap is unavailable');
const urls = [...map.text.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].replaceAll('&amp;', '&'));
if (!urls.length) issues.push('sitemap has no URLs');
const pages = [];
const titles = new Set();
const descriptions = new Set();
for (let start = 0; start < urls.length; start += 4) {
  const batch = await Promise.all(urls.slice(start, start + 4).map(async (url) => {
    try {
      const { response, text } = await get(url);
      const head = text.match(/<head[\s\S]*?<\/head>/i)?.[0] ?? '';
      const title = head.match(/<title>(.*?)<\/title>/i)?.[1] ?? '';
      const tags = [...head.matchAll(/<(meta|link)\b[^>]*>/gi)].map((m) => m[0]);
      const attr = (tag, name) => tag.match(new RegExp(`\\b${name}=["']([^"']*)["']`, 'i'))?.[1];
      const description = attr(tags.find((t) => attr(t, 'name') === 'description') ?? '', 'content');
      const canonical = attr(tags.find((t) => attr(t, 'rel') === 'canonical') ?? '', 'href');
      const noindex = tags.some((t) => /^(robots|googlebot)$/i.test(attr(t, 'name') ?? '') && /noindex|none/i.test(attr(t, 'content') ?? '')) || /noindex|none/i.test(response.headers.get('x-robots-tag') ?? '');
      const h1s = [...text.matchAll(/<h1(?:\s[^>]*)?>/gi)].length;
      const schemas = [...text.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
      for (const schema of schemas) { try { JSON.parse(schema[1]); } catch { issues.push(`${url}: invalid structured data`); } }
      const links = [...text.matchAll(/<a\b[^>]*href=["']([^"']*)["']/gi)].map((m) => { try { return new URL(m[1].replaceAll('&amp;', '&'), url).href.split('#')[0]; } catch { return ''; } });
      const errors = [];
      if (response.status !== 200) errors.push(`HTTP ${response.status}`);
      if (response.url.replace(/\/$/, '') !== url.replace(/\/$/, '')) errors.push(`sitemap URL redirects to ${response.url}`);
      if (!title) errors.push('missing title');
      if (!description) errors.push('missing description');
      if (canonical?.replace(/\/$/, '') !== url.replace(/\/$/, '')) errors.push(`canonical mismatch: ${canonical}`);
      if (noindex) errors.push('noindex directive');
      if (h1s !== 1) errors.push(`${h1s} H1 headings`);
      return { url, status: response.status, title, description, canonical, h1s, schemas: schemas.length, errors, links };
    } catch (error) { return { url, errors: [error.message], links: [] }; }
  }));
  for (const page of batch) {
    issues.push(...page.errors.map((error) => `${page.url}: ${error}`));
    if (page.title && titles.has(page.title)) issues.push(`${page.url}: duplicate title`);
    if (page.description && descriptions.has(page.description)) issues.push(`${page.url}: duplicate description`);
    titles.add(page.title); descriptions.add(page.description); pages.push(page);
  }
}
const linked = new Set(pages.flatMap((p) => p.links).map((url) => url.replace(/\/$/, '')));
const orphaned = urls.filter((url) => !linked.has(url.replace(/\/$/, '')));
issues.push(...orphaned.map((url) => `${url}: no ordinary internal HTML link found`));
for (const page of pages) delete page.links;
const report = { site, checkedAt: new Date().toISOString(), publicPages: pages.length, robotsStatus: robots.response.status, sitemapStatus: map.response.status, issues, pages };
if (process.argv[3]) await writeFile(process.argv[3], JSON.stringify(report, null, 2));
console.log(JSON.stringify({ site, publicPages: pages.length, issues }, null, 2));
if (issues.length) process.exitCode = 1;
