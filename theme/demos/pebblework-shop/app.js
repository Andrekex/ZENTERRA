/* Pebblework — concept shop by Zenterra IT.
   Runs in the browser: cart, saved items and orders are kept in localStorage.
   No payment is taken; a real shop would hand the last step to a hosted payment page. */

const STORE_KEY = 'pebblework-shop-v1';
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/* ---------- State ---------- */

const store = loadStore();
const filters = { categories: new Set(), glazes: new Set(), maxPrice: 70, inStock: false, savedOnly: false, query: '', sort: 'featured' };
const cardGlaze = new Map(); // which glaze each product card currently shows

function loadStore() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY));
    if (saved && Array.isArray(saved.cart)) return { cart: [], saved: [], promo: '', lastOrder: null, ...saved };
  } catch { /* fall through to an empty store */ }
  return { cart: [], saved: [], promo: '', lastOrder: null };
}

function persist() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch { /* private mode */ }
}

const productById = (id) => PRODUCTS.find((p) => p.id === id);
const money = (n) => (Math.round(n * 100) % 100 === 0 ? `€${Math.round(n)}` : `€${n.toFixed(2)}`);

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === false || value == null) continue;
    if (key === 'class') node.className = value;
    else if (key === 'html') node.innerHTML = value; // only ever our own SVG markup
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value === true ? '' : value);
  }
  for (const child of children.flat()) {
    if (child == null || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}

function toast(message) {
  const box = $('#toast');
  box.textContent = message;
  box.classList.add('is-on');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => box.classList.remove('is-on'), 2600);
}

/* ---------- Product art: drawn in SVG, so every glaze can be shown ---------- */

const CLAY = '#d8c4a6';
let artId = 0;

const SHAPES = {
  mug: { body: 'M55 62Q55 57 60 57H130Q135 57 135 62V138Q135 153 120 153H70Q55 153 55 138Z', rim: [95, 58, 40, 6], glazeLine: 118,
    extra: (g) => `<path d="M135 78C168 78 168 132 135 130" fill="none" stroke="${g}" stroke-width="13" stroke-linecap="round"/>` },
  cups: { body: 'M38 98Q38 94 42 94H90Q94 94 94 98V140Q94 154 80 154H52Q38 154 38 140ZM106 98Q106 94 110 94H158Q162 94 162 98V140Q162 154 148 154H120Q106 154 106 140Z', rims: [[66, 95, 28, 5], [134, 95, 28, 5]], glazeLine: 132 },
  bowl: { body: 'M28 98Q30 156 100 158Q170 156 172 98Z', rim: [100, 98, 72, 15], glazeLine: 140 },
  deepbowl: { body: 'M44 72Q42 150 100 156Q158 150 156 72Z', rim: [100, 72, 56, 12], glazeLine: 132 },
  plate: { plate: true },
  vase: { body: 'M86 38H114V54Q114 62 126 74Q156 104 146 138Q139 160 100 160Q61 160 54 138Q44 104 74 74Q86 62 86 54Z', rim: [100, 38, 14, 3.5], glazeLine: 134 },
  budvase: { body: 'M93 64H107V80Q107 90 120 104Q134 122 128 144Q122 158 100 158Q78 158 72 144Q66 122 80 104Q93 90 93 80Z', rim: [100, 64, 7, 2], glazeLine: 140,
    behind: '<path d="M100 66C99 48 102 34 106 20" stroke="#6f7f4e" stroke-width="2.5" fill="none"/><path d="M101 46C90 40 86 32 88 28C96 30 101 38 101 46Z" fill="#7f8c58"/><circle cx="107" cy="18" r="8" fill="#efc9a0"/><circle cx="107" cy="18" r="3" fill="#c2714f"/>' },
  planter: { body: 'M50 72H150L138 146H62Z', rim: [100, 72, 50, 6], glazeLine: 200, saucer: true,
    behind: '<path d="M100 74C90 50 70 40 58 42C64 58 82 70 100 74Z" fill="#6f7f4e"/><path d="M100 74C108 44 128 30 144 32C138 52 120 68 100 74Z" fill="#7f8c58"/><path d="M100 74C100 50 96 30 92 18C108 30 108 56 100 74Z" fill="#5e6e40"/>' },
};

function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const mix = (c) => Math.round(amount < 0 ? c * (1 + amount) : c + (255 - c) * amount);
  return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(mix).map((c) => c.toString(16).padStart(2, '0')).join('');
}

// Card background: the glaze colour mixed into the page's cream.
function tint(hex) {
  const n = parseInt(hex.slice(1), 16);
  const cream = [243, 237, 228];
  return `rgb(${[n >> 16, (n >> 8) & 255, n & 255].map((c, i) => Math.round(cream[i] * 0.8 + c * 0.2)).join(',')})`;
}

function art(product, glazeKey) {
  const g = GLAZES[glazeKey].color;
  const s = SHAPES[product.shape];
  const id = `a${++artId}`;
  const defs = `<defs>
    <linearGradient id="${id}s" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient>
    <pattern id="${id}d" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="2" cy="3" r=".7" fill="#5a4630" opacity=".35"/><circle cx="7" cy="7" r=".5" fill="#5a4630" opacity=".25"/></pattern>
  </defs>`;
  const shadow = '<ellipse cx="100" cy="166" rx="66" ry="7" fill="#3b2c1c" opacity=".12"/>';

  if (s.plate) {
    return `<svg viewBox="0 0 200 200" role="img" aria-label="${product.name} in ${GLAZES[glazeKey].name}">${defs}${shadow}
      <ellipse cx="100" cy="124" rx="82" ry="36" fill="${shade(g, -0.12)}"/>
      <ellipse cx="100" cy="118" rx="82" ry="35" fill="${g}"/>
      <ellipse cx="100" cy="118" rx="82" ry="35" fill="url(#${id}d)"/>
      <ellipse cx="100" cy="120" rx="56" ry="22" fill="${shade(g, -0.07)}"/>
      <ellipse cx="100" cy="118" rx="82" ry="35" fill="url(#${id}s)"/></svg>`;
  }
  const rims = (s.rims || [s.rim]).map(([cx, cy, rx, ry]) =>
    `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${shade(g, -0.25)}"/><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${shade(g, 0.15)}" stroke-width="1.5"/>`).join('');
  const y = s.glazeLine;
  const drip = `M0 0H200V${y}Q185 ${y + 9} 170 ${y}T140 ${y}T110 ${y}T80 ${y}T50 ${y}T20 ${y}T-10 ${y}Z`;
  return `<svg viewBox="0 0 200 200" role="img" aria-label="${product.name} in ${GLAZES[glazeKey].name}">${defs}${shadow}
    ${s.saucer ? `<ellipse cx="100" cy="150" rx="58" ry="9" fill="${shade(g, -0.15)}"/>` : ''}
    ${s.behind || ''}
    <clipPath id="${id}c"><path d="${s.body}"/></clipPath>
    <path d="${s.body}" fill="${CLAY}"/>
    <path d="${s.body}" fill="url(#${id}d)"/>
    <g clip-path="url(#${id}c)"><path d="${drip}" fill="${g}"/><rect width="200" height="200" fill="url(#${id}s)"/></g>
    ${s.extra ? s.extra(g) : ''}${rims}</svg>`;
}

/* ---------- Cart ---------- */

function cartLines() {
  return store.cart.map((line) => ({ ...line, product: productById(line.id) })).filter((l) => l.product);
}

// Standard delivery is free over the threshold; express is always charged.
function shippingPrice(method, amount) {
  return method.id === 'standard' && amount >= FREE_SHIPPING_FROM ? 0 : method.price;
}

function totals(shippingId) {
  const subtotal = cartLines().reduce((sum, l) => sum + l.product.price * l.qty, 0);
  const rate = PROMO_CODES[store.promo] || 0;
  const discount = Math.round(subtotal * rate * 100) / 100;
  const afterDiscount = subtotal - discount;
  const method = SHIPPING.find((m) => m.id === shippingId);
  let shipping = null;
  if (method) shipping = shippingPrice(method, afterDiscount);
  return { subtotal, discount, shipping, total: afterDiscount + (shipping || 0), count: store.cart.reduce((n, l) => n + l.qty, 0) };
}

function addToCart(product, glaze, qty = 1) {
  if (!product.stock) return;
  const line = store.cart.find((l) => l.id === product.id && l.glaze === glaze);
  const inCart = line ? line.qty : 0;
  const allowed = Math.min(qty, product.stock - inCart);
  if (allowed <= 0) { toast(`That's all we have of the ${product.name.toLowerCase()} right now.`); return; }
  if (line) line.qty += allowed;
  else store.cart.push({ id: product.id, glaze, qty: allowed });
  persist();
  renderBadges();
  toast(`Added: ${product.name}, ${GLAZES[glaze].name.toLowerCase()}.`);
}

function setQty(line, qty) {
  const item = store.cart.find((l) => l.id === line.id && l.glaze === line.glaze);
  if (!item) return;
  item.qty = Math.max(0, Math.min(qty, line.product.stock));
  if (!item.qty) store.cart = store.cart.filter((l) => l !== item);
  persist();
  renderBadges();
  renderCart();
  if (currentView() === 'checkout') renderCheckout();
}

function renderBadges() {
  const count = totals().count;
  $('#cart-count').textContent = count || '';
  $('#cart-open').setAttribute('aria-label', count ? `Open cart, ${count} item${count === 1 ? '' : 's'}` : 'Open cart');
  $('#saved-count').textContent = store.saved.length || '';
}

function stepper(value, onChange, label, max) {
  return el('div', { class: 'stepper', role: 'group', 'aria-label': label },
    el('button', { type: 'button', 'aria-label': 'One less', onclick: () => onChange(value - 1) }, '−'),
    el('span', { 'aria-live': 'polite' }, value),
    el('button', { type: 'button', 'aria-label': 'One more', disabled: value >= max, onclick: () => onChange(value + 1) }, '+'));
}

function renderCart() {
  const body = $('#cart-body');
  const lines = cartLines();
  if (!lines.length) {
    body.replaceChildren(el('div', { class: 'cart__empty' },
      el('p', {}, 'Your cart is empty.'),
      el('a', { class: 'btn', href: '#/shop', onclick: closeCart }, 'Browse the shop')));
    return;
  }
  const t = totals();
  const left = FREE_SHIPPING_FROM - (t.subtotal - t.discount);
  body.replaceChildren(
    el('div', { class: 'freebar' },
      el('p', {}, left > 0 ? `Add ${money(left)} more for free standard delivery.` : 'Free standard delivery unlocked.'),
      el('div', { class: 'freebar__track', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(FREE_SHIPPING_FROM), 'aria-valuenow': String(Math.min(FREE_SHIPPING_FROM, Math.round(t.subtotal - t.discount))), 'aria-label': 'Progress to free delivery' },
        el('span', { style: `width:${Math.min(100, ((t.subtotal - t.discount) / FREE_SHIPPING_FROM) * 100)}%` }))),
    el('ul', { class: 'cart__lines' }, lines.map((line) => el('li', { class: 'line' },
      el('a', { class: 'line__art', href: `#/p/${line.id}`, onclick: closeCart, style: `background:${tint(GLAZES[line.glaze].color)}`, html: art(line.product, line.glaze) }),
      el('div', { class: 'line__info' },
        el('a', { href: `#/p/${line.id}`, onclick: closeCart }, el('b', {}, line.product.name)),
        el('p', { class: 'muted small' }, GLAZES[line.glaze].name),
        stepper(line.qty, (q) => setQty(line, q), `Quantity of ${line.product.name}`, line.product.stock)),
      el('div', { class: 'line__end' },
        el('b', {}, money(line.product.price * line.qty)),
        el('button', { type: 'button', class: 'link small', onclick: () => setQty(line, 0) }, 'Remove'))))),
    promoForm(),
    el('dl', { class: 'sums' },
      el('div', {}, el('dt', {}, 'Subtotal'), el('dd', {}, money(t.subtotal))),
      t.discount ? el('div', { class: 'sums__discount' }, el('dt', {}, `Code ${store.promo}`), el('dd', {}, `−${money(t.discount)}`)) : null,
      el('div', {}, el('dt', {}, 'Delivery'), el('dd', {}, left > 0 ? `from ${money(SHIPPING[0].price)}` : 'Free'))),
    el('a', { class: 'btn btn--block', href: '#/checkout', onclick: closeCart }, 'Go to checkout'),
    el('p', { class: 'muted small center' }, 'Taxes included. Returns within 30 days.'));
}

function promoForm() {
  if (store.promo) {
    return el('p', { class: 'promo promo--on' }, el('span', {}, `Code ${store.promo} applied`),
      el('button', { type: 'button', class: 'link small', onclick: () => { store.promo = ''; persist(); refreshTotals(); } }, 'Remove'));
  }
  const input = el('input', { id: `promo-${artId}`, placeholder: 'Discount code', autocomplete: 'off' });
  const error = el('p', { class: 'field-error', role: 'alert' });
  return el('form', {
    class: 'promo',
    onsubmit: (event) => {
      event.preventDefault();
      const code = input.value.trim().toUpperCase();
      if (!PROMO_CODES[code]) { error.textContent = 'That code isn’t valid. Try WELCOME10.'; return; }
      store.promo = code;
      persist();
      refreshTotals();
      toast(`${code} applied: ${PROMO_CODES[code] * 100}% off.`);
    },
  }, el('label', { class: 'sr', for: input.id }, 'Discount code'), input, el('button', { class: 'btn btn--line btn--sm', type: 'submit' }, 'Apply'), error);
}

function refreshTotals() {
  renderCart();
  if (currentView() === 'checkout') renderCheckout();
}

function openCart() {
  renderCart();
  $('#cart').showModal();
}
function closeCart() { const dialog = $('#cart'); if (dialog.open) dialog.close(); }
$('#cart-open').addEventListener('click', openCart);
$('#cart-close').addEventListener('click', closeCart);
$('#cart').addEventListener('click', (event) => { if (event.target === event.currentTarget) closeCart(); });

/* ---------- Product cards ---------- */

function toggleSaved(product) {
  const isSaved = store.saved.includes(product.id);
  store.saved = isSaved ? store.saved.filter((id) => id !== product.id) : [...store.saved, product.id];
  persist();
  renderBadges();
  toast(isSaved ? 'Removed from saved.' : 'Saved for later.');
}

function stockBadge(product) {
  if (!product.stock) return el('span', { class: 'flag flag--out' }, 'Sold out');
  if (product.stock <= 4) return el('span', { class: 'flag flag--low' }, `Only ${product.stock} left`);
  if (product.isNew) return el('span', { class: 'flag' }, 'New');
  return null;
}

function card(product) {
  const glaze = cardGlaze.get(product.id) || product.glazes[0];
  const isSaved = store.saved.includes(product.id);
  const item = el('li', { class: 'pcard' },
    el('a', { class: 'pcard__art', href: `#/p/${product.id}`, style: `background:${tint(GLAZES[glaze].color)}`, html: art(product, glaze), 'aria-label': product.name }),
    stockBadge(product),
    el('button', {
      type: 'button', class: 'heart' + (isSaved ? ' is-on' : ''), 'aria-pressed': String(isSaved), 'aria-label': `Save ${product.name}`,
      onclick: (event) => { toggleSaved(product); const on = store.saved.includes(product.id); event.currentTarget.classList.toggle('is-on', on); event.currentTarget.setAttribute('aria-pressed', String(on)); if (filters.savedOnly) renderShop(); },
      html: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 16.5s-6-3.6-6-8A3.5 3.5 0 0 1 10 6a3.5 3.5 0 0 1 6 2.5c0 4.4-6 8-6 8z"/></svg>',
    }),
    el('div', { class: 'pcard__body' },
      el('div', { class: 'pcard__row' },
        el('a', { href: `#/p/${product.id}` }, el('h3', {}, product.name)),
        el('b', {}, money(product.price))),
      el('div', { class: 'pcard__row' },
        el('div', { class: 'dots', role: 'group', 'aria-label': 'Glaze' }, product.glazes.map((key) => el('button', {
          type: 'button', class: 'dot' + (key === glaze ? ' is-on' : ''), style: `--c:${GLAZES[key].color}`,
          'aria-label': GLAZES[key].name, 'aria-pressed': String(key === glaze),
          onclick: () => { cardGlaze.set(product.id, key); item.replaceWith(card(product)); },
        }))),
        product.stock
          ? el('button', { type: 'button', class: 'quick', onclick: () => addToCart(product, glaze) }, '+ Add')
          : el('span', { class: 'muted small' }, 'Back soon'))));
  return item;
}

/* ---------- Views ---------- */

function parseHash() {
  const raw = location.hash.replace(/^#/, '') || '/';
  const [path, query = ''] = raw.split('?');
  return { path, params: new URLSearchParams(query) };
}

function currentView() {
  const { path } = parseHash();
  if (path.startsWith('/p/')) return 'product';
  if (path === '/shop') return 'shop';
  if (path === '/checkout') return 'checkout';
  if (path === '/thanks') return 'thanks';
  return 'home';
}

function route() {
  const view = currentView();
  const { path, params } = parseHash();
  $$('.view').forEach((v) => { v.hidden = v.dataset.view !== view; });
  closeCart();
  if (view === 'home') renderHome();
  if (view === 'shop') { applyParams(params); renderShop(); }
  if (view === 'product') renderProduct(path.slice(3));
  if (view === 'checkout') renderCheckout();
  if (view === 'thanks') renderThanks();
  if (path === '/#story') requestAnimationFrame(() => $('#story').scrollIntoView({ behavior: 'smooth' }));
  else window.scrollTo(0, 0);
  $$('.header__nav a').forEach((a) => a.toggleAttribute('aria-current', a.getAttribute('href') === location.hash));
}
window.addEventListener('hashchange', route);

function renderHome() {
  const hero = PRODUCTS.find((p) => p.id === 'tall-vase');
  $('#hero-art').innerHTML = `<div class="hero__pot hero__pot--a">${art(hero, 'ink')}</div><div class="hero__pot hero__pot--b">${art(productById('harbour-mug'), 'sea')}</div><div class="hero__pot hero__pot--c">${art(productById('bud-vase'), 'blush')}</div>`;
  $('#story-art').innerHTML = art(productById('serving-bowl'), 'oat');
  $('#kinds').replaceChildren(...Object.entries(CATEGORIES).map(([key, label]) => {
    const sample = PRODUCTS.find((p) => p.category === key);
    const count = PRODUCTS.filter((p) => p.category === key).length;
    return el('li', {}, el('a', { class: 'kind', href: `#/shop?c=${key}` },
      el('span', { class: 'kind__art', style: `background:${tint(GLAZES[sample.glazes[0]].color)}`, html: art(sample, sample.glazes[0]) }),
      el('b', {}, label), el('span', { class: 'muted small' }, `${count} pieces`)));
  }));
  $('#new-grid').replaceChildren(...[...PRODUCTS].sort((a, b) => a.added - b.added).slice(0, 4).map(card));
}

/* Shop and filters */

function applyParams(params) {
  filters.categories = new Set(params.get('c') ? [params.get('c')] : []);
  filters.sort = params.get('sort') || 'featured';
  filters.savedOnly = params.get('saved') === '1';
  filters.query = params.get('q') || '';
  filters.glazes = new Set();
  filters.maxPrice = 70;
  filters.inStock = false;
  $('#search').value = filters.query;
  syncFilterControls();
}

function filteredProducts() {
  const q = filters.query.toLowerCase();
  const list = PRODUCTS.filter((p) =>
    (!filters.categories.size || filters.categories.has(p.category)) &&
    (!filters.glazes.size || p.glazes.some((g) => filters.glazes.has(g))) &&
    p.price <= filters.maxPrice &&
    (!filters.inStock || p.stock > 0) &&
    (!filters.savedOnly || store.saved.includes(p.id)) &&
    (!q || `${p.name} ${CATEGORIES[p.category]} ${p.blurb} ${p.glazes.map((g) => GLAZES[g].name).join(' ')}`.toLowerCase().includes(q)));
  const sorts = {
    featured: (a, b) => (b.stock > 0) - (a.stock > 0),
    new: (a, b) => a.added - b.added,
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
  };
  return list.sort(sorts[filters.sort] || sorts.featured);
}

function renderFilterControls() {
  $('#filter-categories').replaceChildren(...Object.entries(CATEGORIES).map(([key, label]) =>
    el('label', { class: 'check' },
      el('input', { type: 'checkbox', value: key, onchange: (e) => { e.target.checked ? filters.categories.add(key) : filters.categories.delete(key); renderShop(); } }),
      label, el('span', { class: 'muted small' }, PRODUCTS.filter((p) => p.category === key).length))));
  $('#filter-glazes').replaceChildren(...Object.entries(GLAZES).map(([key, g]) =>
    el('button', {
      type: 'button', class: 'swatch', style: `--c:${g.color}`, 'aria-pressed': 'false', 'data-glaze': key, title: g.name,
      onclick: (e) => { filters.glazes.has(key) ? filters.glazes.delete(key) : filters.glazes.add(key); e.currentTarget.setAttribute('aria-pressed', String(filters.glazes.has(key))); renderShop(); },
    }, el('span', { class: 'sr' }, g.name))));
}

function syncFilterControls() {
  $$('#filter-categories input').forEach((input) => { input.checked = filters.categories.has(input.value); });
  $$('#filter-glazes .swatch').forEach((b) => b.setAttribute('aria-pressed', String(filters.glazes.has(b.dataset.glaze))));
  $('#filter-price').value = filters.maxPrice;
  $('#price-value').textContent = money(filters.maxPrice);
  $('#filter-stock').checked = filters.inStock;
  $('#filter-saved').checked = filters.savedOnly;
  $('#sort').value = filters.sort;
}

function renderShop() {
  const list = filteredProducts();
  const one = filters.categories.size === 1 ? CATEGORIES[[...filters.categories][0]] : null;
  $('#shop-title').textContent = filters.savedOnly ? 'Saved pieces' : filters.query ? `Results for “${filters.query}”` : one || 'All pieces';
  $('#shop-count').textContent = `${list.length} piece${list.length === 1 ? '' : 's'}`;
  const grid = $('#shop-grid');
  grid.replaceChildren(...list.map(card));
  if (!list.length) grid.append(el('li', { class: 'none' }, el('p', {}, 'Nothing matches those filters.'), el('button', { type: 'button', class: 'link', onclick: clearFilters }, 'Clear all filters')));
}

function clearFilters() {
  filters.categories.clear(); filters.glazes.clear();
  filters.maxPrice = 70; filters.inStock = false; filters.savedOnly = false; filters.query = '';
  $('#search').value = '';
  syncFilterControls();
  renderShop();
}

$('#filter-price').addEventListener('input', (e) => { filters.maxPrice = Number(e.target.value); $('#price-value').textContent = money(filters.maxPrice); renderShop(); });
$('#filter-stock').addEventListener('change', (e) => { filters.inStock = e.target.checked; renderShop(); });
$('#filter-saved').addEventListener('change', (e) => { filters.savedOnly = e.target.checked; renderShop(); });
$('#sort').addEventListener('change', (e) => { filters.sort = e.target.value; renderShop(); });
$('#filters-clear').addEventListener('click', clearFilters);
$('#filters-toggle').addEventListener('click', (e) => {
  const open = $('#filters').classList.toggle('is-open');
  e.currentTarget.setAttribute('aria-expanded', String(open));
});
$('#search').addEventListener('input', (e) => {
  filters.query = e.target.value.trim();
  if (currentView() !== 'shop') {
    history.replaceState(null, '', `#/shop?q=${encodeURIComponent(filters.query)}`);
    $$('.view').forEach((v) => { v.hidden = v.dataset.view !== 'shop'; });
  }
  renderShop();
});

/* Product page */

function renderProduct(id) {
  const product = productById(id);
  const box = $('#product');
  if (!product) {
    box.replaceChildren(el('div', { class: 'none' }, el('h1', {}, 'We couldn’t find that piece.'), el('a', { class: 'btn', href: '#/shop' }, 'Back to the shop')));
    $('#related').replaceChildren();
    return;
  }
  document.title = `${product.name} · Pebblework (concept shop)`;
  let glaze = cardGlaze.get(product.id) || product.glazes[0];
  let qty = 1;
  const artBox = el('div', { class: 'product__art' });
  const glazeName = el('b', {});
  const qtyBox = el('div', {});

  const paint = () => {
    artBox.style.background = tint(GLAZES[glaze].color);
    artBox.innerHTML = art(product, glaze);
    glazeName.textContent = GLAZES[glaze].name;
    qtyBox.replaceChildren(stepper(qty, (q) => { qty = Math.max(1, Math.min(q, product.stock)); paint(); }, 'Quantity', product.stock));
  };

  const options = el('div', { class: 'glaze-options', role: 'radiogroup', 'aria-label': 'Glaze' }, product.glazes.map((key) => el('label', { class: 'glaze-option' },
    el('input', { type: 'radio', name: 'glaze', value: key, checked: key === glaze, onchange: () => { glaze = key; cardGlaze.set(product.id, key); paint(); } }),
    el('span', { class: 'swatch', style: `--c:${GLAZES[key].color}`, 'aria-hidden': 'true' }),
    el('span', { class: 'sr' }, GLAZES[key].name))));

  const stockNote = !product.stock
    ? el('p', { class: 'stock stock--out' }, 'Sold out. The next firing is in about two weeks.')
    : el('p', { class: 'stock' + (product.stock <= 4 ? ' stock--low' : '') },
      product.stock <= 4 ? `Only ${product.stock} left. ` : 'In stock. ', 'Leaves the studio in 1–3 working days.');

  const buy = product.stock
    ? el('div', { class: 'buy' }, qtyBox, el('button', { type: 'button', class: 'btn btn--grow', onclick: () => { addToCart(product, glaze, qty); openCart(); } }, 'Add to cart'))
    : notifyForm(product);

  const isSaved = store.saved.includes(product.id);
  box.replaceChildren(
    artBox,
    el('div', { class: 'product__info' },
      el('a', { class: 'crumb', href: `#/shop?c=${product.category}` }, `← ${CATEGORIES[product.category]}`),
      el('h1', {}, product.name),
      el('p', { class: 'product__price' }, money(product.price)),
      el('p', { class: 'lead' }, product.blurb),
      el('p', { class: 'option-label' }, 'Glaze: ', glazeName),
      options,
      stockNote,
      buy,
      el('button', {
        type: 'button', class: 'link save-link', 'aria-pressed': String(isSaved),
        onclick: (e) => { toggleSaved(product); const on = store.saved.includes(product.id); e.currentTarget.setAttribute('aria-pressed', String(on)); e.currentTarget.textContent = on ? '♥ Saved' : '♡ Save for later'; },
      }, isSaved ? '♥ Saved' : '♡ Save for later'),
      el('ul', { class: 'details' }, product.details.map((d) => el('li', {}, d))),
      el('details', {}, el('summary', {}, 'Delivery and returns'),
        el('p', {}, `Standard delivery ${money(SHIPPING[0].price)}, free over ${money(FREE_SHIPPING_FROM)}. Express ${money(SHIPPING[1].price)}. Every piece is wrapped in recycled paper. Return anything unused within 30 days.`)),
      el('details', {}, el('summary', {}, 'Care'),
        el('p', {}, 'Stoneware is tough, but sudden temperature changes are not its friend: don’t pour boiling water into a cold mug straight from the fridge. Glazes are food-safe and lead-free.'))));
  paint();

  const related = PRODUCTS.filter((p) => p.id !== product.id && p.category !== product.category && p.stock).slice(0, 4);
  $('#related').replaceChildren(...related.map(card));
}

function notifyForm(product) {
  const input = el('input', { type: 'email', placeholder: 'you@example.com', required: true, 'aria-label': 'Email for a restock alert' });
  return el('form', {
    class: 'notify',
    onsubmit: (e) => {
      e.preventDefault();
      if (!input.checkValidity()) { input.reportValidity(); return; }
      input.value = '';
      toast(`We’d email you when the ${product.name.toLowerCase()} is back. (Concept shop: nothing is sent.)`);
    },
  }, input, el('button', { class: 'btn', type: 'submit' }, 'Email me when it’s back'));
}

/* Checkout */

const COUNTRIES = ['Portugal', 'Spain', 'France', 'Germany', 'Netherlands', 'Ireland', 'Italy', 'Poland', 'Ukraine', 'United Kingdom'];
const checkoutForm = { email: '', name: '', address: '', city: '', postcode: '', country: 'Portugal', shipping: 'standard' };

function field(id, label, attrs = {}) {
  return el('div', { class: 'field' },
    el('label', { for: `co-${id}` }, label),
    el('input', {
      id: `co-${id}`, name: id, value: checkoutForm[id], required: true, ...attrs,
      oninput: (e) => { checkoutForm[id] = e.target.value; e.target.removeAttribute('aria-invalid'); e.target.nextElementSibling.textContent = ''; },
    }),
    el('p', { class: 'field-error', id: `co-${id}-error`, role: 'alert' }));
}

function validateCheckout(form) {
  const rules = {
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Enter an email like you@example.com.',
    name: (v) => v.trim().length > 1 || 'Enter your full name.',
    address: (v) => v.trim().length > 4 || 'Enter a street and number.',
    city: (v) => v.trim().length > 1 || 'Enter your city.',
    postcode: (v) => /^[A-Za-z0-9 -]{3,10}$/.test(v.trim()) || 'Enter a postcode.',
  };
  let firstBad = null;
  for (const [name, check] of Object.entries(rules)) {
    const input = form.elements[name];
    const result = check(input.value);
    const error = $(`#co-${name}-error`);
    if (result === true) { input.removeAttribute('aria-invalid'); error.textContent = ''; continue; }
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', error.id);
    error.textContent = result;
    firstBad = firstBad || input;
  }
  if (firstBad) firstBad.focus();
  return !firstBad;
}

function renderCheckout() {
  const box = $('#checkout');
  const lines = cartLines();
  if (!lines.length) {
    box.replaceChildren(el('div', { class: 'none' }, el('h1', {}, 'Your cart is empty'), el('p', { class: 'muted' }, 'Add something you like, then come back here.'), el('a', { class: 'btn', href: '#/shop' }, 'Browse the shop')));
    return;
  }
  const t = totals(checkoutForm.shipping);
  const afterDiscount = t.subtotal - t.discount;

  const form = el('form', {
    class: 'checkout__form', novalidate: true,
    onsubmit: (e) => {
      e.preventDefault();
      if (!validateCheckout(e.target)) return;
      placeOrder();
    },
  },
  el('h1', {}, 'Checkout'),
  el('fieldset', {}, el('legend', {}, 'Contact'), field('email', 'Email', { type: 'email', autocomplete: 'email' })),
  el('fieldset', {}, el('legend', {}, 'Delivery address'),
    field('name', 'Full name', { autocomplete: 'name' }),
    field('address', 'Street and number', { autocomplete: 'street-address' }),
    el('div', { class: 'row' }, field('city', 'City', { autocomplete: 'address-level2' }), field('postcode', 'Postcode', { autocomplete: 'postal-code' })),
    el('div', { class: 'field' }, el('label', { for: 'co-country' }, 'Country'),
      el('select', { id: 'co-country', autocomplete: 'country-name', onchange: (e) => { checkoutForm.country = e.target.value; } },
        COUNTRIES.map((c) => el('option', { selected: c === checkoutForm.country }, c))))),
  el('fieldset', {}, el('legend', {}, 'Delivery'),
    el('div', { class: 'ship-options' }, SHIPPING.map((m) => {
      const price = shippingPrice(m, afterDiscount) === 0 ? 'Free' : money(m.price);
      return el('label', { class: 'ship' },
        el('input', { type: 'radio', name: 'shipping', value: m.id, checked: m.id === checkoutForm.shipping, onchange: () => { checkoutForm.shipping = m.id; renderCheckout(); } }),
        el('span', {}, el('b', {}, m.name), el('span', { class: 'muted small' }, m.detail)),
        el('b', {}, price));
    }))),
  el('fieldset', {}, el('legend', {}, 'Payment'),
    el('div', { class: 'pay-note' },
      el('span', { class: 'flag flag--demo' }, 'Concept shop'),
      el('p', {}, 'In a real shop this step opens a secure payment page from the payment provider (for example Stripe), so card details never touch the shop’s own server.'),
      el('p', { class: 'muted small' }, 'Here no payment is taken and nothing is charged. Placing the order shows what the customer sees next.'))),
  el('button', { class: 'btn btn--block btn--big', type: 'submit' }, `Place order · ${money(t.total)}`));

  const summary = el('aside', { class: 'summary', 'aria-label': 'Order summary' },
    el('h2', {}, 'Order summary'),
    el('ul', { class: 'summary__lines' }, lines.map((l) => el('li', {},
      el('span', { class: 'summary__art', style: `background:${tint(GLAZES[l.glaze].color)}`, html: art(l.product, l.glaze) }, el('em', {}, l.qty)),
      el('span', {}, el('b', {}, l.product.name), el('span', { class: 'muted small' }, GLAZES[l.glaze].name)),
      el('b', {}, money(l.product.price * l.qty))))),
    promoForm(),
    el('dl', { class: 'sums' },
      el('div', {}, el('dt', {}, 'Subtotal'), el('dd', {}, money(t.subtotal))),
      t.discount ? el('div', { class: 'sums__discount' }, el('dt', {}, `Code ${store.promo}`), el('dd', {}, `−${money(t.discount)}`)) : null,
      el('div', {}, el('dt', {}, 'Delivery'), el('dd', {}, t.shipping ? money(t.shipping) : 'Free')),
      el('div', { class: 'sums__total' }, el('dt', {}, 'Total'), el('dd', {}, money(t.total)))),
    el('p', { class: 'muted small' }, 'Prices include VAT.'));

  // Keep what the visitor typed when the summary re-renders (shipping or promo changes).
  const focusedId = document.activeElement?.id;
  box.replaceChildren(form, summary);
  if (focusedId && $(`#${focusedId}`)) $(`#${focusedId}`).focus();
}

function placeOrder() {
  const t = totals(checkoutForm.shipping);
  store.lastOrder = {
    number: `PW-${String(Math.floor(1000 + Math.random() * 9000))}`,
    name: checkoutForm.name.trim().split(/\s+/)[0],
    email: checkoutForm.email,
    city: checkoutForm.city,
    shipping: SHIPPING.find((m) => m.id === checkoutForm.shipping),
    lines: cartLines().map((l) => ({ name: l.product.name, glaze: GLAZES[l.glaze].name, qty: l.qty, price: l.product.price * l.qty })),
    total: t.total,
  };
  store.cart = [];
  store.promo = '';
  persist();
  renderBadges();
  location.hash = '#/thanks';
}

function renderThanks() {
  const order = store.lastOrder;
  const box = $('#thanks');
  if (!order) {
    box.replaceChildren(el('div', { class: 'none' }, el('h1', {}, 'No order yet'), el('a', { class: 'btn', href: '#/shop' }, 'Browse the shop')));
    return;
  }
  const when = order.shipping.id === 'pickup' ? 'It will be ready at the studio tomorrow after 12:00.' : `It goes out by ${order.shipping.name.toLowerCase()} delivery, ${order.shipping.detail}.`;
  box.replaceChildren(
    el('div', { class: 'thanks__mark', 'aria-hidden': 'true' }, '✓'),
    el('p', { class: 'eyebrow' }, `Order ${order.number}`),
    el('h1', {}, `Thank you, ${order.name}.`),
    el('p', { class: 'lead' }, `We’re wrapping your order now. ${when}`),
    el('ul', { class: 'thanks__lines' }, order.lines.map((l) => el('li', {}, el('span', {}, `${l.qty} × ${l.name}, ${l.glaze.toLowerCase()}`), el('b', {}, money(l.price))))),
    el('p', { class: 'thanks__total' }, el('span', {}, 'Order total'), el('b', {}, money(order.total))),
    el('p', { class: 'muted small' }, `Concept shop: no payment was taken and no email goes to ${order.email}. A real shop would send the receipt and tracking link there.`),
    el('a', { class: 'btn', href: '#/shop' }, 'Keep browsing'));
}

/* ---------- Start ---------- */
renderFilterControls();
renderBadges();
route();
