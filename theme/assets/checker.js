// Free website check. The server (inc/check.php) opens the page and answers with codes and
// numbers; the words come from the JSON in the page, so they are in the visitor's language.
(() => {
  const form = document.getElementById('checker');
  const { api, uk, groups, checks, text } = JSON.parse(document.getElementById('checker-data').textContent);
  const input = form.elements.site;
  const button = form.querySelector('button');
  const status = document.getElementById('checker-status');
  const report = document.getElementById('report');
  const number = (n) => (uk ? String(n).replace('.', ',') : String(n));

  const el = (tag, className, content) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content) node.textContent = content;
    return node;
  };
  const say = (message, error) => {
    status.textContent = message;
    status.classList.toggle('error', Boolean(error));
    input.setAttribute('aria-invalid', String(Boolean(error)));
  };
  // "{v}" in a text is the number that was found.
  const words = (check) => checks[check.id][check.status].replace('{v}', number(check.value));

  let summary = '';
  function show(data) {
    const known = data.checks.filter((c) => checks[c.id] && checks[c.id][c.status]);
    const of = (s) => known.filter((c) => c.status === s);
    const count = { good: of('good').length, warn: of('warn').length, bad: of('bad').length };

    const head = el('div', 'report-head');
    head.append(el('h2', '', `${text.title} ${data.host}`));
    const totals = el('ul', 'report-totals');
    Object.entries(count).forEach(([s, n]) => {
      const li = el('li', `is-${s}`);
      li.append(el('b', '', String(n)), el('span', '', text[s]));
      totals.append(li);
    });
    head.append(totals);
    if (data.thin) head.append(el('p', 'small muted', text.thin));

    const grid = el('div', 'report-grid');
    Object.entries(groups).forEach(([id, name]) => {
      const items = known.filter((c) => checks[c.id].group === id);
      if (!items.length) return;
      const card = el('section', 'card report-card');
      const list = el('ul');
      items.forEach((c) => {
        const li = el('li', `is-${c.status}`);
        const body = el('div');
        body.append(el('strong', '', checks[c.id].name), el('span', 'visually-hidden', ` (${text[c.status]}) `), el('p', '', words(c)));
        li.append(body);
        list.append(li);
      });
      card.append(el('h3', '', name), list);
      grid.append(card);
    });

    const todo = [...of('bad'), ...of('warn')];
    const next = el('div', 'card report-next');
    next.append(el('h3', '', todo.length ? text.nextTitle : text.cleanTitle), el('p', 'muted', todo.length ? text.nextText : text.cleanText));
    const actions = el('div', 'hero-cta');
    const ask = el('a', 'btn btn-primary', text.ask);
    ask.href = '#contact';
    ask.addEventListener('click', fill);
    const google = el('a', 'btn btn-ghost', text.google);
    google.href = `https://pagespeed.web.dev/analysis?url=${encodeURIComponent(data.url)}`;
    google.target = '_blank';
    google.rel = 'noopener';
    actions.append(ask, google);
    next.append(actions);

    report.replaceChildren(head, grid, next);
    report.hidden = false;
    summary = [`${text.intro} ${data.url}`, ...todo.map((c) => `– ${checks[c.id].name}: ${words(c)}`)].join('\n');
    report.focus({ preventScroll: true });
    report.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }

  // Put the findings into the contact form, above anything the visitor already wrote there.
  let sent = '';
  function fill() {
    const goal = document.getElementById('contact-form').elements.goal;
    const own = goal.value.replace(sent, '').trim();
    goal.value = `${summary}\n\n${own}`;
    goal.rows = 9;
    sent = summary;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (button.disabled) return;
    // The browser turns names such as сайт.укр into their technical form. The scheme is left out:
    // the server tries https first, and some firewalls reject full addresses in a request.
    let site = '';
    try {
      const url = new URL(`https://${input.value.trim().replace(/^[a-z][a-z0-9+.-]*:\/\//i, '')}`);
      if (url.hostname.includes('.')) site = url.host + url.pathname + url.search;
    } catch { /* not an address: the message below */ }
    if (!site) { say(text.errors.invalid, true); input.focus(); return; }
    button.disabled = true;
    form.classList.add('is-busy');
    report.hidden = true;
    say(text.busy);
    const slow = setTimeout(() => say(text.slow), 7000);
    try {
      const abort = new AbortController();
      const stop = setTimeout(() => abort.abort(), 60000);
      const response = await fetch(api, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ site }), signal: abort.signal });
      const data = await response.json();
      clearTimeout(stop);
      if (data.checks) { say(''); show(data); } else say(text.errors[data.error] || text.errors.failed, true);
    } catch {
      say(text.errors.failed, true);
    }
    clearTimeout(slow);
    button.disabled = false;
    form.classList.remove('is-busy');
  });

  // A link can carry the address: /website-check/?site=example.com. It fills the field and waits for a click.
  const given = new URLSearchParams(location.search).get('site');
  if (given) input.value = given.slice(0, 300);
})();
