/* Northfield Homes — concept estate-agency site by Zenterra IT. Listings are invented; nothing is sent. */

const LISTINGS = [
  { id: 1, title: 'Victorian terrace', area: 'Old Town', street: 'Mill Lane', type: 'House', beds: 3, baths: 1, sqm: 104, price: 425000, days: 2, wall: '#c9785a', roof: '#4a3a34', floors: 2 },
  { id: 2, title: 'Riverside apartment', area: 'Riverside', street: 'Quay Street', type: 'Flat', beds: 2, baths: 2, sqm: 78, price: 315000, days: 5, wall: '#7ea0b8', roof: '#2e4057', floors: 4 },
  { id: 3, title: 'Family home with garden', area: 'Hillcrest', street: 'Orchard Rise', type: 'House', beds: 4, baths: 2, sqm: 148, price: 610000, days: 1, wall: '#e3d5b8', roof: '#5b4636', floors: 2 },
  { id: 4, title: 'Studio near the station', area: 'Old Town', street: 'Station Road', type: 'Flat', beds: 1, baths: 1, sqm: 38, price: 168000, days: 9, wall: '#b8a5c9', roof: '#3d3150', floors: 3 },
  { id: 5, title: 'Detached cottage', area: 'Hillcrest', street: 'Church Walk', type: 'House', beds: 3, baths: 2, sqm: 121, price: 535000, days: 12, wall: '#f0e6d2', roof: '#6b4f3a', floors: 1 },
  { id: 6, title: 'Penthouse with terrace', area: 'Riverside', street: 'Harbour View', type: 'Flat', beds: 3, baths: 2, sqm: 132, price: 845000, days: 3, wall: '#9cb8a6', roof: '#28443a', floors: 5 },
  { id: 7, title: 'Semi-detached, renovated', area: 'Riverside', street: 'Willow Close', type: 'House', beds: 3, baths: 1, sqm: 96, price: 389000, days: 7, wall: '#d9a679', roof: '#4b3b2f', floors: 2 },
  { id: 8, title: 'Garden flat', area: 'Hillcrest', street: 'Elm Gardens', type: 'Flat', beds: 2, baths: 1, sqm: 64, price: 245000, days: 15, wall: '#a7c4c2', roof: '#2f4b4a', floors: 2 },
  { id: 9, title: 'Townhouse on the square', area: 'Old Town', street: 'Market Square', type: 'House', beds: 5, baths: 3, sqm: 190, price: 720000, days: 4, wall: '#c2b2a0', roof: '#3a3330', floors: 3 },
];

const $ = (s) => document.querySelector(s);
const gbp = (n) => '£' + Math.round(n).toLocaleString('en-GB');
const short = (n) => n >= 1e6 ? `£${(n / 1e6).toFixed(1)}m` : `£${Math.round(n / 1000)}k`;
const filters = { q: '', type: '', beds: 0, max: 900000, sort: 'new' };
const saved = new Set();

function toast(text) {
  const t = $('#toast'); t.textContent = text; t.classList.add('is-on');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => t.classList.remove('is-on'), 3000);
}

// A simple house or block drawn from the listing's colours.
function art(l) {
  const sky = '<rect width="320" height="200" fill="#e8eef3"/><circle cx="270" cy="44" r="18" fill="#f7e3a3"/>';
  const ground = '<rect y="172" width="320" height="28" fill="#b9cba4"/>';
  let body;
  if (l.type === 'Flat') {
    const h = 26 * l.floors + 20;
    const windows = Array.from({ length: l.floors }, (_, f) => [0, 1, 2].map((c) => `<rect x="${118 + c * 30}" y="${172 - h + 16 + f * 26}" width="16" height="14" rx="2" fill="#fdf3d6"/>`).join('')).join('');
    body = `<rect x="104" y="${172 - h}" width="112" height="${h}" fill="${l.wall}"/><rect x="100" y="${168 - h}" width="120" height="8" fill="${l.roof}"/>${windows}`;
  } else {
    const h = l.floors * 34 + 10;
    const top = 172 - h;
    const windows = Array.from({ length: l.floors }, (_, f) => `<rect x="112" y="${top + 12 + f * 34}" width="20" height="18" rx="2" fill="#fdf3d6"/><rect x="188" y="${top + 12 + f * 34}" width="20" height="18" rx="2" fill="#fdf3d6"/>`).join('');
    body = `<polygon points="90,${top} 160,${top - 46} 230,${top}" fill="${l.roof}"/><rect x="98" y="${top}" width="124" height="${h}" fill="${l.wall}"/>${windows}<rect x="150" y="${172 - 34}" width="20" height="34" fill="${l.roof}"/>
      <circle cx="62" cy="150" r="22" fill="#7f9c6b"/><rect x="59" y="160" width="6" height="14" fill="#6b4f3a"/>`;
  }
  return `<svg viewBox="0 0 320 200" role="img" aria-label="Illustration of ${l.title}">${sky}${ground}${body}</svg>`;
}

function visibleListings() {
  const q = filters.q.toLowerCase();
  const list = LISTINGS.filter((l) => (!q || `${l.area} ${l.street} ${l.title}`.toLowerCase().includes(q))
    && (!filters.type || l.type === filters.type) && l.beds >= filters.beds && l.price <= filters.max);
  const order = { new: (a, b) => a.days - b.days, low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price };
  return list.sort(order[filters.sort]);
}

function render() {
  const list = visibleListings();
  $('#result-title').textContent = `${list.length} ${list.length === 1 ? 'home' : 'homes'} for sale${filters.q ? ` in “${filters.q}”` : ''}`;
  $('#max-label').textContent = short(filters.max);
  $('#listings').innerHTML = list.length ? list.map((l) => `
    <li class="card">
      <button class="card__open" type="button" data-id="${l.id}" aria-label="Open ${l.title}, ${gbp(l.price)}">${art(l)}</button>
      ${l.days <= 3 ? '<span class="flag">New</span>' : ''}
      <button class="save${saved.has(l.id) ? ' is-on' : ''}" type="button" data-save="${l.id}" aria-pressed="${saved.has(l.id)}" aria-label="Save ${l.title}">♥</button>
      <div class="card__body">
        <p class="price">${gbp(l.price)}</p>
        <h3>${l.title}</h3>
        <p class="muted">${l.street}, ${l.area}</p>
        <p class="meta"><span>${l.beds} bed</span><span>${l.baths} bath</span><span>${l.sqm} m²</span></p>
      </div>
    </li>`).join('') : '<li class="none">No homes match. Try a higher price or fewer bedrooms.</li>';
  document.querySelectorAll('[data-id]').forEach((b) => b.addEventListener('click', () => openListing(Number(b.dataset.id))));
  document.querySelectorAll('[data-save]').forEach((b) => b.addEventListener('click', () => {
    const id = Number(b.dataset.save);
    saved.has(id) ? saved.delete(id) : saved.add(id);
    b.classList.toggle('is-on', saved.has(id)); b.setAttribute('aria-pressed', String(saved.has(id)));
    toast(saved.has(id) ? 'Saved. We’ll tell you if the price changes.' : 'Removed from saved.');
  }));
}

function monthly(principal, ratePct, years) {
  const r = ratePct / 100 / 12, n = years * 12;
  return r === 0 ? principal / n : (principal * r) / (1 - Math.pow(1 + r, -n));
}

function openListing(id) {
  const l = LISTINGS.find((x) => x.id === id);
  const dialog = $('#listing-dialog');
  dialog.innerHTML = `
    <form method="dialog" class="modal__inner">
      <button class="modal__close" value="close" aria-label="Close">×</button>
      <div class="modal__art">${art(l)}</div>
      <div class="modal__body">
        <p class="price">${gbp(l.price)}</p>
        <h2 id="d-title">${l.title}</h2>
        <p class="muted">${l.street}, ${l.area} · ${l.type} · ${l.beds} bed · ${l.baths} bath · ${l.sqm} m² · ${gbp(l.price / l.sqm)} per m²</p>
        <div class="mortgage">
          <h3>Mortgage calculator</h3>
          <label>Deposit <b id="m-dep-label"></b><input type="range" id="m-dep" min="5" max="50" step="1" value="15"></label>
          <label>Interest rate <b id="m-rate-label"></b><input type="range" id="m-rate" min="1" max="8" step="0.1" value="4.5"></label>
          <label>Term <b id="m-term-label"></b><input type="range" id="m-term" min="10" max="35" step="1" value="25"></label>
          <p class="mortgage__out"><span>Monthly payment</span><b id="m-out"></b></p>
          <p class="muted small" id="m-note"></p>
        </div>
        <button class="btn btn--block" type="button" id="viewing">Book a viewing</button>
      </div>
    </form>`;
  const update = () => {
    const dep = Number($('#m-dep').value), rate = Number($('#m-rate').value), term = Number($('#m-term').value);
    const loan = l.price * (1 - dep / 100);
    $('#m-dep-label').textContent = `${dep}% · ${gbp(l.price * dep / 100)}`;
    $('#m-rate-label').textContent = `${rate.toFixed(1)}%`;
    $('#m-term-label').textContent = `${term} years`;
    $('#m-out').textContent = gbp(monthly(loan, rate, term));
    $('#m-note').textContent = `Borrowing ${gbp(loan)}. An illustration, not mortgage advice.`;
  };
  ['#m-dep', '#m-rate', '#m-term'].forEach((s) => $(s).addEventListener('input', update));
  update();
  $('#viewing').addEventListener('click', () => { dialog.close(); toast(`Viewing request for ${l.street} noted. (Concept: nothing is sent.)`); });
  dialog.showModal();
}

$('#search-form').addEventListener('submit', (e) => {
  e.preventDefault();
  filters.q = $('#q').value.trim(); filters.type = $('#type').value; filters.beds = Number($('#beds').value);
  render(); $('#search').scrollIntoView({ behavior: 'smooth' });
});
$('#max').addEventListener('input', (e) => { filters.max = Number(e.target.value); render(); });
$('#sort').addEventListener('change', (e) => { filters.sort = e.target.value; render(); });
$('#listing-dialog').addEventListener('click', (e) => { if (e.target === e.currentTarget) e.currentTarget.close(); });

$('#val-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const error = !/^[A-Za-z]{1,2}\d[A-Za-z\d]? ?\d[A-Za-z]{2}$/.test($('#v-postcode').value.trim()) ? 'Enter a postcode like NF1 2AB.'
    : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($('#v-email').value) ? 'Enter an email like you@example.com.' : '';
  $('#v-error').textContent = error;
  if (error) return;
  toast('Thanks! A local agent would email you within 24 hours. (Concept: nothing is sent.)');
  e.target.reset();
});

render();
