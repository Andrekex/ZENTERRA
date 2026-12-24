/* Loopdesk App — concept project by Zenterra IT.
   Runs entirely in the browser: data lives in localStorage, and "Sort with AI" uses
   in-browser text matching (demo mode). A live build would send the text to Claude. */

const STORE_KEY = 'loopdesk-app-v1';
const DAY = 86400000;

const STATUSES = [
  { id: 'review', label: 'Under review' },
  { id: 'planned', label: 'Planned' },
  { id: 'progress', label: 'In progress' },
  { id: 'shipped', label: 'Shipped' },
];
const SOURCES = { email: 'Email', chat: 'Chat', call: 'Call notes', widget: 'Widget', board: 'Public board' };
const PLANS = [
  { id: 'free', name: 'Free', price: 0, features: ['1 board', 'Unlimited feedback', 'Public voting'] },
  { id: 'team', name: 'Team', price: 49, features: ['Everything in Free', 'AI sorting', 'Roadmap and insights', 'Slack and Jira'] },
  { id: 'business', name: 'Business', price: 149, features: ['Everything in Team', 'Single sign-on', 'Several workspaces', 'Priority support'] },
];

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/* ---------- State ---------- */

let state = loadState();
const ui = { filter: 'all', query: '', selectedId: null, suggestions: null, roadmapSort: 'revenue' };

function seedState() {
  const now = Date.now();
  return {
    user: null,
    plan: 'trial',
    ideas: SEED_IDEAS.map((idea) => ({ ...idea })),
    feedback: SEED_FEEDBACK.map(({ daysAgo, ...item }, index) => ({
      ...item,
      ideaId: item.ideaId || null,
      // Spread items over the day so the list doesn't show identical times.
      createdAt: now - daysAgo * DAY - ((index * 37) % 9) * 3600000,
    })),
    votedIdeas: [],
    nextId: 100,
  };
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY));
    if (saved && Array.isArray(saved.ideas) && Array.isArray(saved.feedback)) return saved;
  } catch { /* corrupt or blocked storage: start fresh */ }
  return seedState();
}

function saveState() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch { /* private mode: keep in memory */ }
}

function newId(prefix) {
  state.nextId += 1;
  return `${prefix}${state.nextId}`;
}

/* ---------- Helpers ---------- */

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === false || value == null) continue;
    if (key === 'class') node.className = value;
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (key === 'dataset') Object.assign(node.dataset, value);
    else node.setAttribute(key, value === true ? '' : value);
  }
  for (const child of children.flat()) {
    if (child == null || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}

const money = (n) => '$' + Math.round(n).toLocaleString('en-US');

function timeAgo(ts) {
  const days = Math.floor((Date.now() - ts) / DAY);
  if (days <= 0) return 'today';
  if (days === 1) return 'yesterday';
  if (days < 7) return `${days} days ago`;
  return new Date(ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

function ideaById(id) { return state.ideas.find((idea) => idea.id === id); }
function feedbackFor(ideaId) { return state.feedback.filter((item) => item.ideaId === ideaId); }
function unsorted() { return state.feedback.filter((item) => !item.ideaId); }
function statusLabel(id) { return STATUSES.find((s) => s.id === id)?.label || id; }

// Revenue behind an idea: each company counts once, at its monthly revenue.
function revenueFor(ideaId) {
  const byCompany = new Map();
  for (const item of feedbackFor(ideaId)) {
    const key = item.company || item.customer;
    byCompany.set(key, Math.max(byCompany.get(key) || 0, item.mrr || 0));
  }
  return [...byCompany.values()].reduce((sum, n) => sum + n, 0);
}

function toast(message) {
  const box = $('#toast');
  box.textContent = message;
  box.classList.add('is-on');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => box.classList.remove('is-on'), 2600);
}

/* ---------- Demo-mode AI: text matching in the browser ---------- */

const STOP = new Set('a an and are as at be but by can could do does for from get got has have i if in into is it its me my no not of on or our please so than that the their them then there these they this to too up us was we what when where which who why will with would you your any all also just more very really some want need like love been being am out way new one'.split(' '));
// Words people use for the same thing, folded to one term.
const SYNONYMS = {
  sso: 'sso', saml: 'sso', identity: 'sso', provider: 'sso', okta: 'sso', 'sign-on': 'sso', signon: 'sso',
  csv: 'export', excel: 'export', spreadsheet: 'export', export: 'export', download: 'export', xlsx: 'export',
  dark: 'dark', night: 'dark', theme: 'dark', bright: 'dark', eye: 'dark',
  jira: 'jira', ticket: 'jira', sync: 'jira',
  iphone: 'mobile', android: 'mobile', phone: 'mobile', mobile: 'mobile', ios: 'mobile',
  webhook: 'webhook', api: 'webhook', crm: 'webhook',
  slack: 'slack', channel: 'slack',
  shortcut: 'shortcut', keyboard: 'shortcut', hotkey: 'shortcut', mouse: 'shortcut',
  domain: 'domain', logo: 'domain', branding: 'domain',
  digest: 'digest', summary: 'digest', monday: 'digest',
  workspace: 'workspace', product: 'workspace',
  comment: 'comment', discuss: 'comment',
};
const NEW_IDEA_TITLES = { shortcut: 'Keyboard shortcuts', export: 'Better exports', mobile: 'Mobile app' };

function stem(word) {
  if (word.length > 5 && word.endsWith('ing')) return word.slice(0, -3);
  if (word.length > 4 && word.endsWith('ed')) return word.slice(0, -2);
  if (word.length > 3 && word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1);
  return word;
}

function tokens(text) {
  return text.toLowerCase().split(/[^a-z-]+/)
    .map((w) => w.replace(/^-+|-+$/g, ''))
    .filter((w) => w.length > 1 && !STOP.has(w))
    .map((w) => SYNONYMS[w] || SYNONYMS[stem(w)] || stem(w))
    .filter((w) => !STOP.has(w));
}

function buildIdf(docs) {
  const df = new Map();
  for (const doc of docs) for (const term of new Set(doc)) df.set(term, (df.get(term) || 0) + 1);
  return (term) => Math.log(1 + docs.length / (df.get(term) || 1));
}

function vector(termList, idf) {
  const v = new Map();
  for (const term of termList) v.set(term, (v.get(term) || 0) + idf(term));
  return v;
}

function cosine(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (const [term, w] of a) { na += w * w; if (b.has(term)) dot += w * b.get(term); }
  for (const w of b.values()) nb += w * w;
  return na && nb ? dot / Math.sqrt(na * nb) : 0;
}

const MATCH_THRESHOLD = 0.2;
const CLUSTER_THRESHOLD = 0.22;

function suggestSorting() {
  const pending = unsorted();
  const ideaTerms = state.ideas.map((idea) => {
    const linked = feedbackFor(idea.id).map((f) => f.text).join(' ');
    const title = tokens(idea.title);
    return { idea, terms: [...title, ...title, ...title, ...tokens(idea.description), ...tokens(linked)] };
  });
  const pendingTerms = pending.map((item) => ({ item, terms: tokens(item.text) }));
  const idf = buildIdf([...ideaTerms.map((x) => x.terms), ...pendingTerms.map((x) => x.terms)]);
  const ideaVectors = ideaTerms.map(({ idea, terms }) => ({ idea, v: vector(terms, idf) }));

  const matches = [];
  const leftover = [];
  for (const { item, terms } of pendingTerms) {
    const v = vector(terms, idf);
    let best = null;
    for (const candidate of ideaVectors) {
      const score = cosine(v, candidate.v);
      if (!best || score > best.score) best = { idea: candidate.idea, score };
    }
    if (best && best.score >= MATCH_THRESHOLD) matches.push({ feedbackId: item.id, ideaId: best.idea.id, score: best.score });
    else leftover.push({ item, v, terms });
  }

  // Group what's left: messages that resemble each other but no existing idea.
  const groups = [];
  const used = new Set();
  leftover.forEach((a, i) => {
    if (used.has(i)) return;
    const group = [a];
    leftover.forEach((b, j) => {
      if (j > i && !used.has(j) && cosine(a.v, b.v) >= CLUSTER_THRESHOLD) { group.push(b); used.add(j); }
    });
    if (group.length > 1) { used.add(i); groups.push(group); }
  });
  const newIdeas = groups.map((group) => {
    const counts = new Map();
    group.forEach((g) => new Set(g.terms).forEach((t) => counts.set(t, (counts.get(t) || 0) + 1)));
    const top = [...counts.entries()].sort((x, y) => y[1] - x[1])[0][0];
    const title = NEW_IDEA_TITLES[top] || top.charAt(0).toUpperCase() + top.slice(1);
    return { title, feedbackIds: group.map((g) => g.item.id) };
  });
  const unmatched = leftover.filter((_, i) => !used.has(i)).map((x) => x.item.id);
  return { matches, newIdeas, unmatched };
}

/* ---------- Sign in and routing ---------- */

function showSignin() {
  $('#app').hidden = true;
  $('#signin').hidden = false;
  $('#signin-email').focus();
}

function signIn(email) {
  state.user = { email };
  saveState();
  $('#signin').hidden = true;
  $('#app').hidden = false;
  if (!location.hash.startsWith('#/')) location.hash = '#/inbox';
  route();
}

$('#signin-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const email = $('#signin-email').value.trim();
  const error = $('#signin-error');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    error.textContent = 'Enter a work email like you@company.com.';
    return;
  }
  error.textContent = '';
  signIn(email);
  toast('In a real build you would click a link in your email. Here you are signed in straight away.');
});
$('#demo-login').addEventListener('click', () => signIn('demo@brightloom.example'));
$('#sign-out').addEventListener('click', () => {
  state.user = null;
  saveState();
  showSignin();
});
$('#reset-demo').addEventListener('click', () => {
  const user = state.user;
  state = seedState();
  state.user = user;
  ui.selectedId = null;
  ui.suggestions = null;
  saveState();
  route();
  toast('Demo data reset.');
});

const VIEWS = { inbox: renderInbox, roadmap: renderRoadmap, board: renderBoard, insights: renderInsights, billing: renderBilling };

function route() {
  if (!state.user) return showSignin();
  const name = (location.hash.match(/^#\/(\w+)/) || [])[1];
  const view = VIEWS[name] ? name : 'inbox';
  $$('.view').forEach((section) => { section.hidden = section.dataset.view !== view; });
  $$('.tabs a').forEach((link) => link.toggleAttribute('aria-current', link.dataset.view === view));
  document.title = `${$(`.tabs a[data-view="${view}"] span`).textContent} · Loopdesk App (concept project)`;
  renderChrome();
  VIEWS[view]();
}

window.addEventListener('hashchange', route);

function renderChrome() {
  const count = unsorted().length;
  $('#unsorted-count').textContent = count || '';
  const plan = PLANS.find((p) => p.id === state.plan);
  $('#plan-label').textContent = plan ? `${plan.name} plan` : 'Trial · 9 days left';
}

/* ---------- Inbox ---------- */

function filteredFeedback() {
  const query = ui.query.toLowerCase();
  return state.feedback
    .filter((item) => {
      if (ui.filter === 'unsorted' && item.ideaId) return false;
      if (SOURCES[ui.filter] && item.source !== ui.filter) return false;
      if (!query) return true;
      return [item.text, item.customer, item.company, ideaById(item.ideaId)?.title || '']
        .some((field) => field.toLowerCase().includes(query));
    })
    .sort((a, b) => b.createdAt - a.createdAt);
}

function renderInbox() {
  const items = filteredFeedback();
  const list = $('#feed');
  list.replaceChildren(...items.map((item) => {
    const idea = ideaById(item.ideaId);
    return el('li', {},
      el('button', {
        type: 'button', class: 'feed__item' + (item.id === ui.selectedId ? ' is-on' : ''),
        'aria-pressed': String(item.id === ui.selectedId),
        onclick: () => { ui.selectedId = item.id; renderInbox(); $('#detail').focus?.(); },
      },
        el('span', { class: 'feed__top' },
          el('b', {}, item.customer), el('span', { class: 'muted' }, item.company ? ` · ${item.company}` : ''),
          el('time', { datetime: new Date(item.createdAt).toISOString() }, timeAgo(item.createdAt))),
        el('span', { class: 'feed__text' }, item.text),
        el('span', { class: 'feed__meta' },
          el('span', { class: `pill pill--${item.source}` }, SOURCES[item.source]),
          idea ? el('span', { class: 'tag' }, idea.title) : el('span', { class: 'tag tag--new' }, 'Unsorted'))));
  }));
  if (!items.length) list.append(el('li', { class: 'empty' }, 'Nothing here. Try another filter.'));
  $('.inbox').classList.toggle('has-selection', Boolean(ui.selectedId));
  renderDetail();
  renderAiPanel();
}

function renderDetail() {
  const box = $('#detail');
  const item = state.feedback.find((f) => f.id === ui.selectedId);
  if (!item) {
    box.replaceChildren(el('div', { class: 'detail__empty' },
      el('p', {}, 'Pick a message to read it, link it to an idea, or turn it into a new one.'),
      el('p', { class: 'muted small' }, `${unsorted().length} unsorted. "Sort with AI" suggests where each one belongs.`)));
    return;
  }
  const select = el('select', {
    id: 'link-idea',
    onchange: (event) => {
      item.ideaId = event.target.value || null;
      saveState();
      renderChrome();
      renderInbox();
      toast(item.ideaId ? `Linked to "${ideaById(item.ideaId).title}".` : 'Moved back to unsorted.');
    },
  },
  el('option', { value: '' }, 'Unsorted'),
  state.ideas.map((idea) => el('option', { value: idea.id, selected: idea.id === item.ideaId }, idea.title)));

  box.replaceChildren(
    el('button', { type: 'button', class: 'link detail__back', onclick: () => { ui.selectedId = null; renderInbox(); } }, '← Back to inbox'),
    el('blockquote', { class: 'detail__quote' }, item.text),
    el('dl', { class: 'detail__facts' },
      el('div', {}, el('dt', {}, 'Customer'), el('dd', {}, item.customer)),
      el('div', {}, el('dt', {}, 'Company'), el('dd', {}, item.company || '—')),
      el('div', {}, el('dt', {}, 'Pays'), el('dd', {}, item.mrr ? `${money(item.mrr)} / month` : 'Free plan')),
      el('div', {}, el('dt', {}, 'Source'), el('dd', {}, `${SOURCES[item.source]}, ${timeAgo(item.createdAt)}`))),
    el('label', { for: 'link-idea' }, 'Linked idea'),
    select,
    el('div', { class: 'detail__actions' },
      el('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onclick: () => {
          const title = prompt('Name the new idea', item.text.split(/[.?!]/)[0].slice(0, 60));
          if (!title) return;
          const idea = { id: newId('i'), title: title.trim(), description: item.text, status: 'review', votes: 1 };
          state.ideas.push(idea);
          item.ideaId = idea.id;
          saveState();
          renderChrome();
          renderInbox();
          toast(`Created "${idea.title}" under review.`);
        },
      }, 'Create idea from this')));
}

$('#search').addEventListener('input', (event) => { ui.query = event.target.value; renderInbox(); });
$$('.chip').forEach((chip) => chip.addEventListener('click', () => {
  ui.filter = chip.dataset.filter;
  $$('.chip').forEach((c) => c.classList.toggle('is-on', c === chip));
  renderInbox();
}));

/* Add feedback */
$('#add-feedback').addEventListener('click', () => {
  $('#feedback-form').reset();
  $('#feedback-dialog').showModal();
});
$('#feedback-dialog').addEventListener('close', () => {
  if ($('#feedback-dialog').returnValue !== 'save') return;
  const text = $('#fb-text').value.trim();
  const customer = $('#fb-customer').value.trim();
  if (!text || !customer) return;
  const item = {
    id: newId('f'), text, customer, company: $('#fb-company').value.trim(),
    source: $('#fb-source').value, mrr: Math.max(0, Number($('#fb-mrr').value) || 0),
    createdAt: Date.now(), ideaId: null,
  };
  state.feedback.push(item);
  ui.selectedId = item.id;
  saveState();
  renderChrome();
  renderInbox();
  toast('Added to the inbox as unsorted.');
});

/* AI sorting */
$('#ai-sort').addEventListener('click', () => {
  const count = unsorted().length;
  const panel = $('#ai-panel');
  panel.hidden = false;
  if (!count) {
    ui.suggestions = null;
    panel.replaceChildren(el('p', {}, 'Inbox zero: nothing is waiting to be sorted.'),
      el('button', { type: 'button', class: 'link', onclick: closeAiPanel }, 'Close'));
    return;
  }
  panel.replaceChildren(el('div', { class: 'ai-panel__loading' },
    el('span', { class: 'spinner', 'aria-hidden': 'true' }), `Reading ${count} unsorted messages…`));
  setTimeout(() => { ui.suggestions = suggestSorting(); renderAiPanel(); }, 900);
});

function closeAiPanel() {
  ui.suggestions = null;
  $('#ai-panel').hidden = true;
}

function acceptMatch(match) {
  const item = state.feedback.find((f) => f.id === match.feedbackId);
  if (item) item.ideaId = match.ideaId;
  ui.suggestions.matches = ui.suggestions.matches.filter((m) => m !== match);
}

function acceptNewIdea(group) {
  const first = state.feedback.find((f) => f.id === group.feedbackIds[0]);
  const idea = { id: newId('i'), title: group.title, description: first ? first.text : '', status: 'review', votes: group.feedbackIds.length };
  state.ideas.push(idea);
  group.feedbackIds.forEach((id) => { const f = state.feedback.find((x) => x.id === id); if (f) f.ideaId = idea.id; });
  ui.suggestions.newIdeas = ui.suggestions.newIdeas.filter((g) => g !== group);
}

function afterAccept(message) {
  saveState();
  renderChrome();
  renderInbox();
  if (message) toast(message);
}

function renderAiPanel() {
  const panel = $('#ai-panel');
  const s = ui.suggestions;
  if (!s) return;
  const quote = (id) => state.feedback.find((f) => f.id === id);
  const rows = [];

  s.matches.forEach((match) => {
    const item = quote(match.feedbackId);
    const idea = ideaById(match.ideaId);
    if (!item || !idea) return;
    rows.push(el('li', { class: 'suggestion' },
      el('div', {},
        el('p', { class: 'suggestion__quote' }, `“${item.text}”`),
        el('p', { class: 'small' }, el('span', { class: 'muted' }, `${item.customer}, ${item.company} → `), el('b', {}, idea.title),
          el('span', { class: 'confidence' }, match.score >= 0.4 ? 'Strong match' : 'Likely match'))),
      el('div', { class: 'suggestion__actions' },
        el('button', { type: 'button', class: 'btn btn--sm', onclick: () => { acceptMatch(match); afterAccept(`Linked to "${idea.title}".`); } }, 'Link'),
        el('button', { type: 'button', class: 'btn btn--ghost btn--sm', onclick: () => { s.matches = s.matches.filter((m) => m !== match); renderAiPanel(); } }, 'Skip'))));
  });

  s.newIdeas.forEach((group) => {
    rows.push(el('li', { class: 'suggestion suggestion--new' },
      el('div', {},
        el('p', {}, el('b', {}, `${group.feedbackIds.length} customers asked for something you don't track yet: `), el('b', { class: 'grad' }, group.title)),
        el('ul', { class: 'suggestion__group' }, group.feedbackIds.map((id) => el('li', { class: 'small muted' }, `“${quote(id)?.text}”`)))),
      el('div', { class: 'suggestion__actions' },
        el('button', { type: 'button', class: 'btn btn--sm', onclick: () => { acceptNewIdea(group); afterAccept(`Created "${group.title}" and linked ${group.feedbackIds.length} messages.`); } }, 'Create idea'),
        el('button', { type: 'button', class: 'btn btn--ghost btn--sm', onclick: () => { s.newIdeas = s.newIdeas.filter((g) => g !== group); renderAiPanel(); } }, 'Skip'))));
  });

  const pending = s.matches.length + s.newIdeas.length;
  panel.replaceChildren(
    el('div', { class: 'ai-panel__head' },
      el('div', {},
        el('h2', {}, pending ? `${pending} suggestion${pending === 1 ? '' : 's'}` : 'All suggestions handled'),
        el('p', { class: 'muted small' },
          el('span', { class: 'badge-demo' }, 'Demo mode'),
          ' Matching runs in your browser. In a live build, Claude reads each message, matches it to an idea and explains why.')),
      el('div', { class: 'ai-panel__head-actions' },
        pending ? el('button', {
          type: 'button', class: 'btn btn--glow btn--sm',
          onclick: () => {
            const linked = s.matches.length;
            const created = s.newIdeas.length;
            [...s.matches].forEach(acceptMatch);
            [...s.newIdeas].forEach(acceptNewIdea);
            afterAccept(`Linked ${linked} message${linked === 1 ? '' : 's'}${created ? `, created ${created} idea${created === 1 ? '' : 's'}` : ''}.`);
          },
        }, 'Accept all') : null,
        el('button', { type: 'button', class: 'btn btn--ghost btn--sm', onclick: closeAiPanel }, 'Close'))),
    rows.length ? el('ul', { class: 'suggestions' }, rows) : null,
    s.unmatched.length ? el('p', { class: 'muted small ai-panel__left' },
      `${s.unmatched.length} message${s.unmatched.length === 1 ? '' : 's'} didn't match any idea and ${s.unmatched.length === 1 ? 'stays' : 'stay'} unsorted for you to read.`) : null);
}

/* ---------- Roadmap ---------- */

function sortedIdeas(list) {
  const key = ui.roadmapSort === 'votes' ? (i) => i.votes : (i) => revenueFor(i.id);
  return [...list].sort((a, b) => key(b) - key(a));
}

function moveIdea(idea, status) {
  if (idea.status === status) return;
  idea.status = status;
  saveState();
  renderRoadmap();
  toast(`"${idea.title}" moved to ${statusLabel(status)}.`);
}

function renderRoadmap() {
  const board = $('#kanban');
  board.replaceChildren(...STATUSES.map((status) => {
    const ideas = sortedIdeas(state.ideas.filter((i) => i.status === status.id));
    const column = el('section', { class: `column column--${status.id}`, 'aria-label': status.label, dataset: { status: status.id } },
      el('h2', { class: 'column__head' }, el('span', { class: 'dot', 'aria-hidden': 'true' }), status.label, el('em', {}, ideas.length)),
      el('ul', { class: 'column__cards' }, ideas.map((idea) => {
        const asked = feedbackFor(idea.id).length;
        return el('li', {
          class: 'idea-card', draggable: 'true', dataset: { id: idea.id },
          ondragstart: (event) => { event.dataTransfer.setData('text/plain', idea.id); event.currentTarget.classList.add('is-dragging'); },
          ondragend: (event) => event.currentTarget.classList.remove('is-dragging'),
        },
          el('button', { type: 'button', class: 'idea-card__title', onclick: () => openIdea(idea) }, idea.title),
          el('p', { class: 'idea-card__stats' },
            el('span', { title: 'Votes on the public board' }, `▲ ${idea.votes}`),
            el('span', {}, `${asked} asked`),
            el('span', { class: 'idea-card__money' }, `${money(revenueFor(idea.id))}/mo`)),
          el('label', { class: 'idea-card__move' }, el('span', { class: 'sr' }, `Move ${idea.title} to`),
            el('select', { onchange: (event) => moveIdea(idea, event.target.value) },
              STATUSES.map((s) => el('option', { value: s.id, selected: s.id === idea.status }, s.id === idea.status ? `Move…` : `→ ${s.label}`)))));
      })));
    column.addEventListener('dragover', (event) => { event.preventDefault(); column.classList.add('is-over'); });
    column.addEventListener('dragleave', (event) => { if (!column.contains(event.relatedTarget)) column.classList.remove('is-over'); });
    column.addEventListener('drop', (event) => {
      event.preventDefault();
      column.classList.remove('is-over');
      const idea = ideaById(event.dataTransfer.getData('text/plain'));
      if (idea) moveIdea(idea, status.id);
    });
    return column;
  }));
}
$('#roadmap-sort').addEventListener('change', (event) => { ui.roadmapSort = event.target.value; renderRoadmap(); });

function openIdea(idea) {
  let dialog = $('#idea-dialog');
  if (!dialog) {
    dialog = el('dialog', { class: 'modal modal--wide', id: 'idea-dialog', 'aria-labelledby': 'idea-title' });
    document.body.append(dialog);
  }
  const linked = feedbackFor(idea.id).sort((a, b) => (b.mrr || 0) - (a.mrr || 0));
  dialog.replaceChildren(el('form', { method: 'dialog' },
    el('span', { class: `status status--${idea.status}` }, statusLabel(idea.status)),
    el('h2', { id: 'idea-title' }, idea.title),
    el('p', { class: 'muted' }, idea.description),
    el('p', { class: 'idea-summary' },
      el('span', {}, el('b', {}, idea.votes), ' votes'),
      el('span', {}, el('b', {}, linked.length), ' customers asked'),
      el('span', {}, el('b', {}, money(revenueFor(idea.id))), ' / month behind it')),
    el('h3', {}, 'What customers said'),
    linked.length ? el('ul', { class: 'quotes' }, linked.map((f) => el('li', {},
      el('p', {}, `“${f.text}”`),
      el('p', { class: 'small muted' }, `${f.customer}, ${f.company || 'no company'} · ${f.mrr ? money(f.mrr) + '/mo' : 'free'} · ${SOURCES[f.source]}`))))
      : el('p', { class: 'muted' }, 'No feedback linked yet.'),
    el('div', { class: 'modal__actions' }, el('button', { class: 'btn btn--ghost btn--sm', value: 'close' }, 'Close'))));
  dialog.showModal();
}

/* ---------- Public board ---------- */

function renderBoard() {
  const ideas = [...state.ideas].filter((i) => i.status !== 'shipped').sort((a, b) => b.votes - a.votes);
  const shipped = state.ideas.filter((i) => i.status === 'shipped');
  const row = (idea) => {
    const voted = state.votedIdeas.includes(idea.id);
    return el('li', { class: 'board__item card' },
      el('button', {
        type: 'button', class: 'vote' + (voted ? ' is-on' : ''), 'aria-pressed': String(voted),
        'aria-label': `${voted ? 'Remove vote from' : 'Vote for'} ${idea.title}, ${idea.votes} votes`,
        onclick: () => {
          idea.votes += voted ? -1 : 1;
          state.votedIdeas = voted ? state.votedIdeas.filter((id) => id !== idea.id) : [...state.votedIdeas, idea.id];
          saveState();
          renderBoard();
        },
      }, el('span', { 'aria-hidden': 'true' }, '▲'), el('b', {}, idea.votes)),
      el('div', {},
        el('h3', {}, idea.title),
        el('p', { class: 'muted small' }, idea.description)),
      el('span', { class: `status status--${idea.status}` }, statusLabel(idea.status)));
  };
  $('#board-list').replaceChildren(...ideas.map(row),
    shipped.length ? el('li', { class: 'board__shipped' }, el('h2', {}, 'Recently shipped'),
      el('ul', {}, shipped.map((i) => el('li', {}, el('span', { class: 'status status--shipped' }, 'Shipped'), ' ', i.title)))) : null);
}

$('#suggest-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const text = $('#suggest-text').value.trim();
  if (!text) return;
  state.feedback.push({ id: newId('f'), text, source: 'board', customer: 'Board visitor', company: '', mrr: 0, createdAt: Date.now(), ideaId: null });
  saveState();
  renderChrome();
  $('#suggest-text').value = '';
  toast('Sent. It is in the team inbox now, waiting to be sorted.');
});

/* ---------- Insights ---------- */

function renderInsights() {
  const now = Date.now();
  const recent = state.feedback.filter((f) => now - f.createdAt <= 30 * DAY);
  const committed = state.ideas.filter((i) => i.status === 'planned' || i.status === 'progress');
  const kpis = [
    { label: 'Feedback, 30 days', value: recent.length },
    { label: 'Waiting to be sorted', value: unsorted().length },
    { label: 'Ideas shipped', value: state.ideas.filter((i) => i.status === 'shipped').length },
    { label: 'Revenue asking for planned work', value: money(committed.reduce((sum, i) => sum + revenueFor(i.id), 0)) + '/mo' },
  ];
  $('#kpis').replaceChildren(...kpis.map((k) => el('div', { class: 'kpi card' }, el('p', { class: 'muted small' }, k.label), el('p', { class: 'kpi__value' }, k.value))));

  // Weekly volume: five weeks, oldest first.
  const weeks = Array.from({ length: 5 }, (_, i) => {
    const end = now - (4 - i) * 7 * DAY;
    const start = end - 7 * DAY;
    const count = state.feedback.filter((f) => f.createdAt > start && f.createdAt <= end).length;
    const label = i === 4 ? 'This week' : new Date(start + DAY).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    return { label, count };
  });
  $('#chart-weeks').replaceChildren(columnChart(weeks, 'Feedback per week'));

  const sources = Object.entries(SOURCES)
    .map(([id, label]) => ({ label, value: state.feedback.filter((f) => f.source === id).length }))
    .filter((s) => s.value).sort((a, b) => b.value - a.value);
  $('#chart-sources').replaceChildren(barList(sources, (v) => `${v}`));

  const revenue = state.ideas.map((i) => ({ label: i.title, value: revenueFor(i.id) }))
    .filter((r) => r.value).sort((a, b) => b.value - a.value).slice(0, 6);
  $('#chart-revenue').replaceChildren(barList(revenue, (v) => `${money(v)}/mo`));
}

// Vertical bars with a hover/focus tooltip, plus a table toggle so no value hides behind hover.
function columnChart(data, title) {
  const max = Math.max(1, ...data.map((d) => d.count));
  const nice = Math.ceil(max / 2) * 2;
  const wrap = el('div', { class: 'cols' });
  const tip = el('div', { class: 'tip', role: 'tooltip', hidden: true });
  const plot = el('div', { class: 'cols__plot', role: 'list', 'aria-label': title });
  [nice, nice / 2, 0].forEach((v) => plot.append(el('span', { class: 'cols__grid', style: `bottom:${(v / nice) * 100}%`, 'aria-hidden': 'true' }, el('i', {}, v))));
  data.forEach((d) => {
    const bar = el('div', {
      class: 'cols__bar', role: 'listitem', tabindex: '0', 'aria-label': `${d.label}: ${d.count}`,
      style: `--h:${(d.count / nice) * 100}%`,
    }, el('span', { class: 'cols__fill' }), el('span', { class: 'cols__label', 'aria-hidden': 'true' }, d.label));
    const show = () => {
      tip.replaceChildren(el('b', {}, d.count), el('span', {}, ` ${d.label}`));
      tip.hidden = false;
      tip.style.left = `${bar.offsetLeft + bar.offsetWidth / 2}px`;
      tip.style.bottom = `calc(${(d.count / nice) * 100}% + 34px)`;
    };
    const hide = () => { tip.hidden = true; };
    bar.addEventListener('pointerenter', show);
    bar.addEventListener('focus', show);
    bar.addEventListener('pointerleave', hide);
    bar.addEventListener('blur', hide);
    plot.append(bar);
  });
  plot.append(tip);
  const table = el('table', { class: 'data-table', hidden: true },
    el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, 'Week starting'), el('th', { scope: 'col' }, 'Messages'))),
    el('tbody', {}, data.map((d) => el('tr', {}, el('td', {}, d.label), el('td', {}, d.count)))));
  const toggle = el('button', {
    type: 'button', class: 'link small', 'aria-expanded': 'false',
    onclick: () => {
      const showTable = table.hidden;
      table.hidden = !showTable;
      plot.hidden = showTable;
      toggle.setAttribute('aria-expanded', String(showTable));
      toggle.textContent = showTable ? 'Show chart' : 'Show as table';
    },
  }, 'Show as table');
  wrap.append(plot, table, toggle);
  return wrap;
}

// Horizontal bars: each row is labelled, so it doubles as the table.
function barList(rows, format) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return el('ul', { class: 'bars' }, rows.map((r) => el('li', {},
    el('span', { class: 'bars__label' }, r.label),
    el('span', { class: 'bars__track', 'aria-hidden': 'true' }, el('span', { class: 'bars__fill', style: `width:${(r.value / max) * 100}%` })),
    el('span', { class: 'bars__value' }, format(r.value)))));
}

/* ---------- Plan ---------- */

function renderBilling() {
  const current = state.plan;
  $('#billing-lead').textContent = current === 'trial'
    ? "You're on a free trial of Team: 9 days left. Pick a plan to keep AI sorting and the roadmap."
    : `You're on the ${PLANS.find((p) => p.id === current).name} plan. Thanks for supporting Loopdesk.`;
  $('#plans').replaceChildren(...PLANS.map((plan) => {
    const isCurrent = plan.id === current;
    return el('div', { class: 'plan card' + (plan.id === 'team' ? ' plan--pick' : '') },
      plan.id === 'team' ? el('span', { class: 'plan__flag' }, 'Most teams pick this') : null,
      el('h2', {}, plan.name),
      el('p', { class: 'plan__price' }, el('b', {}, money(plan.price)), plan.price ? ' / month' : ''),
      el('ul', {}, plan.features.map((f) => el('li', {}, f))),
      isCurrent
        ? el('button', { type: 'button', class: 'btn btn--ghost btn--block', disabled: true }, 'Current plan')
        : el('button', {
          type: 'button', class: 'btn btn--block' + (plan.id === 'team' ? ' btn--glow' : ' btn--ghost'),
          onclick: () => {
            if (plan.price === 0) { state.plan = 'free'; saveState(); route(); toast('Switched to Free.'); return; }
            $('#checkout-plan').textContent = plan.name;
            const dialog = $('#checkout-dialog');
            dialog.dataset.plan = plan.id;
            dialog.showModal();
          },
        }, plan.price ? `Upgrade to ${plan.name}` : 'Switch to Free'));
  }));
}

$('#checkout-dialog').addEventListener('close', () => {
  const dialog = $('#checkout-dialog');
  if (dialog.returnValue !== 'pay') return;
  state.plan = dialog.dataset.plan;
  saveState();
  route();
  toast(`Payment confirmed (simulated). You're on ${PLANS.find((p) => p.id === state.plan).name}.`);
});

/* ---------- Start ---------- */
route();
