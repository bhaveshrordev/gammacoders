import { site, services, evidence, byService } from './content.mjs';

export const escape = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);
export const e = escape;
export const slugify = (label) => label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const href = (from, to) => {
  const depth = from.split('/').length - 1;
  return '../'.repeat(depth) + to;
};
export const nav = [
  ['Home', 'index.html'], ['Services', 'services.html'], ['Solutions', 'solutions.html'],
  ['Our Work', 'work.html'], ['Case Studies', 'case-studies.html'], ['Gamma Labs', 'playground.html'],
  ['Insights', 'insights.html'], ['About Us', 'about.html']
];
const groupOrder = ['AI and intelligence', 'Software engineering', 'Automation and integration', 'Infrastructure and consulting'];
const iconPaths = {
  language: '<path d="M12 2v5m0 10v5M2 12h5m10 0h5M5 5l3 3m8 8 3 3M19 5l-3 3m-8 8-3 3"/><circle cx="12" cy="12" r="5"/>',
  network: '<rect x="8" y="8" width="8" height="8" rx="2"/><path d="M12 8V4m0 12v4M8 12H4m12 0h4"/><circle cx="12" cy="3" r="1"/><circle cx="12" cy="21" r="1"/><circle cx="3" cy="12" r="1"/><circle cx="21" cy="12" r="1"/>',
  agents: '<rect x="8" y="3" width="8" height="5" rx="1"/><rect x="2" y="16" width="7" height="5" rx="1"/><rect x="15" y="16" width="7" height="5" rx="1"/><path d="M12 8v4m-7 4v-4h14v4"/>',
  search: '<circle cx="10" cy="10" r="6"/><path d="m14.5 14.5 6 6M7 10h6m-3-3v6"/>',
  code: '<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-3-15-2 18"/>',
  layers: '<path d="m12 3 10 5-10 5L2 8l10-5Zm-10 9 10 5 10-5M2 16l10 5 10-5"/>',
  flow: '<rect x="2" y="3" width="7" height="5" rx="1"/><rect x="15" y="16" width="7" height="5" rx="1"/><path d="M6 8v8a2 2 0 0 0 2 2h7M15 6h7m-3-3v6"/>',
  cloud: '<path d="M6 18a4 4 0 1 1 .3-8 6 6 0 0 1 11.5 1.5A3.3 3.3 0 1 1 20 18H6Z"/>',
  pulse: '<path d="M2 13h5l3-7 4 13 3-6h5"/>',
  database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>',
  shield: '<path d="m12 2 8 4v6c0 5-4 8-8 10-4-2-8-5-8-10V6l8-4Z"/><path d="m8 12 3 3 5-6"/>',
  calculator: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M8 6h8M8 11h1m6 0h1m-8 4h1m6 0h1m-8 4h1m6 0h1"/>',
};
export const icon = (kind, size = 24) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[kind] ?? iconPaths.layers}</svg>`;
export const mark = `<svg width="33" height="33" viewBox="0 0 36 36" fill="none" aria-hidden="true"><path d="M6 4h24l6 7v14l-6 7H6l-6-7V11Z" fill="#7964F2" fill-opacity=".16"/><path d="m10 13-5 5 5 5m16-10 5 5-5 5M12 10h13m-9 0v16" stroke="#BEB2FF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="16" cy="26" r="2" fill="#37E5C2"/></svg>`;
const brand = (url) => `<a class="brand" href="${url('index.html')}" aria-label="Gammacoders home">${mark}<span>Gamma<span>coders</span></span></a>`;
export const button = (url, label, secondary = false) => `<a class="button${secondary ? ' button-outline' : ''}" href="${e(url)}">${e(label)}</a>`;
export const badge = (label) => `<span class="eyebrow">${e(label)}</span>`;
export const tags = (items) => `<ul class="tags">${items.map((item) => `<li>${e(item.trim())}</li>`).join('')}</ul>`;
export const heading = (label, title, copy = '') => `<div class="section-heading">${badge(label)}<h2>${e(title)}</h2>${copy ? `<p>${e(copy)}</p>` : ''}</div>`;
export const section = (content, variant = '') => `<section class="section ${variant}"><div class="wrap">${content}</div></section>`;
export const pageHero = (label, title, description, extra = '') => `<section class="page-hero"><div class="wrap">${badge(label)}<h1>${e(title)}</h1><p>${e(description)}</p>${extra}</div></section>`;
export const list = (items) => `<ul class="checklist">${items.map((item) => `<li>${e(item.trim())}</li>`).join('')}</ul>`;
export const card = (url, label, title, copy, kind, extra = '') => `<article class="card"><span class="icon-tile">${icon(kind)}</span><p class="eyebrow">${e(label)}</p><h3><a href="${e(url)}">${e(title)}</a></h3><p>${e(copy)}</p>${extra}</article>`;
export const serviceCard = (url, service) => card(url('services/' + service.slug + '.html'), service.group, service.title,
  service.description, service.icon, tags(service.technologies.split(',').slice(0, 3)));
export const callout = (url, title = 'Let’s engineer something extraordinary.') => section(`<div class="cta-panel">
  ${badge('Start a project')}<h2>${e(title)}</h2>
  <p>Tell us what you’re building, integrating, or automating. We’ll help turn it into a practical engineering brief.</p>
  ${button(url('contact.html'), 'Discuss Your Project')}
</div>`);

export function header(url, current, parent) {
  const links = nav.map(([label, target]) => {
    const active = current === target || parent === target;
    const link = `<a${active ? ' class="active"' : ''} href="${url(target)}"${current === target ? ' aria-current="page"' : ''}>${label}</a>`;
    if (target !== 'services.html') return `<li>${link}</li>`;
    return `<li class="services-nav">${link}<details class="mega"><summary aria-label="Explore service categories" title="Service categories"><span aria-hidden="true"></span></summary>
      <div class="mega-panel">${groupOrder.map((group) => `<div><p class="eyebrow">${group}</p><ul>${services.filter((service) => service.group === group).map((service) =>
        `<li><a href="${url('services/' + service.slug + '.html')}">${e(service.title)}</a></li>`).join('')}</ul></div>`).join('')}</div></details></li>`;
  }).join('');
  return `<a class="skip-link" href="#main">Skip to content</a><header class="site-header">
    <div class="wrap header-row">${brand(url)}
    <button type="button" class="nav-toggle" data-nav-toggle aria-expanded="true" aria-controls="primary-nav" hidden>Menu</button>
    <nav id="primary-nav" aria-label="Primary"><ul class="nav-links">${links}</ul></nav>
    <div class="header-cta">${button(url('contact.html'), 'Start a Project')}</div></div></header>`;
}

export function footer(url) {
  return `<footer class="site-footer"><div class="wrap">
    <div class="footer-grid"><div>${brand(url)}<p>${e(site.tagline)}<br>Founder-led engineering from Indore, India.</p></div>
    <div><h2>Explore</h2><ul>${nav.slice(1, 5).map(([label, path]) => `<li><a href="${url(path)}">${label}</a></li>`).join('')}</ul></div>
    <div><h2>Company</h2><ul>${[...nav.slice(5), ['Contact', 'contact.html']].map(([label, path]) =>
      `<li><a href="${url(path)}">${label}</a></li>`).join('')}</ul></div>
    <div><h2>Founder</h2><ul><li><a href="${e(site.portfolio)}">Public portfolio</a></li>${site.social.map(([label, address]) =>
      `<li><a href="${e(address)}">${e(label)}</a></li>`).join('')}</ul></div></div>
    <div class="footer-bottom"><small>© ${new Date().getFullYear()} Gammacoders</small><a href="${url('privacy-policy.html')}">Privacy Policy</a><a href="${url('terms.html')}">Terms of Service</a></div>
    </div></footer>`;
}

export function diagram(title, stages, explanations = []) {
  return `<div class="diagram" data-component="diagram"><p class="eyebrow">${e(title)}</p>
    <ol class="diagram-track">${stages.map((stage, index) => `<li><button type="button" data-stage="${index}" aria-pressed="${index === 0}">${icon(['layers','flow','network','shield','database','pulse','code'][index % 7], 21)}<span>${e(stage)}</span></button></li>`).join('')}</ol>
    <div class="diagram-details">${stages.map((stage, index) => `<p data-stage-detail="${index}"><strong>${e(stage)}</strong> ${e(explanations[index] ?? 'This stage is part of the representative architecture illustrated above.')}</p>`).join('')}</div>
  </div>`;
}

export function metrics(ids) {
  return `<div class="metric-grid">${ids.map((id) => {
    const [value, label] = evidence.claims[id];
    return `<article class="metric"><strong>${e(value)}</strong><p>${e(label)}</p></article>`;
  }).join('')}</div>`;
}

export function relatedServices(url, slugs) {
  return section(heading('Explore further', 'Related services') + `<div class="card-grid">${slugs.map((slug) => serviceCard(url, byService(slug))).join('')}</div>`);
}

export function heroArt() {
  return `<div class="hero-art" role="img" aria-label="An architecture illustration showing AI models, business APIs, data stores, applications, AI agents and workflows connected through a central MCP server">
    <div class="art-bar"><span><i></i> SYSTEM ARCHITECTURE</span><span>AI INTEGRATION</span></div>
    <svg class="art-map" viewBox="0 0 520 345" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <pattern id="grid" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" stroke="#283450" stroke-opacity=".6"/></pattern>
        <radialGradient id="aura"><stop stop-color="#5644A2" stop-opacity=".38"/><stop offset="1" stop-color="#101827" stop-opacity="0"/></radialGradient>
        <linearGradient id="core" x2="1" y2="1"><stop stop-color="#29274E"/><stop offset="1" stop-color="#161D33"/></linearGradient>
      </defs>
      <path d="M0 0h520v345H0Z" fill="url(#grid)"/><ellipse cx="260" cy="172" rx="238" ry="168" fill="url(#aura)"/>
      <g stroke="#394465" stroke-dasharray="3 6"><circle cx="260" cy="172" r="102"/><circle cx="260" cy="172" r="124"/></g>
      <g stroke="#63618C"><path d="M138 85h46l38 63M382 85h-46l-38 63M138 172h82m80 0h82M138 259h46l38-63m160 63h-46l-38-63"/></g>
      <g class="art-signals" stroke="#8D7AFF" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="12 110"><path d="M138 85h46l38 63M382 85h-46l-38 63M138 172h82m162 0h-82M138 259h46l38-63m160 63h-46l-38-63"/></g>
      <rect x="212" y="124" width="96" height="96" rx="19" fill="url(#core)" stroke="#8572F8" stroke-width="1.5"/>
      <g transform="translate(244 141)" stroke="#C8BCFF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m6 7-5 6 5 6m20-12 5 6-5 6M9 3h15m-10 0v21"/><circle cx="14" cy="25" r="2" fill="#37E5C2" stroke="none"/></g>
      <text x="260" y="194" text-anchor="middle" class="art-core-label">MCP SERVER</text>
      ${[
        [16,64,'AI MODELS','language'], [16,151,'BUSINESS APIs','code'], [16,238,'DATA STORES','database'],
        [382,64,'AI AGENTS','agents'], [382,151,'APPLICATIONS','layers'], [382,238,'WORKFLOWS','flow']
      ].map(([x,y,label,kind]) => `<g transform="translate(${x} ${y})"><rect width="122" height="42" rx="7" fill="#151E30" stroke="#374564"/>
      <svg x="10" y="13" width="16" height="16" viewBox="0 0 24 24" stroke="#9D8AFB" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${iconPaths[kind]}</svg>
      <text x="32" y="25" class="art-node-label">${label}</text></g>`).join('')}
      <g fill="#37E5C2"><circle cx="138" cy="172" r="3"/><circle cx="382" cy="172" r="3"/></g>
    </svg>
    <div class="art-footer"><span><i></i> Authorized connections</span><span>Illustrative architecture</span></div>
  </div>`;
}
