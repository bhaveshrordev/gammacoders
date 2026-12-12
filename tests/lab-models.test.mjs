import assert from 'node:assert/strict';
import test from 'node:test';
import { validateContent } from '../scripts/content.mjs';
import { href } from '../scripts/ui.mjs';
import { benchmark, calculateROI, retrieve, simulateTool, tools } from '../src/assets/js/lab-models.js';

test('validate the content corpus and evidence references', validateContent);

test('asset and navigation links stay relative across route depths', () => {
  assert.equal(href('index.html', 'assets/css/main.css'), 'assets/css/main.css');
  assert.equal(href('services/mcp-development.html', 'contact.html?service=mcp-development'), '../contact.html?service=mcp-development');
});

test('RAG retrieval ranks the strongest sample source and handles empty matches', () => {
  const [top] = retrieve('How many days of annual leave?');
  assert.equal(top.title, 'Annual leave policy');
  assert.equal(top.score, 1);
  assert.deepEqual(retrieve('The what?'), []);
  assert.deepEqual(retrieve('Martian gardening'), []);
});

test('synthetic MCP tools validate input and authorization and produce deterministic responses', () => {
  for (const [name, tool] of Object.entries(tools)) {
    const output = simulateTool(name, tool.example, 'Manager');
    assert.equal(output.request.params.arguments[tool.key], tool.example);
    assert.equal(output.response.result.content[0].type, 'text');
  }
  assert.equal(simulateTool('report_generate', '2026-13', 'Manager').response.error.code, -32602);
  assert.equal(simulateTool('invoice_list', 'C-104', 'Reader').status, 'Authorization denied.');
  assert.equal(simulateTool('customer_get', 'C-104', 'Guest').status, 'Authorization denied.');
});

test('ROI follows the brief formulas and handles zero, negative and missing payback inputs', () => {
  const base = { employees: 5, hours: 6, percent: 50, rate: 40, cost: 200, initial: 2400 };
  assert.deepEqual(calculateROI(base), { weekly: 15, monthly: 65, gross: 2600, net: 2400, annual: 28800, payback: 1 });
  assert.equal(calculateROI({ ...base, initial: 0 }).payback, 0);
  assert.equal(calculateROI({ ...base, initial: null }).payback, null);
  assert.equal(calculateROI({ ...base, percent: 0 }).net, -200);
  assert.equal(calculateROI({ ...base, employees: 0 }).payback, null);
  assert.equal(calculateROI({ ...base, percent: 100 }).weekly, 30);
  assert.equal(calculateROI({ ...base, cost: 2600 }).payback, null);
});

test('benchmark tracks the baseline and shows 2 queries with eager loading', () => {
  assert.deepEqual(benchmark({}), { queries: 101, time: 680, memory: 256, improvement: 0 });
  assert.equal(benchmark({ eager: true }).queries, 2);
  assert.ok(benchmark({ eager: true, index: true, cache: true, jobs: true }).time < benchmark({ eager: true }).time);
});
