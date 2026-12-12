import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const output = resolve(process.env.OUTPUT_DIR || 'dist');
const decode = (html) => html.replaceAll('&amp;', '&').replaceAll('&#39;', "'").replaceAll('&quot;', '"');
async function walk(folder, prefix = '') {
  const entries = await readdir(folder, { withFileTypes: true });
  const paths = await Promise.all(entries.map(async (entry) => {
    const path = prefix + entry.name;
    return entry.isDirectory() ? walk(join(folder, entry.name), path + '/') : path;
  }));
  return paths.flat();
}

const files = new Set(await walk(output));
const paths = [...files].filter((path) => path.endsWith('.html'));
const html = new Map(await Promise.all(paths.map(async (path) => [path, await readFile(join(output, path), 'utf8')])));
const canonical = (page) => decode(page.match(/<link rel="canonical" href="([^"]+)"/)[1]);
const root = new URL(canonical(html.get('index.html')));
const listed = [];
const titles = new Set();
let linkCount = 0;
for (const [path, page] of html) {
  const address = new URL(canonical(page));
  assert.equal(address.href, new URL(path === 'index.html' ? '' : path, root).href, path);
  assert.equal([...page.matchAll(/<h1[\s>]/g)].length, 1, path + ' h1 count');
  assert.match(page, /<main id="main"/);
  const title = page.match(/<title>([^<]+)<\/title>/)?.[1];
  assert.ok(title && !titles.has(title), path + ' unique title');
  titles.add(title);
  assert.match(page, /<meta name="description" content="[^"]+"/);
  if (!page.includes('name="robots" content="noindex"')) listed.push(address.href);
  for (const match of page.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g)) {
    assert.equal(JSON.parse(match[1])['@context'], 'https://schema.org');
  }
  const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(new Set(ids).size, ids.length, path + ' duplicate ID');
  for (const match of page.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const destination = new URL(decode(match[1]), new URL(path, root));
    if (destination.origin !== root.origin) continue;
    assert.ok(destination.pathname.startsWith(root.pathname), path + ' incorrect base path: ' + destination.href);
    const relative = destination.pathname.slice(root.pathname.length) || 'index.html';
    assert.ok(files.has(relative), path + ' missing ' + relative);
    if (destination.hash && html.has(relative)) {
      assert.ok(html.get(relative).includes('id="' + decodeURIComponent(destination.hash.slice(1)) + '"'), path + ' invalid fragment: ' + destination.href);
    }
    linkCount++;
  }
}
const sitemap = await readFile(join(output, 'sitemap.xml'), 'utf8');
assert.deepEqual([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => decode(match[1])).sort(), listed.sort());
const robots = await readFile(join(output, 'robots.txt'), 'utf8');
assert.ok(robots.includes(new URL('sitemap.xml', root).href));
assert.ok(files.has('assets/logos/social.png'));
for (const file of files) {
  if (!file.endsWith('.css') && !file.endsWith('.js')) continue;
  const content = await readFile(join(output, file), 'utf8');
  for (const [, css, js] of content.matchAll(/url\(["']?(\.\.?\/[^)"']+)|from\s+['"](\.\.?\/[^'"]+)/g)) {
    const ref = css ?? js;
    assert.ok(files.has(new URL(ref, 'https://example.com/' + file).pathname.slice(1)), file + ' missing ' + ref);
  }
}
console.log('Checked ' + paths.length + ' pages, ' + linkCount + ' internal references, sitemap and metadata.');
