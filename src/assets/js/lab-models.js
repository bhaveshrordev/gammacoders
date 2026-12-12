const documents = [
  { title: 'Annual leave policy', text: 'Full-time staff receive 24 days of annual leave per year. Request leave through the staff portal two weeks before the planned absence.' },
  { title: 'Travel expense policy', text: 'Submit travel receipts within 30 days. Manager approval is required for travel expenses above 250 units.' },
  { title: 'Remote work handbook', text: 'Remote staff share their working hours with their team and record any temporary work location with operations.' },
  { title: 'IT access guide', text: 'Request new application access through the help desk. The system owner reviews and approves access requests.' },
  { title: 'Invoice approval procedure', text: 'Accounts staff match invoice amounts and supplier references against approved purchase orders before payment.' }
];
const stopWords = new Set('a an and are can do for how i in is many me of on or the to what when where who'.split(' '));
export const words = (value) => [...new Set((value.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter((word) => !stopWords.has(word)))];

export function retrieve(question) {
  const terms = words(question);
  if (!terms.length) return [];
  return documents.map((document) => {
    const termsInDocument = new Set(words(document.title + ' ' + document.text));
    const matched = terms.filter((term) => termsInDocument.has(term));
    return { ...document, matched, score: matched.length / terms.length };
  }).filter((item) => item.score > 0).sort((a, b) => b.score - a.score).slice(0, 3);
}

export const tools = {
  customer_get: { key: 'customerId', pattern: '^C-\\d{3}$', detail: 'Retrieve one customer by ID (C-104).', example: 'C-104' },
  order_get: { key: 'orderId', pattern: '^O-\\d{3}$', detail: 'Look up an order by ID (O-301).', example: 'O-301' },
  invoice_list: { key: 'customerId', pattern: '^C-\\d{3}$', detail: 'List invoice details for a customer. Requires Manager permission.', example: 'C-104', manager: true },
  report_generate: { key: 'month', pattern: '^\\d{4}-(0[1-9]|1[0-2])$', detail: 'Generate a sample monthly report (YYYY-MM). Requires Manager permission.', example: '2026-12', manager: true },
  document_search: { key: 'query', pattern: '^.{3,120}$', detail: 'Find fictional policy documents using at least three characters.', example: 'travel expenses' }
};
const sampleResults = {
  customer_get: (value) => value === 'C-104' ? { id: value, name: 'Example Studio', status: 'active' } : null,
  order_get: (value) => value === 'O-301' ? { id: value, customer: 'C-104', status: 'shipped', itemCount: 2 } : null,
  invoice_list: (value) => value === 'C-104' ? [{ id: 'I-802', status: 'paid', amount: 120, currency: 'USD' }] : [],
  report_generate: (value) => ({ period: value, reportId: 'R-DEMO', sampleOrderCount: 18 }),
  document_search: (value) => retrieve(value).map(({ title }) => title)
};
export function simulateTool(name, value, role) {
  const tool = tools[name];
  const request = { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: { [tool.key]: value } } };
  const base = { jsonrpc: '2.0', id: 1 };
  if (!new RegExp(tool.pattern).test(value)) return { request, response: { ...base, error: { code: -32602, message: 'Parameter format is invalid.' } }, status: 'Input validation failed.' };
  if (!['Reader','Manager'].includes(role) || (tool.manager && role !== 'Manager')) return { request, response: { ...base, error: { code: -32000, message: 'This simulated role cannot run the tool.' } }, status: 'Authorization denied.' };
  return { request, response: { ...base, result: { content: [{ type: 'text', text: JSON.stringify(sampleResults[name](value)) }] } }, status: 'Authorized. Synthetic result returned.' };
}

export function calculateROI({ employees, hours, percent, rate, cost, initial }) {
  const weekly = employees * hours * (percent / 100);
  const monthly = weekly * 52 / 12;
  const gross = monthly * rate;
  const net = gross - cost;
  return { weekly, monthly, gross, net, annual: net * 12, payback: initial !== null && net > 0 ? initial / net : null };
}

export function benchmark({ eager, index, cache, jobs }) {
  const queries = cache ? 1 : eager ? 2 : 101;
  const time = Math.round(680 * (eager ? .28 : 1) * (index ? .65 : 1) * (cache ? .22 : 1) * (jobs ? .72 : 1));
  const memory = Math.round(256 * (eager ? .86 : 1) * (cache ? .65 : 1) * (jobs ? .72 : 1));
  return { queries, time, memory, improvement: Math.round((1 - time / 680) * 100) };
}

export const architectures = {
  'Monolithic architecture': ['Browser|Application|Database','Simple deployment and local calls.','Shared release and resource footprint.','Monitor a single application and database.','A small product or a team that owns one codebase.'],
  'Modular monolith': ['Client|Application modules|Shared deployment|Database','Explicit domain boundaries with one deployable artifact.','Boundaries need enforcement through reviews and tests.','Monitor shared resources and track module ownership.','Growing products with well-defined business domains.'],
  Microservices: ['Client|Gateway|Independent services|Owned data','Scale or release services independently.','Network calls and data consistency require more coordination.','Trace requests and define service ownership and recovery procedures.','Teams with clear ownership and distinct scaling needs.'],
  'Event-driven architecture': ['Producer|Event broker|Consumers|Destinations','Decouple event producers from downstream consumers.','Ordering, duplicates, and replay require design decisions.','Monitor lag, failures and schema compatibility.','Work that fans out to multiple systems after a business event.'],
  'Background processing': ['Request|Job queue|Worker|Result','Move slow work out of the request path.','Users may receive the result asynchronously.','Track queue depth, retries and idempotency.','Media processing, importing data, or scheduled reporting.']
};
