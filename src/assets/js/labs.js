import { architectures, benchmark, calculateROI, retrieve, simulateTool, tools } from './lab-models.js';

function node(tag, value, className = '') {
  const element = document.createElement(tag);
  element.textContent = value;
  if (className) element.className = className;
  return element;
}
const get = (root, name) => root.querySelector('[data-' + name + ']');
const record = (form) => Object.fromEntries(new FormData(form));
const pretty = (data) => JSON.stringify(data, null, 2);
const quantity = new Intl.NumberFormat('en', { maximumFractionDigits: 2 }).format;
const atReset = (form, fn) => form.addEventListener('reset', () => queueMicrotask(fn));

function renderMetrics(result, entries, comparison) {
  const list = node('dl', '', 'lab-metrics');
  for (const [label, value] of entries) {
    const item = node('div', '');
    item.append(node('dt', label), node('dd', value));
    list.append(item);
  }
  result.replaceChildren(list);
  if (comparison) {
    const [label, value, max] = comparison;
    const meter = node('meter', '');
    meter.min = 0;
    meter.max = max;
    meter.value = value;
    meter.setAttribute('aria-label', label);
    result.append(node('p', label), meter);
  }
}

function rag(form, result) {
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const matches = retrieve(record(form).question);
    if (!matches.length) {
      result.textContent = 'No sample passage matched. Try “annual leave”, “travel receipts” or “application access”.';
      return;
    }
    result.replaceChildren(node('h4', 'Simulated grounded answer'), node('p', matches[0].text + ' [1]'));
    const list = node('ol', '', 'run-log');
    matches.forEach(({ title, text, score, matched }) => {
      const item = node('li', '');
      item.append(node('strong', title), node('p', text), node('small', `${Math.round(score * 100)}% keyword coverage · ${matched.join(', ')}`));
      list.append(item);
    });
    result.append(node('h4', 'Retrieved sources'), list);
  });
  atReset(form, () => { result.textContent = 'Choose inputs to begin.'; });
}

function mcp(form, result, root) {
  const toolSelect = form.elements.tool;
  const parameter = form.elements.parameter;
  const request = get(root, 'request');
  const response = get(root, 'response');
  function syncTool() {
    const { key, pattern, example, detail } = tools[toolSelect.value];
    parameter.value = example;
    get(root, 'tool-help').textContent = detail;
    get(root, 'schema').textContent = pretty({ type: 'object', properties: { [key]: { type: 'string', pattern } }, required: [key] });
    request.textContent = response.textContent = 'Waiting for input.';
    result.textContent = 'Ready to simulate ' + toolSelect.value + '.';
  }
  toolSelect.addEventListener('change', syncTool);
  atReset(form, syncTool);
  syncTool();
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const output = simulateTool(toolSelect.value, parameter.value.trim(), form.elements.role.value);
    request.textContent = pretty(output.request);
    response.textContent = pretty(output.response);
    result.textContent = output.status;
  });
}

const workflowData = {
  'Lead qualification': ['Inquiry L-101: requests pricing for a trial','Classified as a trial inquiry','Route to customer onboarding','Created a draft follow-up for L-101'],
  'Invoice processing': ['Invoice I-802: 120 USD from Example Studio','Extracted supplier and amount','Match against purchase order PO-41','Created a reviewed invoice draft'],
  'Customer support': ['Ticket T-77: customer requests order status','Detected an order-status question','Look up synthetic order O-301','Drafted a reply with shipment status'],
  'Email classification': ['Email E-12: asks how to update billing','Assigned the billing category','Route to the finance queue','Recorded a routing label on E-12'],
  'Automated reporting': ['Scheduled monthly report for sample orders','Aggregated 18 fictional orders','Generate monthly summary','Created a draft orders report']
};
const agentData = {
  'Summarize customer feedback': ['feedback_list → 3 sample records','Grouped records into onboarding and billing themes','Checked all themes against the records','Draft prepared with two themes and three references'],
  'Prepare monthly order report': ['order_list → 18 sample records','Grouped orders by shipment status','Checked totals against sample inputs','Draft prepared with order counts'],
  'Review onboarding notes': ['document_search → 2 sample notes','Extracted setup steps and common questions','Checked that both notes were represented','Draft prepared with an onboarding checklist']
};
function sequence(form, result, root, isAgent) {
  const log = get(root, 'log');
  const approval = get(root, 'approval');
  const submit = form.querySelector('[type="submit"]');
  let run = 0;
  let answer;
  function append(stage, output) {
    const item = node('li', '');
    item.append(node('strong', stage), node('p', output));
    log.append(item);
  }
  function clear() {
    run++;
    submit.disabled = false;
    log.replaceChildren();
    if (approval) approval.hidden = true;
    answer?.('cancel');
    answer = undefined;
    result.textContent = 'Choose inputs to begin.';
  }
  approval?.addEventListener('click', (event) => {
    const decision = event.target.closest('[data-decision]')?.dataset.decision;
    if (decision) answer?.(decision);
  });
  atReset(form, clear);
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clear();
    const current = run;
    const { scenario, path } = record(form);
    submit.disabled = true;
    const pause = () => new Promise((resolve) => setTimeout(resolve,
      matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 250));
    async function step(stage, output) {
      await pause();
      if (current !== run) return false;
      result.textContent = 'Running: ' + stage;
      append(stage, output);
      return true;
    }
    function finish(message) {
      if (current !== run) return;
      result.textContent = message;
      submit.disabled = false;
    }
    if (isAgent) {
      const agents = ['Research Agent','Data Processing Agent','Validation Agent','Reporting Agent'];
      for (const [index, output] of agentData[scenario].entries()) {
        if (!await step(agents[index], output)) return;
      }
      finish('Simulation complete. All four tasks finished.');
      return;
    }
    const [input, classified, decision, output] = workflowData[scenario];
    if (!await step('Trigger', input)) return;
    if (path === 'Validation failure') {
      if (await step('Validation', 'Missing a required example reference. No operation ran.')) finish('Stopped at validation.');
      return;
    }
    if (!await step('Validation', 'Required fields are present.')) return;
    if (path === 'Retry once' && !await step('Retry', 'Simulated timeout. Retrying the processing step once.')) return;
    if (!await step('AI processing', classified) || !await step('Decision', decision)) return;
    if (path === 'Needs approval') {
      result.textContent = 'Paused for human approval.';
      approval.hidden = false;
      const choice = await new Promise((resolve) => { answer = resolve; });
      if (current !== run) return;
      approval.hidden = true;
      answer = undefined;
      append('Approval', choice === 'approve' ? 'Approved by the reviewer.' : 'Rejected by the reviewer.');
      if (choice !== 'approve') return finish('Stopped. The reviewer rejected the operation.');
    } else if (!await step('Approval', 'This scenario does not require approval.')) return;
    if (!await step('Execution', 'Ran the selected synthetic operation.') || !await step('Output', output)) return;
    finish('Simulation complete.');
  });
}

function database(form, result) {
  const checkboxes = [...form.querySelectorAll('input[type="checkbox"]')];
  const update = () => {
    const { queries, time, memory, improvement } = benchmark(Object.fromEntries(checkboxes.map(({ name, checked }) => [name, checked])));
    renderMetrics(result, [['DB queries', queries], ['Execution time', time + ' ms'], ['Memory', memory + ' MB'],
      ['Relative improvement', improvement + '% less time']], ['Illustrative time vs. 680 ms baseline', time, 680]);
  };
  form.addEventListener('change', update);
  get(form, 'reset').addEventListener('click', () => {
    checkboxes.forEach((checkbox) => { checkbox.checked = false; });
    update();
  });
  update();
}

function roi(form, result) {
  function update() {
    const input = record(form);
    const values = Object.fromEntries(['employees','hours','percent','rate','cost','initial'].map((key) => [key, input[key] === '' ? null : Number(input[key])]));
    const { weekly, monthly, gross, net, annual, payback } = calculateROI(values);
    const money = new Intl.NumberFormat('en', { style: 'currency', currency: input.currency }).format;
    renderMetrics(result, [['Weekly hours saved', quantity(weekly)], ['Monthly hours saved', quantity(monthly)],
      ['Gross monthly savings', money(gross)], ['Net monthly savings', money(net)], ['Annual net savings', money(annual)],
      ['Payback', values.initial === null ? 'Enter implementation cost' : payback === null ? 'No positive net savings' : quantity(payback) + (payback === 1 ? ' month' : ' months')]],
    gross > 0 ? ['Operating cost as a share of gross savings (up to 100%)', Math.min(values.cost, gross), gross] : null);
  }
  form.addEventListener('submit', (event) => { event.preventDefault(); update(); });
  form.addEventListener('input', () => {
    if (form.matches(':valid')) update();
    else result.textContent = 'Enter valid values to calculate an estimate.';
  });
  atReset(form, update);
  update();
}

function architecture(form, result) {
  const select = form.querySelector('select');
  function update() {
    const [stages, advantages, limitations, operations, fit] = architectures[select.value];
    renderMetrics(result, [['Advantages', advantages], ['Limitations', limitations], ['Operational considerations', operations], ['Good fit', fit]]);
    const flow = node('ol', '', 'diagram-track arch-track');
    const detail = node('p', '');
    const components = stages.split('|');
    const explain = ['This component starts the request or publishes the event.',
      'This boundary coordinates processing for the chosen design.', operations];
    components.forEach((stage, index) => {
      const item = node('li', '');
      const control = node('button', stage);
      control.type = 'button';
      control.setAttribute('aria-pressed', String(index === 0));
      control.addEventListener('click', () => {
        detail.textContent = stage + ' — ' + (index === components.length - 1
          ? 'This component stores information or receives the resulting output.' : explain[index]);
        for (const button of flow.querySelectorAll('button')) button.setAttribute('aria-pressed', String(button === control));
      });
      item.append(control);
      flow.append(item);
    });
    detail.textContent = components[0] + ' — ' + explain[0];
    result.prepend(flow, detail);
  }
  form.addEventListener('change', update);
  get(form, 'reset').addEventListener('click', () => {
    select.selectedIndex = 0;
    update();
  });
  update();
}

export function initLab(root) {
  const kind = root.dataset.lab;
  const form = root.querySelector('form, [data-controls]');
  const result = get(root, 'result');
  const handlers = { rag, mcp, database, roi, architecture,
    workflow: (form, result, root) => sequence(form, result, root, false),
    agents: (form, result, root) => sequence(form, result, root, true) };
  handlers[kind](form, result, root);
  get(root, 'lab-body').hidden = false;
}

document.querySelectorAll('[data-component="lab"]').forEach(initLab);
