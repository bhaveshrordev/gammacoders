import { e, heading, icon, pageHero, section } from './ui.mjs';

export const labDefinitions = [
  ['rag','RAG Explorer','Search sample documents and inspect the evidence behind an example answer.','search'],
  ['mcp','MCP Inspector','Inspect tool schemas and see what a simulated server permits.','network'],
  ['workflow','AI Workflow Simulator','Step through validation, approval, retries and execution.','flow'],
  ['agents','AI Agent Simulator','Follow four agent roles from research through reporting.','agents'],
  ['database','Database Optimization Lab','Compare query counts and illustrative timing as optimizations change.','database'],
  ['roi','Automation ROI Calculator','Estimate hours saved, operating costs and payback.','calculator'],
  ['architecture','Architecture Explorer','Compare five system designs and explore their components.','layers']
];

const options = (items) => items.map((item) => `<option>${e(item)}</option>`).join('');
const button = (label, attrs = '') => `<button class="button" ${attrs}>${label}</button>`;
const reset = '<button class="button button-outline" type="reset">Reset</button>';
const form = (fields, label) => `<form class="form-grid">${fields}<div class="actions wide">${button(label, 'type="submit"')}${reset}</div></form>`;
const result = '<div class="lab-result" data-result role="status">Choose inputs to begin.</div>';
const field = (name, label, attrs = '') => `<label>${label}<input name="${name}" ${attrs}></label>`;
const select = (name, label, items) => `<label>${label}<select name="${name}">${options(items)}</select></label>`;
const numeric = (name, label, value, max, fraction = false, optional = false) => field(name, label,
  `type="number" min="0" max="${max}" step="${fraction ? '.01' : '1'}" ${value === '' ? '' : `value="${value}"`} ${optional ? '' : 'required'}`);
const resetLocal = '<button class="button button-outline" type="button" data-reset>Reset</button>';
const checks = (values) => `<div data-controls><fieldset class="lab-checks"><legend>Optimization strategies</legend>${values.map(([name, title]) =>
  `<label><input name="${name}" type="checkbox">${title}</label>`).join('')}</fieldset><div class="actions">${resetLocal}</div></div>`;

const panels = {
  rag: () => '<p class="source-note">Uses keyword matching over fictional policy documents. Try “How many days of annual leave?”</p>'
    + form(`<label class="wide">Question<input name="question" type="text" required maxlength="300" value="How many days of annual leave?"></label>`, 'Retrieve Passages') + result,
  mcp: () => '<p class="source-note">Simulated MCP interaction with synthetic records. Try C-104 for a customer or O-301 for an order.</p>'
    + form(select('tool', 'Tool', ['customer_get','order_get','invoice_list','report_generate','document_search'])
      + select('role', 'Simulated permission', ['Reader','Manager','Guest'])
      + field('parameter', 'Parameter value', 'type="text" required maxlength="120" value="C-104"')
      + '<p data-tool-help class="source-note"></p><div class="wide"><h4>Input schema</h4><pre data-schema></pre></div>', 'Run Simulated Tool')
    + '<p data-result role="status" class="source-note">Choose a tool to begin.</p><div class="split"><div><h4>Example request</h4><pre data-request>Waiting for input.</pre></div><div><h4>Example response</h4><pre data-response>Waiting for input.</pre></div></div>',
  workflow: () => '<p class="source-note">Runs a fixed sequence using synthetic input. The approval path pauses until you decide.</p>'
    + form(select('scenario', 'Scenario', ['Lead qualification','Invoice processing','Customer support','Email classification','Automated reporting'])
      + select('path', 'Execution path', ['Standard','Retry once','Needs approval','Validation failure']), 'Run Workflow')
    + '<div class="actions" data-approval hidden><button class="button" type="button" data-decision="approve">Approve</button><button class="button button-outline" type="button" data-decision="reject">Reject</button></div>'
    + result + '<ol data-log class="run-log"></ol>',
  agents: () => '<p class="source-note">Sample agents follow predefined actions. Their tool calls and results use fictional data.</p>'
    + form(select('scenario', 'Task', ['Summarize customer feedback','Prepare monthly order report','Review onboarding notes']), 'Run Simulated Agents')
    + result + '<ol data-log class="run-log"></ol>',
  database: () => '<p class="source-note">Benchmark illustration for 100 records. Values model one teaching example.</p>'
    + checks([['eager','Eager loading'],['index','Indexing'],['cache','Caching'],['jobs','Background jobs']])
    + '<div class="lab-result" data-result role="status">Baseline: 101 database queries.</div>',
  roi: () => '<p class="source-note">Results are illustrative estimates. Currency selection changes display only.</p>'
    + form(numeric('employees','Employees involved',5,100000) + numeric('hours','Weekly hours per employee',6,168,true)
      + numeric('rate','Hourly cost',40,1000000,true) + numeric('percent','Estimated automation (%)',50,100,true)
      + numeric('cost','Monthly operating cost',200,100000000,true) + numeric('initial','Implementation cost (optional)','',100000000,true,true)
      + select('currency','Currency',['INR','USD','GBP','EUR']), 'Calculate Estimate') + result,
  architecture: () => '<div class="form-grid" data-controls>' + select('design','Architecture',['Monolithic architecture','Modular monolith','Microservices','Event-driven architecture','Background processing'])
    + `<div class="actions">${resetLocal}</div></div>` + result
};

export function labPanel(id, scope = '') {
  const [, title, description, kind] = labDefinitions.find(([candidate]) => candidate === id);
  const anchor = scope ? scope + '-' + id : id;
  return `<article class="lab-panel" id="${anchor}" data-component="lab" data-lab="${id}">
    <header class="lab-heading"><span class="icon-tile">${icon(kind)}</span><div><h3>${title}</h3><p>${description}</p></div></header>
    <noscript><p>Enable JavaScript to explore this demonstration.</p></noscript>
    <div class="lab-body" data-lab-body hidden>${panels[id]()}</div></article>`;
}

export function labsPage() {
  return pageHero('Interactive engineering', 'Gamma Labs', 'Where engineering concepts come to life. Explore these seven demonstrations using synthetic data in your browser.')
    + section(`<nav class="lab-nav" aria-label="Gamma Labs demonstrations">${labDefinitions.map(([id, title]) => `<a href="#${id}">${title}</a>`).join('')}</nav>
      ${heading('Engineering playground', 'Choose a demonstration')}<div class="lab-stack">${labDefinitions.map(([id]) => labPanel(id)).join('')}</div>`);
}
