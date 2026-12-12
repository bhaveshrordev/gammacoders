import { articles, byService, caseStudies, evidence, projects, published, services, site, solutions, technologies } from './content.mjs';
import { badge, button, callout, card, diagram, e, heading, heroArt, icon, list, mark, metrics, pageHero, relatedServices, section, serviceCard, slugify, tags } from './ui.mjs';
import { labDefinitions, labsPage, labPanel } from './labs.mjs';

const pathFor = (group, entry) => group + '/' + entry.slug + '.html';
const source = `<a href="${e(evidence.source)}">Source: Bhavesh Saluja’s public portfolio</a>`;
const attribution = `<p class="source-note">${e(evidence.attribution)}. ${source}</p>`;
const report = (path, title, description, render, options = {}) => ({ path, title, description, render, ...options });
const grid = (items) => `<div class="card-grid">${items.join('')}</div>`;
const mcpStages = ['User', 'AI assistant', 'MCP client', 'MCP server', 'Authorized tools'];
const mcpDetails = ['An employee requests a specific outcome.', 'The host selects a relevant capability and checks whether the action needs approval.', 'A client in the host sends a structured request to the server.', 'The server checks permissions, validates input and limits what it returns.', 'Approved connectors reach CRM records, databases, ecommerce systems, APIs or knowledge bases.'];
const process = [
  ['Discovery', 'Clarify the business problem with stakeholders. Deliver a shared statement of scope and success.'],
  ['Strategy', 'Prioritize use cases and decide what to measure. Deliver a sequenced plan.'],
  ['Architecture', 'Map data, permissions and system boundaries. Deliver a design with tradeoffs and risks.'],
  ['Development', 'Build in testable increments. Share working software and gather feedback.'],
  ['Testing', 'Check business scenarios, accessibility and failure paths. Deliver results and address regressions.'],
  ['Deployment', 'Release with monitoring and a rollback plan. Document how to operate the system.'],
  ['Continuous improvement', 'Review production behavior and feedback. Use evidence to prioritize the next changes.']
];
const externalArticles = [
  ['Rails transaction pitfalls', 'Ruby on Rails', 'https://medium.com/@salujabhavesh/mind-the-trap-common-pitfalls-in-rails-transactions-and-how-to-avoid-them-81d5dd70e9be'],
  ['Eager loading in Ruby on Rails', 'Database Optimization', 'https://medium.com/@salujabhavesh/taming-n-1-queries-understanding-and-mastering-eager-loading-in-ruby-on-rails-2cedea66ff53']
];
function workCard(url, group, item) {
  const projectVisual = group === 'projects' ? `<div class="project-art" aria-hidden="true">
    <svg viewBox="0 0 320 78" fill="none" focusable="false">
      <path d="M0 39h320M44 0v78m58-78v78m58-78v78m58-78v78m58-78v78" stroke="#34405d" stroke-dasharray="2 4"/>
      ${item.slug === 'rentola'
        ? '<path d="M22 55h42l28-34h72l21 18h50l26 20h37" stroke="#9f8fff" stroke-width="2"/><path d="M92 28v24h72V28M137 52V39h13v13" stroke="#37e5c2" stroke-width="1.5"/><circle cx="235" cy="39" r="4" fill="#37e5c2"/>'
        : '<path d="M20 56h61l23-17h41l38-20h114M104 39l36 21h94l22-15h41" stroke="#9f8fff" stroke-width="2"/><circle cx="104" cy="39" r="4" fill="#37e5c2"/><circle cx="183" cy="19" r="4" fill="#37e5c2"/>'
      }
    </svg></div>` : '';
  return card(url(pathFor(group, item)), item.category, item.title, item.summary,
    group === 'projects' ? 'code' : 'pulse', tags(item.tags) + projectVisual);
}
const articleCard = (url, item) => card(url(pathFor('insights', item)), item.category, item.title, item.description, 'layers');

function home(url) {
  const feature = ['ai-engineering','mcp-development','ai-agents','automation','rag-development','software-development'].map(byService);
  return `<section class="hero"><div class="wrap hero-grid"><div class="hero-copy">${badge('Software engineering · AI · Automation')}
    <h1>We build software.<br>We engineer<br><span>intelligence.</span></h1>
    <p>Gammacoders helps businesses transform complex challenges into intelligent, scalable and future-ready digital solutions through software engineering, AI integration and automation.</p>
    <div class="actions">${button(url('contact.html'), 'Start a Project')}${button(url('work.html'), 'Explore Our Work', true)}</div>
    </div>${heroArt()}</div></section>
    <section class="credibility"><div class="wrap credibility-grid"><p><strong>8+ years</strong><span>Founder engineering experience</span></p><p><strong>Remote-first</strong><span>Global engineering collaboration</span></p><p><strong>AI integration</strong><span>MCP, agents and automation</span></p><p><strong>Based in Indore</strong><span>Serving businesses worldwide</span></p></div></section>`
    + section(heading('Capabilities', 'What we do', 'From the first architecture decision to the workflows your team runs every day.') +
      `<div class="card-grid bento">${feature.map((item) => serviceCard(url, item)).join('')}</div>
      <details class="service-more"><summary>Explore six more services</summary>${grid(services.filter((item) => !feature.includes(item)).map((item) => serviceCard(url, item)))}</details>`)
    + section(heading('Founder experience', 'Engineering that delivers real results', 'Measured outcomes reported by Bhavesh Saluja from previous professional engagements.') +
      metrics(['ops','upload','memory','api','query','processing','legacy']) + attribution, 'section-raised')
    + section(heading('Model Context Protocol', 'Connecting AI with your business', 'Give assistants access to specific capabilities through scoped permissions, audit trails, and human approvals.') +
      diagram('An example request', mcpStages, mcpDetails) + `<div class="actions">${button(url('services/mcp-development.html'), 'Explore MCP Development')}</div>`)
    + section(heading('Founder portfolio', 'Featured work', 'Selected prior projects and engineering engagements from the founder’s public portfolio.') +
      grid(published(projects).map((item) => workCard(url, 'projects', item))) + `<div class="actions">${button(url('work.html'), 'Browse Work', true)}${button(url('case-studies.html'), 'Read Case Studies', true)}</div>`, 'section-raised')
    + section(heading('Gamma Labs', 'Explore the technology behind intelligent systems', 'Try seven browser-based demonstrations, from document retrieval to architecture and automation economics.') +
      grid(labDefinitions.map(([id, title, description, kind]) => card(url('playground.html#' + id), 'Interactive demo', title, description, kind))) +
      `<div class="actions">${button(url('playground.html'), 'Enter Gamma Labs')}</div>`)
    + section(heading('Delivery process', 'How we work') + diagram('Select a stage', process.map(([name]) => name), process.map(([, copy]) => copy)), 'section-raised')
    + section(heading('Technology ecosystem', 'Tools for the problem at hand') +
      `<div class="tech-grid">${technologies.map(([label, used, options]) => `<details><summary>${e(label)}</summary><p><strong>Founder portfolio:</strong> ${e(used)}</p><p><strong>Additional options to evaluate:</strong> ${e(options)}</p></details>`).join('')}</div>`)
    + section(heading('Why Gammacoders', 'Engineering decisions tied to business outcomes') +
      grid([
        ['code','Practical architecture','Define system boundaries, tests and ownership so teams can maintain what ships.'],
        ['shield','Controlled access','Review access, approvals and operational risks at the design stage.'],
        ['pulse','Measurable improvements','Set a baseline, verify changes against it and monitor behavior after release.']
      ].map(([kind, title, copy]) => `<article class="card"><span class="icon-tile">${icon(kind)}</span><h3>${title}</h3><p>${copy}</p></article>`)), 'section-raised')
    + section(founder(url))
    + section(heading('Insights', 'Engineering notes') + grid(articles.slice(0, 3).map((item) => articleCard(url, item))) +
      `<div class="actions">${button(url('insights.html'), 'All Insights', true)}</div>`, 'section-raised')
    + callout(url);
}

function founder(url) {
  return `<div class="founder"><div class="founder-mark" aria-hidden="true">${mark}<span>BS</span></div>
    <div>${heading('Founder', 'Bhavesh Saluja', 'A software engineer based in Indore with 8+ years of professional experience spanning Rails, full-stack development, technical leadership and collaboration with international teams. His public portfolio also documents AI integrations, MCP development, RAG, automation and application performance work.')}
    <div class="actions">${button(site.portfolio, 'Founder Portfolio', true)}${button(url('about.html'), 'About Gammacoders', true)}</div></div></div>`;
}

function servicePage(url, item) {
  const stages = item.stages.split('|');
  const explanations = {
    'mcp-development': mcpDetails.slice(1).concat('Connectors mediate access to approved CRM, reporting, order and project records.'),
    'ai-engineering': ['Start with an employee’s question.', 'Represent the question so a retrieval system can match it against source material.', 'Search documents the requester is allowed to access.', 'Select passages to supply to the model.', 'Compose an answer using the supplied evidence.', 'Return the answer and references or indicate that evidence is insufficient.'],
    automation: ['Receive a message, file, scheduled event or webhook.', 'Validate required fields and record the trigger.', 'Extract data or classify the request.', 'Apply business rules to select the next action.', 'Pause for staff review when policy requires it.', 'Run the authorized operation and record its result.', 'Return a record, draft or notification.']
  };
  const specialty = {
    'mcp-development': 'mcp', 'ai-engineering': 'rag', 'rag-development': 'rag',
    'ai-agents': 'agents', automation: 'workflow', performance: 'database'
  }[item.slug];
  return pageHero(item.group, item.title, item.description, `<div class="actions">${button(url('contact.html?service=' + item.slug), 'Discuss This Service')}</div>`)
    + section(`<div class="split"><div>${heading('The challenge', item.challenge)}<p>${e(item.offering)}</p></div>
      <div class="card"><span class="icon-tile">${icon(item.icon)}</span><h3>Key capabilities</h3>${list(item.capabilities.split(','))}<h3>Relevant technologies</h3>${tags(item.technologies.split(','))}</div></div>`)
    + section(heading('Service architecture', 'How this can work') +
      diagram('Representative implementation', stages, explanations[item.slug] ?? stages.map((stage, index) => {
        if (index === 0) return item.challenge;
        if (index === stages.length - 1) return item.approach;
        return 'Scope this part of the system against the capabilities and business requirements described above.';
      })) + `<div class="reading"><h3>Implementation approach</h3><p>${e(item.approach)}</p><h3>Expected business benefit</h3><p>${e(benefits[item.slug])}</p></div>`, 'section-raised')
    + (specialty ? section(heading('Interactive example', 'Try the workflow') + labPanel(specialty, item.slug)) : '')
    + section(heading('Frequently asked questions', 'Planning your engagement') + `<div class="reading faq"><details><summary>${e(item.question)}</summary><p>${e(item.answer)}</p></details>
      <details><summary>What should we bring to discovery?</summary><p>Bring one priority workflow, known system or data constraints, and a way to tell whether the change has helped.</p></details></div>`)
    + relatedServices(url, [item.relatedOne, item.relatedTwo]) + callout(url);
}

const benefits = {
  'ai-engineering':'Reduce repetitive interpretation and route uncertain results to a reviewer.',
  'mcp-development':'Give assistants a consistent way to request business capabilities while retaining control over access.',
  'ai-agents':'Make multi-step tasks observable and give operators clear points to intervene.',
  'rag-development':'Find relevant knowledge faster and make generated answers easier to review.',
  'software-development':'Replace fragmented workflows with software designed around how the business operates.',
  'ruby-on-rails':'Improve application maintainability and make releases more predictable.',
  'saas-development':'Validate assumptions with customers before investing in more product scope.',
  'automation':'Reduce manual handoffs and give teams a trackable exception process.',
  'api-integrations':'Reduce duplicate entry and keep connected systems aligned.',
  'cloud-devops':'Make releases easier to repeat, observe and roll back.',
  'performance':'Improve response times and manage resource use under representative loads.',
  'consulting':'Give stakeholders an evidence-based sequence for engineering investment.'
};

function solutionPage(url, item) {
  return pageHero('Industry solutions', item.title, item.description) + section(`<div class="split"><div>${heading('Business challenges', item.challenge)}<p>${e(item.example)}</p></div>
    <div class="card"><h3>Expected business benefit</h3><p>${e(item.benefit)}</p></div></div>`
    + diagram('Illustrative workflow', item.stages.split('|'), ['Start with a business event.', 'Check information and permissions.', 'Process the request according to the agreed rules.', item.benefit]))
    + relatedServices(url, [item.relatedOne, item.relatedTwo, item.relatedThree]) + callout(url);
}

function collection(items, groups) {
  return `<div data-component="filter"><div class="filter-controls" hidden><label>Search<input type="search" data-search placeholder="Title, topic or technology"></label>
    <label>Category<select data-category><option value="">All categories</option>${groups.map((group) => `<option>${e(group)}</option>`).join('')}</select></label></div>
    <p data-count role="status" class="source-note"></p><div class="card-grid">${items.map(([category, html]) => `<div class="result-card" data-item data-group="${e(category)}">${html}</div>`).join('')}</div>
    <p data-empty hidden>No results match this search. Try another keyword or category.</p></div>`;
}

function workListing(url, isCase) {
  const group = isCase ? 'case-studies' : 'projects';
  const items = published(isCase ? caseStudies : projects);
  return pageHero('Founder portfolio', isCase ? 'Case Studies' : 'Our Work', isCase
    ? 'An evidence-backed look at engineering problems and outcomes from the founder’s prior professional work.'
    : 'Selected engineering engagements from Bhavesh Saluja’s career, presented with his role and the available public evidence.')
    + section(heading('Browse the portfolio', isCase ? 'Engineering case studies' : 'Selected engagements')
      + collection(items.map((item) => [item.category, workCard(url, group, item)]), [...new Set(items.map((item) => item.category))]) + attribution
      + `<div class="actions">${button(url(isCase ? 'work.html' : 'case-studies.html'), isCase ? 'Browse Projects' : 'Browse Case Studies', true)}</div>`);
}

function workDetail(url, item, isCase) {
  return pageHero('Founder professional experience', item.title, item.summary, tags([item.industry, ...item.tags]))
    + section(`<div class="reading"><h2>Engineering contribution</h2><p>${e(item.contribution)}</p>${attribution}</div>`
      + (isCase ? diagram('Simplified architecture', item.architecture.split('|'), item.architecture.split('|').map(() => 'Illustration derived from the publicly described implementation.')) : ''))
    + (isCase ? section(heading('Reported outcomes', 'Measured impact') + metrics(item.claimIds) + attribution, 'section-raised') + relatedServices(url, [item.service])
      : section(heading('Related founder work', 'Explore another engagement') + grid(published(projects).filter((entry) => entry !== item).map((entry) => workCard(url, 'projects', entry)))))
    + callout(url);
}

function insightList(url) {
  const entries = [...articles.map((item) => [item.category, articleCard(url, item)]),
    ...externalArticles.map(([title, category, target]) => [category, card(target, category, title, 'Previously published by Bhavesh Saluja on Medium.', 'code')])];
  return pageHero('Technical writing', 'Insights', 'Practical notes on AI engineering, automation, Rails and system architecture.')
    + section(heading('Article library', 'Explore the latest writing') + collection(entries, [...new Set(entries.map(([category]) => category))]));
}

function insightDetail(url, item) {
  const minutes = Math.max(1, Math.ceil(item.sections.flat().join(' ').split(/\s+/).length / 200));
  return pageHero(item.category, item.title, item.description, `<p class="source-note">Gammacoders editorial · ${minutes} min read</p>`)
    + section(`<div class="article-layout"><nav class="card toc" aria-label="On this page"><h2>On this page</h2><ul>${item.sections.map(([name]) =>
      `<li><a href="#${slugify(name)}">${e(name)}</a></li>`).join('')}</ul></nav><article class="reading">${item.sections.map(([name, copy], index) =>
        `<h2 id="${slugify(name)}">${e(name)}</h2><p>${e(copy)}</p>${item.slug === 'n-plus-one-queries' && index === 1 ? '<pre><code><span class="code-name">Order</span>.includes(<span class="code-value">:customer</span>).limit(<span class="code-value">100</span>)</code></pre>' : ''}`).join('')}
      ${item.source ? `<p><a href="${e(item.source)}">Read the technical source</a></p>` : ''}
      <div class="actions" data-component="share" hidden><button type="button" class="button button-outline">Share or Copy Link</button><p role="status"></p><input type="url" aria-label="Article address" readonly hidden></div></article></div>`)
    + section(heading('Read next', 'Related insights') + grid(articles.filter((entry) => entry !== item).slice(0, 3).map((entry) => articleCard(url, entry))), 'section-raised');
}

function about(url) {
  return pageHero('About Gammacoders', 'Engineering the intelligent future.', 'A founder-led software engineering and technology consulting company in Indore, Madhya Pradesh, serving businesses remotely.')
    + section(`<div class="split"><div>${heading('Our mission', 'Make intelligent technology useful') }<p>To help businesses unlock the power of intelligent technology through thoughtful engineering, reliable software and meaningful automation.</p></div>
      <div>${heading('Our vision', 'Build long-term technology partnerships')}<p>To become a trusted global technology partner for businesses building the intelligent future.</p></div></div>`)
    + section(heading('Engineering philosophy', 'How we make decisions') + list(['Engineering excellence through review and testing','Innovation with a clear business purpose','Transparent decisions and communication','Continuous learning and long-term thinking','Customer-focused problem-solving']), 'section-raised')
    + section(founder(url)) + callout(url);
}

const projectFields = [
  ['name','Full name','text','name',true], ['email','Email address','email','email',true],
  ['company','Company name','text','organization',false], ['country','Country','text','country-name',false]
];
function contact() {
  return pageHero('Start a project', 'Discuss your project', 'Create a brief for a software, AI or automation project. Direct submission is currently unavailable.')
    + section(`<div class="split contact-layout"><div>${heading('Project inquiry', 'Tell us what you need', 'Fill in the required details, then generate a summary you can copy. The form keeps your input on this page.')}
      <div class="card"><span class="icon-tile">${icon('shield')}</span><h3>How this works</h3><p>The summary is generated in your browser. Copy it into a document or share it through a channel you choose.</p></div></div>
      <div><noscript><p>Enable JavaScript to generate a copyable brief locally.</p></noscript>
      <form class="form-grid card" data-component="inquiry" hidden>
        ${projectFields.map(([name, label, type, auto, required]) => `<label>${label}${required ? ' (required)' : ''}<input name="${name}" type="${type}" autocomplete="${auto}" maxlength="${type === 'email' ? 254 : 120}"${required ? ' required' : ''}></label>`).join('')}
        <label class="wide">Service of interest (required)<select name="service" required><option value="">Select a service</option>${services.map((item) => `<option value="${item.slug}">${e(item.title)}</option>`).join('')}<option value="unsure">Help me choose</option></select></label>
        <label class="wide">Project description (required)<textarea name="description" rows="5" minlength="15" maxlength="4000" required placeholder="What challenge are you trying to solve?"></textarea></label>
        <label>Estimated budget<input name="budget" type="text" maxlength="100" placeholder="Include currency if known"></label>
        <label>Expected timeline<input name="timeline" type="text" maxlength="100" placeholder="e.g. Within three months"></label>
        <div class="actions wide"><button type="submit" class="button">Generate Project Brief</button><button type="reset" class="button button-outline">Reset</button></div>
        <p class="wide" role="status" data-status></p>
        <div class="wide" data-summary hidden><label>Your project brief<textarea rows="10" readonly data-brief></textarea></label><button class="button button-outline" type="button" data-copy>Copy Brief</button></div>
      </form></div></div>`);
}

function legal(title, paragraphs) {
  return pageHero('Gammacoders', title, 'Draft for owner review.') + section(`<div class="reading">${paragraphs.map(([name, copy]) => `<h2>${e(name)}</h2><p>${e(copy)}</p>`).join('')}</div>`);
}

export const pages = [
  report('index.html', 'AI & Software Engineering', 'Founder-led software engineering, AI integration, MCP development and business automation from Indore, India.', home, { label: 'Home' }),
  report('services.html', 'Services', 'Explore AI engineering, MCP development, software delivery, automation, cloud and consulting services.', (url) =>
    pageHero('Capabilities', 'Engineering services', 'Build products, connect systems, and bring AI into workflows with clear technical and business goals.')
    + section(heading('Service directory', 'Find the expertise you need') + grid(services.map((item) => serviceCard(url, item)))) + callout(url), { label: 'Services' }),
  ...services.map((item) => report(pathFor('services', item), item.title, item.description, (url) => servicePage(url, item), { parent: 'services.html', type: 'Service', lab: true })),
  report('solutions.html', 'Solutions', 'Software, AI and automation approaches for startups, ecommerce, healthcare technology and business operations.', (url) =>
    pageHero('Industry solutions', 'Solutions for how you work', 'Explore how thoughtful software and automation can help with common industry workflows.')
    + section(heading('Solution directory', 'Explore by industry') + grid(solutions.map((item) => card(url(pathFor('solutions', item)), 'Industry solution', item.title, item.description, 'layers')))) + callout(url)),
  ...solutions.map((item) => report(pathFor('solutions', item), item.title, item.description, (url) => solutionPage(url, item), { parent: 'solutions.html' })),
  report('work.html', 'Our Work', 'Browse prior engineering engagements from the public founder portfolio.', (url) => workListing(url, false)),
  ...published(projects).map((item) => report(pathFor('projects', item), item.title, item.summary, (url) => workDetail(url, item, false), { parent: 'work.html' })),
  report('case-studies.html', 'Case Studies', 'Review founder engineering outcomes across Rails, databases, APIs and background processing.', (url) => workListing(url, true)),
  ...published(caseStudies).map((item) => report(pathFor('case-studies', item), item.title, item.summary, (url) => workDetail(url, item, true), { parent: 'case-studies.html' })),
  report('insights.html', 'Insights', 'Technical notes on Model Context Protocol, RAG, agent workflows, architecture and Rails.', insightList),
  ...articles.map((item) => report(pathFor('insights', item), item.title, item.description, (url) => insightDetail(url, item), { parent: 'insights.html', type: 'Article' })),
  report('playground.html', 'Gamma Labs', 'Explore seven interactive, browser-based simulations about intelligent systems and software engineering.', labsPage, { lab: true }),
  report('about.html', 'About Us', 'Learn about Gammacoders and its founder, software engineer Bhavesh Saluja.', about),
  report('contact.html', 'Contact', 'Generate and copy a Gammacoders project inquiry brief for AI, automation or software engineering.', contact),
  report('privacy-policy.html', 'Privacy Policy', 'Draft describing how the Gammacoders static website handles visitor information.', () => legal('Privacy Policy', [
    ['Project inquiry fields','The form processes the values in the browser to generate a text brief. The site code does not send the brief or save the fields to browser storage. Copying a brief puts it on the device clipboard.'],
    ['Website hosting and external links','The chosen hosting provider may process routine request logs. External websites apply their own privacy practices.'],
    ['Local demonstrations','Gamma Labs uses synthetic example data. Enter sample text rather than confidential information.']
  ]), { noindex: true }),
  report('terms.html', 'Terms of Service', 'Draft terms for use of the Gammacoders corporate website.', () => legal('Terms of Service', [
    ['Using the website','The website provides company information and educational examples.'],
    ['Experiments and estimates','Gamma Labs demonstrations and calculator outputs are illustrative. Validate assumptions before using them in business planning.'],
    ['Project engagements','Project scope, responsibilities and deliverables are agreed separately for each engagement. Generating an inquiry brief does not create an agreement.']
  ]), { noindex: true }),
  report('404.html', 'Page Not Found', 'Return to the Gammacoders homepage or browse available services.', (url) =>
    pageHero('404', 'This page could not be found.', 'The address may have changed. Find the information you need through the homepage or service directory.',
      `<div class="actions">${button(url('index.html'), 'Back to Home')}${button(url('services.html'), 'Browse Services', true)}</div>`), { noindex: true })
];
