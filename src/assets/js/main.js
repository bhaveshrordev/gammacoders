const nav = document.querySelector('#primary-nav');
const navButton = document.querySelector('[data-nav-toggle]');
const mega = document.querySelector('.mega');
const narrow = matchMedia('(max-width: 1079px)');

function setMenu(open) {
  nav.hidden = !open;
  navButton.setAttribute('aria-expanded', String(open));
  if (!open && mega) mega.open = false;
}
function syncMenu() {
  navButton.hidden = !narrow.matches;
  setMenu(!narrow.matches);
}
if (nav && navButton) {
  syncMenu();
  narrow.addEventListener('change', syncMenu);
  navButton.addEventListener('click', () => setMenu(nav.hidden));
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (mega?.open) {
      mega.open = false;
      mega.querySelector('summary').focus();
    } else if (narrow.matches && !nav.hidden) {
      setMenu(false);
      navButton.focus();
    }
  });
  document.addEventListener('click', (event) => {
    if (mega?.open && !mega.contains(event.target)) mega.open = false;
  });
}

function diagram(root) {
  const controls = [...root.querySelectorAll('[data-stage]')];
  const details = [...root.querySelectorAll('[data-stage-detail]')];
  function pick(index) {
    controls.forEach((control, current) => control.setAttribute('aria-pressed', String(current === index)));
    details.forEach((detail, current) => { detail.hidden = current !== index; });
  }
  const group = root.querySelector('.diagram-details');
  group.setAttribute('aria-live', 'polite');
  controls.forEach((control, index) => control.addEventListener('click', () => pick(index)));
  pick(0);
}

function filter(root) {
  const search = root.querySelector('[data-search]');
  const category = root.querySelector('[data-category]');
  const count = root.querySelector('[data-count]');
  const cards = [...root.querySelectorAll('[data-item]')];
  function apply() {
    const terms = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let visible = 0;
    for (const card of cards) {
      const text = card.textContent.toLowerCase();
      card.hidden = Boolean(category.value && category.value !== card.dataset.group) || !terms.every((term) => text.includes(term));
      if (!card.hidden) visible++;
    }
    count.textContent = visible + (visible === 1 ? ' result' : ' results');
    root.querySelector('[data-empty]').hidden = visible > 0;
  }
  function restore() {
    const query = new URL(location.href).searchParams;
    search.value = query.get('q') ?? '';
    category.value = [...category.options].some((option) => option.value === query.get('category')) ? query.get('category') : '';
    apply();
  }
  function update() {
    apply();
    const url = new URL(location.href);
    for (const [key, value] of [['q', search.value.trim()], ['category', category.value]]) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    if (url.href !== location.href) history.replaceState(null, '', url);
  }
  search.addEventListener('input', update);
  category.addEventListener('change', update);
  window.addEventListener('popstate', restore);
  restore();
  root.querySelector('.filter-controls').hidden = false;
}

async function copy(text, fallback, message) {
  try {
    await navigator.clipboard.writeText(text);
    message.textContent = 'Copied to your clipboard.';
  } catch {
    fallback.hidden = false;
    fallback.focus();
    fallback.select();
    message.textContent = 'Select Copy in your browser or press Ctrl+C or Command+C.';
  }
}

function inquiry(form) {
  const output = form.querySelector('[data-summary]');
  const brief = form.querySelector('[data-brief]');
  const status = form.querySelector('[data-status]');
  const service = form.elements.service;
  const requested = new URL(location.href).searchParams.get('service');
  if ([...service.options].some((option) => option.value === requested)) service.value = requested;
  form.addEventListener('input', () => {
    form.elements.description.setCustomValidity('');
    form.elements.name.setCustomValidity('');
    if (!output.hidden) status.textContent = 'Your details changed. Generate the brief again to update it.';
    output.hidden = true;
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const values = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, value.trim()]));
    form.elements.name.setCustomValidity(values.name ? '' : 'Enter your name.');
    form.elements.description.setCustomValidity(values.description.length >= 15 ? '' : 'Enter at least 15 characters about your project.');
    if (!form.reportValidity()) return;
    brief.value = [
      'Gammacoders project brief', '', 'Name: ' + values.name, 'Email: ' + values.email,
      'Company: ' + (values.company || 'Not specified'), 'Country: ' + (values.country || 'Not specified'),
      'Service: ' + service.selectedOptions[0].textContent, 'Budget: ' + (values.budget || 'Not specified'),
      'Timeline: ' + (values.timeline || 'Not specified'), '', 'Project description', values.description
    ].join('\n');
    output.hidden = false;
    status.textContent = 'Project brief ready to copy. Direct submission is unavailable.';
    brief.focus();
  });
  form.addEventListener('reset', () => {
    brief.value = status.textContent = '';
    form.elements.description.setCustomValidity('');
    form.elements.name.setCustomValidity('');
    output.hidden = true;
  });
  form.querySelector('[data-copy]').addEventListener('click', () => copy(brief.value, brief, status));
  form.hidden = false;
}

function share(root) {
  const input = root.querySelector('input');
  const status = root.querySelector('[role="status"]');
  root.querySelector('button').addEventListener('click', async () => {
    input.value = document.querySelector('link[rel="canonical"]')?.href ?? location.href.split('#')[0];
    if (navigator.share) {
      try {
        await navigator.share({ title: document.title, url: input.value });
        return;
      } catch (error) {
        if (error.name === 'AbortError') return;
      }
    }
    await copy(input.value, input, status);
  });
  root.hidden = false;
}

const components = { diagram, filter, inquiry, share };
document.querySelectorAll('[data-component]').forEach((element) => components[element.dataset.component]?.(element));

const art = document.querySelector('.hero-art');
if (art && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(([entry]) => art.classList.toggle('in-view', entry.isIntersecting));
  observer.observe(art);
}
