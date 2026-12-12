import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { site, validateContent } from './content.mjs';
import { pages } from './pages.mjs';
import { e, footer, header, href } from './ui.mjs';

const project = fileURLToPath(new URL('..', import.meta.url));
const output = resolve(project, process.env.OUTPUT_DIR || 'dist');
const production = process.argv.includes('--production');
if (production && !process.env.SITE_URL) throw new Error('Set SITE_URL to build for production.');
const root = new URL(process.env.SITE_URL || 'http://localhost:8000/');
if (!['http:', 'https:'].includes(root.protocol) || root.search || root.hash || root.username || root.password ||
  (production && (root.hostname === 'localhost' || /^127\./.test(root.hostname)))) {
  throw new Error('SITE_URL must be a public HTTP(S) URL for a production build, with an optional path.');
}
root.pathname = root.pathname.replace(/\/?$/, '/');
const absolute = (path) => new URL(path === 'index.html' ? '' : path, root).href;
const json = (value) => JSON.stringify(value).replaceAll('<', '\\u003c');
const manifest = resolve(output, '.generated-pages.json');
const organization = { '@type': 'Organization', '@id': absolute('index.html') + '#organization', name: site.name,
  url: absolute('index.html'), logo: absolute('assets/logos/symbol.svg'),
  founder: { '@type': 'Person', name: site.founder, url: site.portfolio } };

function ancestry(page) {
  if (page.path === 'index.html' || page.path === '404.html') return [];
  const paths = ['index.html', ...(page.parent ? [page.parent] : []), page.path];
  return paths.map((path) => pages.find((item) => item.path === path));
}

function render(page) {
  const url = page.path === '404.html' ? (path) => root.pathname + path : (path) => href(page.path, path);
  const crumbs = ancestry(page);
  const canonical = absolute(page.path);
  const title = page.title + ' | Gammacoders';
  const content = page.render(url);
  const structured = [];
  if (page.path === 'index.html') structured.push(organization, { '@type': 'WebSite', name: site.name, url: canonical,
    publisher: { '@id': organization['@id'] } });
  if (page.type === 'Service') structured.push({ '@type': 'Service', name: page.title, description: page.description,
    url: canonical, provider: organization });
  if (page.type === 'Article') structured.push({ '@type': 'Article', headline: page.title, description: page.description,
    url: canonical, author: organization, image: absolute('assets/logos/social.png') });
  if (crumbs.length && !page.noindex) structured.push({ '@type': 'BreadcrumbList', itemListElement: crumbs.map((item, index) =>
    ({ '@type': 'ListItem', position: index + 1, name: item.label ?? item.title, item: absolute(item.path) })) });
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#080D19">
  <title>${e(title)}</title>
  <meta name="description" content="${e(page.description)}">
  ${page.noindex ? '<meta name="robots" content="noindex">' : ''}
  <link rel="canonical" href="${e(canonical)}">
  <meta property="og:type" content="${page.type === 'Article' ? 'article' : 'website'}">
  <meta property="og:title" content="${e(title)}">
  <meta property="og:description" content="${e(page.description)}">
  <meta property="og:url" content="${e(canonical)}">
  <meta property="og:image" content="${e(absolute('assets/logos/social.png'))}">
  <meta property="og:image:alt" content="Gammacoders. Engineering the intelligent future.">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" type="image/svg+xml" href="${url('assets/logos/symbol.svg')}">
  <link rel="preload" href="${url('assets/fonts/space-grotesk.woff2')}" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="${url('assets/css/tokens.css')}">
  <link rel="stylesheet" href="${url('assets/css/main.css')}">
  ${structured.length ? `<script type="application/ld+json">${json({ '@context': 'https://schema.org', '@graph': structured })}</script>` : ''}
  <script type="module" src="${url('assets/js/main.js')}"></script>
  ${page.lab && content.includes('data-component="lab"') ? `<script type="module" src="${url('assets/js/labs.js')}"></script>` : ''}
</head>
<body>
${header(url, page.path, page.parent)}
${crumbs.length ? `<nav class="breadcrumb" aria-label="Breadcrumb"><ol class="wrap">${crumbs.map((item) =>
  item === page ? `<li aria-current="page">${e(item.label ?? item.title)}</li>` :
    `<li><a href="${url(item.path)}">${e(item.label ?? item.title)}</a></li>`).join('')}</ol></nav>` : ''}
<main id="main" tabindex="-1">${content}</main>
${footer(url)}
</body>
</html>
`.replace(/[ \t]+$/gm, '');
}

validateContent();
if (new Set(pages.map(({ path }) => path)).size !== pages.length) throw new Error('Duplicate generated route.');
await mkdir(output, { recursive: true });
const previous = await readFile(manifest, 'utf8').then(JSON.parse).catch((error) => {
  if (error.code === 'ENOENT') return [];
  throw error;
});
await cp(resolve(project, 'src/assets'), resolve(output, 'assets'), { recursive: true });
for (const page of pages) {
  const path = resolve(output, page.path);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, render(page));
}
const current = pages.map(({ path }) => path);
for (const stale of previous.filter((path) => !current.includes(path) && /^(?:[a-z-]+\/)?[a-z0-9-]+\.html$/.test(path))) {
  await rm(resolve(output, stale), { force: true });
}
await writeFile(manifest, JSON.stringify(current, null, 2) + '\n');
await writeFile(resolve(output, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  pages.filter((page) => !page.noindex).map((page) => '  <url><loc>' + e(absolute(page.path)) + '</loc></url>').join('\n') + '\n</urlset>\n');
await writeFile(resolve(output, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: ' + absolute('sitemap.xml') + '\n');
console.log('Generated ' + pages.length + ' pages for ' + root.href + ' in ' + output);
