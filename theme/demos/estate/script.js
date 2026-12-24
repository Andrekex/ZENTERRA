/* Northfield Homes — concept estate-agency site by Zenterra IT. Listings are invented; nothing is sent. */

// ---------------------------------------------------------------- data
// has: garden, parking, balcony, pets, nochain. tax: council tax a year. charge: service charge a month. x, y: place on the map.
const LISTINGS = [
  { id: 1, title: 'Victorian terrace', area: 'Old Town', street: 'Mill Lane', type: 'House', beds: 3, baths: 1, sqm: 104, price: 425000, days: 2, wall: '#c9785a', roof: '#4a3a34', floors: 2, epc: 'D', tax: 1980, charge: 0, station: 6, has: ['garden', 'nochain'], x: 452, y: 236, about: 'Original fireplaces, a new kitchen at the back and a south-facing yard. The box room makes a good office.' },
  { id: 2, title: 'Riverside apartment', area: 'Riverside', street: 'Quay Street', type: 'Flat', beds: 2, baths: 2, sqm: 78, price: 315000, days: 5, wall: '#7ea0b8', roof: '#2e4057', floors: 4, epc: 'B', tax: 1760, charge: 145, station: 11, has: ['balcony', 'parking'], x: 214, y: 210, about: 'Third floor with a lift, a balcony over the water and one space in the garage underneath.' },
  { id: 3, title: 'Family home with garden', area: 'Hillcrest', street: 'Orchard Rise', type: 'House', beds: 4, baths: 2, sqm: 148, price: 610000, days: 1, wall: '#d8c49c', roof: '#5b4636', floors: 2, epc: 'C', tax: 2640, charge: 0, station: 18, has: ['garden', 'parking'], x: 652, y: 106, about: 'A quiet cul-de-sac, five minutes’ walk from the primary school. The loft already has plans approved.' },
  { id: 4, title: 'Studio near the station', area: 'Old Town', street: 'Station Road', type: 'Flat', beds: 1, baths: 1, sqm: 38, price: 168000, days: 9, wall: '#b8a5c9', roof: '#3d3150', floors: 3, epc: 'C', tax: 1320, charge: 90, station: 2, has: ['nochain'], x: 520, y: 316, about: 'Two minutes from the platform. Double glazing keeps the trains outside.' },
  { id: 5, title: 'Detached cottage', area: 'Hillcrest', street: 'Church Walk', type: 'House', beds: 3, baths: 2, sqm: 121, price: 535000, days: 12, wall: '#efe0c2', roof: '#6b4f3a', floors: 1, epc: 'E', tax: 2420, charge: 0, station: 22, has: ['garden', 'parking', 'nochain'], x: 716, y: 206, about: 'Everything on one floor, thick walls and an old apple tree. The heating is due an upgrade, and the price says so.' },
  { id: 6, title: 'Penthouse with terrace', area: 'Riverside', street: 'Harbour View', type: 'Flat', beds: 3, baths: 2, sqm: 132, price: 845000, days: 3, wall: '#9cb8a6', roof: '#28443a', floors: 5, epc: 'A', tax: 3080, charge: 310, station: 9, has: ['balcony', 'parking'], x: 150, y: 306, about: 'The whole top floor, with a terrace on three sides. Sunset over the harbour, sunrise over the hills.' },
  { id: 7, title: 'Semi-detached, renovated', area: 'Riverside', street: 'Willow Close', type: 'House', beds: 3, baths: 1, sqm: 96, price: 389000, days: 7, wall: '#d9a679', roof: '#4b3b2f', floors: 2, epc: 'B', tax: 1860, charge: 0, station: 14, has: ['garden', 'parking'], x: 262, y: 96, about: 'Rewired, insulated and replumbed last year. You would only need to unpack.' },
  { id: 8, title: 'Garden flat', area: 'Hillcrest', street: 'Elm Gardens', type: 'Flat', beds: 2, baths: 1, sqm: 64, price: 245000, days: 15, wall: '#a7c4c2', roof: '#2f4b4a', floors: 2, epc: 'D', tax: 1540, charge: 60, station: 16, has: ['garden', 'nochain'], x: 604, y: 196, about: 'Ground floor with its own front door and a private garden: rare at this price.' },
  { id: 9, title: 'Townhouse on the square', area: 'Old Town', street: 'Market Square', type: 'House', beds: 5, baths: 3, sqm: 190, price: 720000, days: 4, wall: '#c2b2a0', roof: '#3a3330', floors: 3, epc: 'C', tax: 3240, charge: 0, station: 5, has: ['garden'], x: 412, y: 306, about: 'Four floors of space above the Saturday market. The top floor works as a separate flat.' },
  { id: 21, rent: true, title: 'Bright one-bed', area: 'Old Town', street: 'Station Road', type: 'Flat', beds: 1, baths: 1, sqm: 45, price: 875, days: 1, wall: '#c9b48f', roof: '#4d3f33', floors: 3, epc: 'C', tax: 1320, charge: 0, station: 3, has: ['pets'], x: 540, y: 270, about: 'Second floor, morning sun and a real kitchen with a window. Unfurnished.' },
  { id: 22, rent: true, title: 'Two-bed by the water', area: 'Riverside', street: 'Quay Street', type: 'Flat', beds: 2, baths: 1, sqm: 70, price: 1250, days: 4, wall: '#87a9c0', roof: '#2b4258', floors: 4, epc: 'B', tax: 1760, charge: 0, station: 10, has: ['balcony', 'parking'], x: 184, y: 160, about: 'Furnished, with a balcony big enough for dinner. Bikes live in the locked store downstairs.' },
  { id: 23, rent: true, title: 'Terraced house', area: 'Old Town', street: 'Weaver Street', type: 'House', beds: 3, baths: 1, sqm: 92, price: 1480, days: 6, wall: '#bd6f58', roof: '#3f322d', floors: 2, epc: 'D', tax: 1980, charge: 0, station: 8, has: ['garden', 'pets'], x: 430, y: 176, about: 'A long let from a landlord who lives two streets away and fixes things himself.' },
  { id: 24, rent: true, title: 'House with garage', area: 'Hillcrest', street: 'Beacon Road', type: 'House', beds: 4, baths: 2, sqm: 135, price: 1950, days: 8, wall: '#dfcfae', roof: '#5a4738', floors: 2, epc: 'C', tax: 2640, charge: 0, station: 20, has: ['garden', 'parking', 'pets'], x: 690, y: 146, about: 'Big garden, bigger garage and a view of the whole town from the bedroom.' },
  { id: 25, rent: true, title: 'Compact studio', area: 'Riverside', street: 'Lock Lane', type: 'Flat', beds: 1, baths: 1, sqm: 34, price: 720, days: 11, wall: '#a9c1a4', roof: '#35503f', floors: 3, epc: 'B', tax: 1320, charge: 0, station: 12, has: ['balcony'], x: 250, y: 290, about: 'Small and well planned: a fold-down table, a proper shower and heating that costs little.' },
];
const FEATURES = [['garden', 'Garden'], ['parking', 'Parking'], ['balcony', 'Balcony'], ['pets', 'Pets welcome'], ['nochain', 'No chain']];
const AREAS = {
  Riverside: { text: 'New flats, old warehouses and a path along the water. Quiet on weekdays, busy when the sun is out.', good: 'Walks, restaurants, new buildings', bad: 'Parking on summer weekends', school: 'Quayside Primary, 8 min' },
  'Old Town': { text: 'Everything on foot: the station, the market, the pubs. Streets are narrow, and so are some staircases.', good: 'Trains, shops, character', bad: 'Few gardens, little parking', school: 'St Anne’s Primary, 6 min' },
  Hillcrest: { text: 'Gardens, schools and views. You will want a car or strong legs for the way back up.', good: 'Space, schools, air', bad: '15–20 minutes to the station', school: 'Hillcrest Primary, 5 min' },
};
const ENERGY = { A: 75, B: 95, C: 125, D: 160, E: 205 }; // a month, for a 100 m² home
const MODES = { buy: { min: 150000, max: 900000, step: 25000 }, rent: { min: 700, max: 2000, step: 50 } };
const STORE = 'northfield-v1';

// ---------------------------------------------------------------- helpers
const $ = (s) => document.querySelector(s);
const gbp = (n) => '£' + Math.round(n).toLocaleString('en-GB');
const short = (n) => (n >= 1e6 ? `£${(n / 1e6).toFixed(1)}m` : n >= 10000 ? `£${Math.round(n / 1000)}k` : gbp(n));
const priceOf = (l) => (l.rent ? `${gbp(l.price)}<small> a month</small>` : gbp(l.price));
const find = (id) => LISTINGS.find((l) => l.id === Number(id));
const bedsText = (l) => `${l.beds} bed`;
const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const my = (() => { try { return { saved: [], viewings: [], ...JSON.parse(localStorage.getItem(STORE)) }; } catch { return { saved: [], viewings: [] }; } })();
my.viewings = my.viewings.filter((v) => v.date >= new Date().setHours(0, 0, 0, 0)); // past viewings drop off the list
const store = () => { try { localStorage.setItem(STORE, JSON.stringify(my)); } catch { /* private mode: keep going without saving */ } };

function toast(text) {
  const t = $('#toast'); t.textContent = text;
  // As a popover it stays above an open dialog.
  if (t.showPopover) { if (t.matches(':popover-open')) t.hidePopover(); t.showPopover(); }
  t.classList.add('is-on');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => t.classList.remove('is-on'), 3200);
}
function draw(box, html) {
  const key = box.contains(document.activeElement) && document.activeElement.dataset.k;
  box.innerHTML = html;
  if (key) box.querySelector(`[data-k="${key}"]`)?.focus({ preventScroll: true });
}
function pick(box, handler) {
  $(box).addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b && !b.disabled) handler(b.dataset.k); });
}
const seg = (list, on) => list.map(([id, label]) => `<button type="button" data-k="${id}" aria-pressed="${id === on}">${label}</button>`).join('');

// ---------------------------------------------------------------- pictures and floor plans, drawn from the data
const skyOf = (l) => (l.id % 3 ? '#e3ecf4' : '#f6e6d6');
function art(l) {
  const sky = `<rect width="320" height="200" fill="${skyOf(l)}"/><circle cx="${270 - (l.id % 4) * 14}" cy="42" r="17" fill="#f7dc94"/><path d="M0 150 Q80 ${112 + (l.id % 5) * 6} 170 146 T320 132 V200 H0Z" fill="#c9d9c4"/>`;
  const ground = '<rect y="172" width="320" height="28" fill="#a9c092"/><rect y="186" width="320" height="14" fill="#c5c9cf"/>';
  const tree = (x, s) => `<g transform="translate(${x} 174) scale(${s})"><rect x="-3" y="-26" width="6" height="26" fill="#6b4f3a"/><circle cy="-38" r="20" fill="#7f9c6b"/><circle cx="-11" cy="-30" r="13" fill="#6f8c5c"/></g>`;
  const win = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#fdf3d6" stroke="#fff" stroke-width="2"/><path d="M${x + w / 2} ${y}v${h}" stroke="#fff" stroke-width="1.5"/>`;
  let body;
  if (l.type === 'Flat') {
    const h = 26 * l.floors + 20, top = 172 - h;
    const rows = Array.from({ length: l.floors }, (_, f) => [0, 1, 2, 3].map((c) => win(105 + c * 29, top + 14 + f * 26, 18, 14)).join('') + (l.has.includes('balcony') ? `<path d="M101 ${top + 31 + f * 26}h26M188 ${top + 31 + f * 26}h26" stroke="${l.roof}" stroke-width="3"/>` : '')).join('');
    body = `<rect x="94" y="${top}" width="132" height="${h}" fill="${l.wall}"/><rect x="196" y="${top}" width="30" height="${h}" fill="#000" opacity=".07"/><rect x="90" y="${top - 5}" width="140" height="8" fill="${l.roof}"/>${rows}<rect x="150" y="154" width="20" height="18" fill="${l.roof}"/>`;
  } else {
    const h = l.floors * 34 + 12, top = 172 - h;
    const rows = Array.from({ length: l.floors }, (_, f) => win(108, top + 12 + f * 34, 26, 18) + win(186, top + 12 + f * 34, 26, 18)).join('');
    body = `<rect x="196" y="${top - 46}" width="14" height="30" fill="${l.wall}"/><polygon points="84,${top + 2} 160,${top - 46} 236,${top + 2}" fill="${l.roof}"/><rect x="98" y="${top}" width="124" height="${h}" fill="${l.wall}"/><rect x="196" y="${top}" width="26" height="${h}" fill="#000" opacity=".06"/>${rows}<rect x="149" y="138" width="22" height="34" rx="2" fill="${l.roof}"/><circle cx="166" cy="156" r="1.6" fill="#f2c14e"/>`;
  }
  const fence = l.has.includes('garden') ? '<path d="M8 172v-16M22 172v-16M36 172v-16M50 172v-16M4 160h54" stroke="#fff" stroke-width="4"/>' : '';
  const car = l.has.includes('parking') ? '<g transform="translate(248 164)"><path d="M0 14V6l10-2 7-9h20l9 9 8 2v8Z" fill="#4f6f94"/><circle cx="13" cy="15" r="5" fill="#222"/><circle cx="42" cy="15" r="5" fill="#222"/></g>' : '';
  return `<svg viewBox="0 0 320 200" role="img" aria-label="Illustration: ${esc(l.title)}">${sky}${tree(62, 1)}${tree(262, 0.75)}${ground}${body}${fence}${car}</svg>`;
}
// Rooms share the real floor area, so the numbers on the plan add up.
function plan(l) {
  const parts = [['Living room', 0.27], ['Kitchen', 0.16], ...Array.from({ length: l.baths }, (_, i) => [l.baths > 1 ? `Bath ${i + 1}` : 'Bathroom', 0.06]), ...Array.from({ length: l.beds }, (_, i) => [`Bedroom ${i + 1}`, 1 / (i + 2.4)])];
  const fixed = 0.43 + 0.06 * l.baths + 0.1, bedSum = parts.slice(2 + l.baths).reduce((t, p) => t + p[1], 0);
  parts.forEach((p, i) => { if (i >= 2 + l.baths) p[1] = (p[1] / bedSum) * (1 - fixed); });
  const row = (list, y, h) => {
    const sum = list.reduce((t, p) => t + p[1], 0); let x = 10;
    return list.map(([name, share]) => { const w = (share / sum) * 380, at = x; x += w; return `<g><rect x="${at}" y="${y}" width="${w}" height="${h}" fill="${name.startsWith('Bed') ? '#eaf1f8' : name.startsWith('Bath') ? '#e2f0ee' : '#fbf3e0'}" stroke="#1e3a5f" stroke-width="3"/><text x="${at + w / 2}" y="${y + h / 2 - 3}">${w < 64 ? name.replace('Bedroom', 'Bed').replace('Bathroom', 'Bath') : name}</text><text class="m" x="${at + w / 2}" y="${y + h / 2 + 14}">${Math.round(share * l.sqm)} m²</text></g>`; }).join('');
  };
  return `<svg class="plan" viewBox="0 0 400 270" role="img" aria-label="Floor plan, ${l.sqm} square metres">${row(parts.slice(0, 2 + l.baths), 10, 105)}<rect x="10" y="115" width="380" height="32" fill="#f4f4f1" stroke="#1e3a5f" stroke-width="3"/><text x="200" y="135">Hall and storage · ${Math.round(l.sqm * 0.1)} m²</text>${row(parts.slice(2 + l.baths), 147, 113)}</svg><p class="muted small">Drawn to share the floor area, not to exact scale.</p>`;
}
$('#skyline').innerHTML = (() => {
  const walls = ['#c9785a', '#e9d9b8', '#7ea0b8', '#d9a679', '#b8a5c9', '#9cb8a6', '#c2b2a0'], roofs = ['#4a3a34', '#5b4636', '#2e4057', '#4b3b2f', '#3d3150', '#28443a', '#3a3330'];
  let x = -20, out = '<path d="M0 170 Q240 90 520 150 T1040 120 T1440 150 V260 H0Z" fill="#cfdcec"/>';
  for (let i = 0; x < 1440; i++) {
    const w = 66 + ((i * 29) % 40), h = 62 + ((i * 47) % 74), top = 260 - h, flat = i % 4 === 2;
    out += (flat ? `<rect x="${x - 3}" y="${top - 6}" width="${w + 6}" height="8" fill="${roofs[i % 7]}"/>` : `<path d="M${x - 6} ${top + 1} L${x + w / 2} ${top - 34} L${x + w + 6} ${top + 1}Z" fill="${roofs[i % 7]}"/>`) + `<rect x="${x}" y="${top}" width="${w}" height="${h}" fill="${walls[i % 7]}"/>`;
    for (let r = 0; r < Math.floor(h / 34); r++) out += `<rect x="${x + w * 0.2}" y="${top + 12 + r * 32}" width="13" height="15" rx="2" fill="${(i + r) % 3 ? '#fdf3d6' : '#8fa6bd'}"/><rect x="${x + w * 0.62}" y="${top + 12 + r * 32}" width="13" height="15" rx="2" fill="${(i + r) % 2 ? '#fdf3d6' : '#8fa6bd'}"/>`;
    x += w + 4 + ((i * 13) % 18);
  }
  return out;
})();

// ---------------------------------------------------------------- search state, kept in the address bar
const params = new URLSearchParams(location.search);
const state = {
  mode: params.get('mode') === 'rent' ? 'rent' : 'buy', q: params.get('q') || '', type: ['House', 'Flat'].includes(params.get('type')) ? params.get('type') : '',
  beds: Math.min(4, Number(params.get('beds')) || 0), max: Number(params.get('max')) || 0, has: (params.get('has') || '').split(',').filter((f) => FEATURES.some(([id]) => id === f)),
  sort: 'new', view: params.get('view') === 'map' ? 'map' : 'list', active: null, compare: [],
};
const limit = () => state.max || MODES[state.mode].max;
function address() {
  const p = new URLSearchParams();
  if (state.mode === 'rent') p.set('mode', 'rent');
  ['q', 'type', 'beds', 'max'].forEach((k) => { if (state[k]) p.set(k, state[k]); });
  if (state.has.length) p.set('has', state.has.join(','));
  if (state.view === 'map') p.set('view', 'map');
  const query = p.toString();
  return location.pathname + (query ? `?${query}` : '');
}
function setMode(mode) {
  if (state.mode !== mode) { state.mode = mode; state.max = 0; state.compare = []; state.active = null; state.has = state.has.filter((f) => f !== (mode === 'rent' ? 'nochain' : 'pets')); }
  renderSearch();
}
function visible() {
  const q = state.q.trim().toLowerCase();
  const list = LISTINGS.filter((l) => !!l.rent === (state.mode === 'rent') && (!q || `${l.area} ${l.street} ${l.title}`.toLowerCase().includes(q))
    && (!state.type || l.type === state.type) && l.beds >= state.beds && l.price <= limit() && state.has.every((f) => l.has.includes(f)));
  return list.sort({ new: (a, b) => a.days - b.days, low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, value: (a, b) => a.price / a.sqm - b.price / b.sqm }[state.sort]);
}
$('#places').innerHTML = [...Object.keys(AREAS), ...new Set(LISTINGS.map((l) => l.street))].map((x) => `<option value="${x}">`).join('');

function card(l) {
  const saved = my.saved.includes(l.id), inCompare = state.compare.includes(l.id);
  return `<li class="card${state.active === l.id ? ' is-active' : ''}" id="home-${l.id}">
    <button class="card__open" type="button" data-k="open|${l.id}" aria-label="Open ${l.title}, ${gbp(l.price)}">${art(l)}</button>
    ${l.days <= 3 ? '<span class="flag">New</span>' : ''}
    <button class="save${saved ? ' is-on' : ''}" type="button" data-k="save|${l.id}" aria-pressed="${saved}" aria-label="Save ${l.title}">♥</button>
    <div class="card__body">
      <p class="price">${priceOf(l)}</p>
      <h3>${l.title}</h3>
      <p class="muted">${l.street}, ${l.area}</p>
      <p class="meta"><span>${bedsText(l)}</span><span>${l.baths} bath</span><span>${l.sqm} m²</span><span>EPC ${l.epc}</span></p>
      <p class="card__cost">About <b>${gbp(monthlyCost(l).total)}</b> a month in all</p>
      <label class="cmp"><input type="checkbox" data-k="cmp|${l.id}" ${inCompare ? 'checked' : ''}> Compare</label>
    </div></li>`;
}
function renderSearch() {
  const m = MODES[state.mode], list = visible();
  draw($('#mode'), seg([['buy', 'Buy'], ['rent', 'Rent']], state.mode));
  draw($('#view'), seg([['list', 'List'], ['map', 'Map']], state.view));
  $('#q').value = state.q; $('#type').value = state.type; $('#beds').value = state.beds; $('#sort').value = state.sort;
  Object.assign($('#max'), { min: m.min, max: m.max, step: m.step });
  $('#max').value = limit();
  $('#max-label').textContent = limit() >= m.max ? 'any price' : short(limit()) + (state.mode === 'rent' ? ' a month' : '');
  $('#max').setAttribute('aria-valuetext', $('#max-label').textContent);
  draw($('#features'), FEATURES.filter(([id]) => id !== (state.mode === 'rent' ? 'nochain' : 'pets')).map(([id, label]) => `<button type="button" class="chip" data-k="${id}" aria-pressed="${state.has.includes(id)}">${label}</button>`).join(''));
  $('#result-title').textContent = `${list.length} ${list.length === 1 ? 'home' : 'homes'} ${state.mode === 'rent' ? 'to rent' : 'for sale'}${state.q.trim() ? ` in “${state.q.trim()}”` : ''}`;
  $('#results').classList.toggle('is-map', state.view === 'map');
  $('#map').hidden = state.view !== 'map';
  if (state.view === 'map') renderMap(list);
  draw($('#listings'), list.length ? list.map(card).join('') : '<li class="none">No homes match. Try a higher price, fewer bedrooms or <button type="button" class="link" data-k="reset|0">clear all filters</button>.</li>');
  history.replaceState(null, '', address() + location.hash);
  renderTray();
}
function renderMap(list) {
  const pins = list.map((l) => `<button type="button" class="pin${state.active === l.id ? ' is-active' : ''}" style="left:${l.x / 8}%;top:${l.y / 4}%" data-k="${l.id}" aria-label="${l.title}, ${gbp(l.price)}">${short(l.price)}</button>`).join('');
  draw($('#map'), `<svg viewBox="0 0 800 400" preserveAspectRatio="none" aria-hidden="true">
    <rect width="800" height="400" fill="#eef1ea"/><path d="M560 0H800V260Q700 280 640 220T560 90Z" fill="#dce8d3"/><path d="M80 0C130 110 40 190 90 290S60 380 80 400H0V0Z" fill="#b9d6e6"/>
    <g fill="none" stroke="#fff" stroke-width="12"><path d="M90 130C260 130 330 210 420 210S600 130 800 60"/><path d="M110 330C250 350 380 340 480 350S700 330 800 350"/><path d="M340 0C350 120 390 200 380 400"/><path d="M560 400C560 300 620 230 740 170"/></g>
    <g fill="none" stroke="#fff" stroke-width="6"><path d="M190 60V390M280 30V380M460 130V390M650 60V240M720 90V330M120 240H380M390 270H600"/></g>
    <path d="M400 400L560 330L800 290" fill="none" stroke="#8d97a5" stroke-width="4" stroke-dasharray="12 7"/></svg><span class="stop" style="left:67%;top:85.5%"></span>
    <span class="place" style="left:24%;top:9%">Riverside</span><span class="place" style="left:52%;top:30%">Old Town</span><span class="place" style="left:84%;top:10%">Hillcrest</span><span class="place place--s" style="left:67%;top:92%">Station</span>${pins}`);
}
pick('#mode', setMode);
pick('#view', (k) => { state.view = k; renderSearch(); });
pick('#features', (k) => { state.has = state.has.includes(k) ? state.has.filter((f) => f !== k) : [...state.has, k]; renderSearch(); });
document.querySelectorAll('[data-mode]').forEach((a) => a.addEventListener('click', () => setMode(a.dataset.mode)));
$('#search-form').addEventListener('submit', (e) => { e.preventDefault(); state.q = $('#q').value; renderSearch(); $('#homes').scrollIntoView({ behavior: 'smooth' }); });
$('#type').addEventListener('change', (e) => { state.type = e.target.value; renderSearch(); });
$('#beds').addEventListener('change', (e) => { state.beds = Number(e.target.value); renderSearch(); });
$('#sort').addEventListener('change', (e) => { state.sort = e.target.value; renderSearch(); });
$('#max').addEventListener('input', (e) => { const v = Number(e.target.value); state.max = v >= MODES[state.mode].max ? 0 : v; renderSearch(); });
const reset = () => { Object.assign(state, { q: '', type: '', beds: 0, max: 0, has: [] }); renderSearch(); };
$('#reset').addEventListener('click', reset);
$('#share').addEventListener('click', async () => {
  const link = location.origin + address();
  try { await navigator.clipboard.writeText(link); toast('Link copied. Whoever opens it sees the same search.'); } catch { toast('The search is saved in the address bar: copy it from there.'); }
});
pick('#map', (k) => {
  state.active = Number(k); renderSearch();
  $(`#home-${k}`).scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
});
pick('#listings', cardAction);
function cardAction(k) {
  const [what, id] = k.split('|'), n = Number(id);
  if (what === 'open') openListing(n);
  if (what === 'reset') reset();
  if (what === 'save') {
    my.saved = my.saved.includes(n) ? my.saved.filter((x) => x !== n) : [...my.saved, n];
    store(); toast(my.saved.includes(n) ? 'Saved to My homes.' : 'Removed from My homes.'); renderSearch(); renderMine();
  }
  if (what === 'cmp') {
    if (!state.compare.includes(n) && state.compare.length === 3) toast('You can compare three homes at a time.');
    else state.compare = state.compare.includes(n) ? state.compare.filter((x) => x !== n) : [...state.compare, n];
    renderSearch();
  }
}

// ---------------------------------------------------------------- money
const money = { deposit: 15, rate: 4.5, term: 25, first: false };
function repay(principal, ratePct, years) {
  const r = ratePct / 100 / 12, n = years * 12;
  return r === 0 ? principal / n : (principal * r) / (1 - Math.pow(1 + r, -n));
}
// England, main home, rates from April 2025. First-time buyers: relief up to £500,000.
function stampDuty(price, first) {
  const bands = first && price <= 500000 ? [[300000, 0], [500000, 0.05]] : [[125000, 0], [250000, 0.02], [925000, 0.05], [1500000, 0.1], [Infinity, 0.12]];
  let from = 0, tax = 0;
  for (const [to, rate] of bands) { if (price > from) tax += (Math.min(price, to) - from) * rate; from = to; }
  return tax;
}
function monthlyCost(l) {
  const home = l.rent ? l.price : repay(l.price * (1 - money.deposit / 100), money.rate, money.term);
  const energy = ENERGY[l.epc] * (0.4 + 0.6 * (l.sqm / 100)), tax = l.tax / 12;
  return { home, energy, tax, charge: l.charge, total: home + energy + tax + l.charge };
}

// ---------------------------------------------------------------- listing dialog
// Bank holidays in England and Wales, with the days that replace a weekend one.
function isHoliday(d) {
  const y = d.getFullYear(), m = d.getMonth(), n = d.getDate(), wd = d.getDay();
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7, k = h + l - 7 * Math.floor((a + 11 * h + 22 * l) / 451) + 114;
  const easter = new Date(y, Math.floor(k / 31) - 1, (k % 31) + 1), gap = Math.round((d - easter) / 86400000);
  if (gap === -2 || gap === 1) return true;
  if (m === 0) return n === 1 || (wd === 1 && n <= 3);
  if (m === 11) return n === 25 || n === 26 || (n === 27 && (wd === 1 || wd === 2)) || (n === 28 && (wd === 1 || wd === 2));
  return wd === 1 && ((m === 4 && (n <= 7 || n >= 25)) || (m === 7 && n >= 25));
}
const days = [];
for (let i = 1; days.length < 6; i++) { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i); if (d.getDay() !== 0 && !isHoliday(d)) days.push(d); }
const SLOTS = ['09:30', '11:00', '12:30', '14:00', '15:30', '17:00'];
const taken = (id, d, slot) => (id * 7 + d.getDate() * 5 + SLOTS.indexOf(slot) * 3) % 5 < 2;
const dayText = (d) => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
const view = { id: null, tab: 'home', day: 0, slot: null };
function openListing(id) {
  Object.assign(view, { id, tab: 'home', day: 0, slot: null });
  const l = find(id), dialog = $('#listing-dialog');
  dialog.innerHTML = `<div class="modal__inner">
    <button class="modal__close" type="button" data-k="close" aria-label="Close">×</button>
    <div class="modal__art" style="background:${skyOf(l)}">${art(l)}</div>
    <div class="modal__body">
      <p class="price">${priceOf(l)}</p>
      <h2 id="d-title">${l.title}</h2>
      <p class="muted">${l.street}, ${l.area} · ${l.type} · ${bedsText(l)} · ${l.baths} bath</p>
      <div class="seg seg--sm" id="tabs"></div>
      <div id="tab" aria-live="polite"></div>
    </div></div>`;
  renderTab();
  if (!dialog.open) dialog.showModal();
}
function renderTab() {
  const l = find(view.id), box = $('#tab');
  draw($('#tabs'), seg([['home', 'The home'], ['plan', 'Floor plan'], ['cost', 'Real cost'], ['visit', 'Viewing']], view.tab));
  if (view.tab === 'home') {
    box.innerHTML = `<p>${l.about}</p><ul class="rows">${[['Floor area', `${l.sqm} m²`], [l.rent ? 'Rent per m²' : 'Price per m²', gbp(l.price / l.sqm)], ['Walk to the station', `${l.station} min`], ['Energy rating', `<i class="epc epc--${l.epc}">${l.epc}</i>`], ['Council tax', `${gbp(l.tax)} a year`], ['Listed', l.days === 1 ? 'yesterday' : `${l.days} days ago`]].map(([k, v]) => `<li><span>${k}</span><b>${v}</b></li>`).join('')}</ul>
      <p class="tags">${FEATURES.filter(([f]) => l.has.includes(f)).map(([, label]) => `<span>${label}</span>`).join('')}</p><button class="btn btn--block" type="button" data-k="go-visit">Book a viewing</button>`;
  }
  if (view.tab === 'plan') box.innerHTML = plan(l);
  if (view.tab === 'cost') {
    box.innerHTML = l.rent ? '<div id="cost"></div>' : `<div class="sliders">
      <label>Deposit <b id="m-dep-label"></b><input type="range" id="m-dep" min="5" max="50" step="1" value="${money.deposit}"></label>
      <label>Interest rate <b id="m-rate-label"></b><input type="range" id="m-rate" min="1" max="8" step="0.1" value="${money.rate}"></label>
      <label>Term <b id="m-term-label"></b><input type="range" id="m-term" min="10" max="35" step="1" value="${money.term}"></label>
      <label class="cmp"><input type="checkbox" id="m-first" ${money.first ? 'checked' : ''}> I’m a first-time buyer</label></div><div id="cost"></div>`;
    [['#m-dep', 'deposit'], ['#m-rate', 'rate'], ['#m-term', 'term']].forEach(([s, key]) => $(s)?.addEventListener('input', (e) => { money[key] = Number(e.target.value); renderCost(l); }));
    $('#m-first')?.addEventListener('change', (e) => { money.first = e.target.checked; renderCost(l); });
    renderCost(l);
  }
  if (view.tab === 'visit') renderVisit(l);
}
function renderCost(l) {
  const c = monthlyCost(l);
  if (!l.rent) {
    $('#m-dep-label').textContent = `${money.deposit}% · ${gbp(l.price * money.deposit / 100)}`;
    $('#m-rate-label').textContent = `${money.rate.toFixed(1)}%`;
    $('#m-term-label').textContent = `${money.term} years`;
  }
  const parts = [[l.rent ? 'Rent' : 'Mortgage', c.home, '#1e3a5f'], ['Council tax', c.tax, '#5b86b5'], ['Energy, typical', c.energy, '#f2c14e'], ['Service charge', c.charge, '#c9785a']].filter((p) => p[1]);
  const duty = l.rent ? 0 : stampDuty(l.price, money.first), deposit = l.price * money.deposit / 100;
  $('#cost').innerHTML = `<p class="total"><span>Every month</span><b>${gbp(c.total)}</b></p><div class="stack" aria-hidden="true">${parts.map(([, v, col]) => `<i style="flex:${v};background:${col}"></i>`).join('')}</div>
    <ul class="rows">${parts.map(([k, v, col]) => `<li><span><i class="dot" style="background:${col}"></i>${k}</span><b>${gbp(v)}</b></li>`).join('')}</ul>
    <p class="total total--s"><span>To move in</span><b>${l.rent ? gbp(l.price * 12 / 52 * 5 + l.price) : gbp(deposit + duty)}</b></p>
    <p class="muted small">${l.rent ? `Five weeks’ rent as a deposit (${gbp(l.price * 12 / 52 * 5)}) plus the first month.` : `Deposit ${gbp(deposit)} and stamp duty ${gbp(duty)}, England, main home. Solicitor and survey are extra. An illustration, not mortgage advice.`}</p>`;
}
function renderVisit(l) {
  const booked = my.viewings.find((v) => v.id === l.id);
  if (booked) { $('#tab').innerHTML = `<div class="done"><p><b>Your viewing is booked</b></p><p>${booked.when} at ${booked.slot}. Meet ${booked.agent} at the front door.</p></div><button class="btn btn--block btn--soft" type="button" data-k="cancel-visit">Cancel this viewing</button>`; return; }
  const keep = { name: $('#w-name')?.value || '', email: $('#w-email')?.value || '' };
  draw($('#tab'), `<p class="lbl">Day</p><div class="chips">${days.map((d, i) => `<button type="button" class="chip" data-k="day-${i}" aria-pressed="${i === view.day}">${dayText(d)}</button>`).join('')}</div>
    <p class="lbl">Time</p><div class="chips">${SLOTS.map((s) => `<button type="button" class="chip" data-k="slot-${s}" aria-pressed="${s === view.slot}" ${taken(l.id, days[view.day], s) ? 'disabled' : ''}>${s}</button>`).join('')}</div>
    <form id="visit-form" novalidate><div class="fields"><div><label for="w-name">Name</label><input id="w-name" autocomplete="name" value="${esc(keep.name)}"></div><div><label for="w-email">Email</label><input id="w-email" type="email" autocomplete="email" value="${esc(keep.email)}"></div></div>
    <p class="error error--dark" id="w-error" role="alert"></p><button class="btn btn--block" type="submit">Confirm viewing</button></form>`);
}
$('#listing-dialog').addEventListener('submit', (e) => {
  e.preventDefault();
  const error = !view.slot ? 'Choose a time.' : $('#w-name').value.trim().length < 2 ? 'Enter your name.' : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($('#w-email').value) ? 'Enter an email like you@example.com.' : '';
  $('#w-error').textContent = error;
  if (error) return;
  const l = find(view.id);
  my.viewings.push({ id: l.id, date: +days[view.day], when: dayText(days[view.day]), slot: view.slot, agent: { Riverside: 'Priya', 'Old Town': 'Tom', Hillcrest: 'Helen' }[l.area] });
  store(); renderTab(); renderMine();
  toast('Viewing booked. It’s in My homes. (Concept: nothing is sent.)');
});
pick('#listing-dialog', (k) => {
  if (k === 'close') $('#listing-dialog').close();
  else if (k === 'go-visit') { view.tab = 'visit'; renderTab(); }
  else if (k === 'cancel-visit') { my.viewings = my.viewings.filter((v) => v.id !== view.id); store(); renderTab(); renderMine(); toast('Viewing cancelled.'); }
  else if (k.startsWith('day-')) { view.day = Number(k.slice(4)); view.slot = null; renderVisit(find(view.id)); }
  else if (k.startsWith('slot-')) { view.slot = k.slice(5); renderVisit(find(view.id)); }
  else { view.tab = k; renderTab(); }
});
$('#listing-dialog').addEventListener('close', renderSearch); // the sliders change the monthly cost on every card
document.querySelectorAll('dialog').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d) d.close(); }));

// ---------------------------------------------------------------- compare
function renderTray() {
  $('#tray').hidden = !state.compare.length;
  document.body.classList.toggle('has-tray', state.compare.length > 0);
  $('#tray-text').textContent = state.compare.length === 1 ? '1 home chosen. Add another to compare.' : `${state.compare.length} homes to compare`;
  $('#tray-open').disabled = state.compare.length < 2;
}
$('#tray-clear').addEventListener('click', () => { state.compare = []; renderSearch(); });
$('#tray-open').addEventListener('click', () => {
  const list = state.compare.map(find);
  // The best value in each row gets a tick, where "best" is not a matter of taste.
  const rows = [['Price', (l) => l.price, (l) => priceOf(l), 'min'], ['Every month, in all', (l) => monthlyCost(l).total, (l) => gbp(monthlyCost(l).total), 'min'], ['Floor area', (l) => l.sqm, (l) => `${l.sqm} m²`, 'max'], ['Price per m²', (l) => l.price / l.sqm, (l) => gbp(l.price / l.sqm), 'min'],
    ['Bedrooms', (l) => l.beds, (l) => l.beds, 'max'], ['Bathrooms', (l) => l.baths, (l) => l.baths, 'max'], ['Walk to the station', (l) => l.station, (l) => `${l.station} min`, 'min'], ['Energy rating', (l) => l.epc.charCodeAt(0), (l) => l.epc, 'min'],
    ...FEATURES.filter(([f]) => list.some((l) => l.has.includes(f))).map(([f, label]) => [label, null, (l) => (l.has.includes(f) ? 'Yes' : '—')])];
  $('#compare-dialog').innerHTML = `<div class="cmpbox"><button class="modal__close" type="button" data-k="close" aria-label="Close">×</button><h2 id="c-title">Side by side</h2><div class="table-wrap" tabindex="0" role="region" aria-labelledby="c-title"><table><thead><tr><td></td>${list.map((l) => `<th scope="col">${art(l)}${l.title}<small>${l.area}</small></th>`).join('')}</tr></thead><tbody>${rows.map(([label, get, show, best]) => {
    const values = get ? list.map(get) : [], top = get && Math[best](...values), tie = values.every((v) => v === top);
    return `<tr><th scope="row">${label}</th>${list.map((l, i) => `<td class="${get && !tie && values[i] === top ? 'best' : ''}">${show(l)}</td>`).join('')}</tr>`;
  }).join('')}<tr><td></td>${list.map((l) => `<td><button class="btn btn--sm" type="button" data-k="${l.id}">Open</button></td>`).join('')}</tr></tbody></table></div></div>`;
  $('#compare-dialog').showModal();
});
pick('#compare-dialog', (k) => { $('#compare-dialog').close(); if (k !== 'close') openListing(Number(k)); });

// ---------------------------------------------------------------- affordability
function afford() {
  const v = (id) => Math.max(0, Number($(id).value) || 0);
  const loan = Math.max(0, 4.5 * (v('#a-income') + v('#a-second') - 12 * v('#a-debt')));
  const max = loan + v('#a-deposit');
  $('#a-max').textContent = gbp(Math.floor(max / 1000) * 1000);
  $('#a-rows').innerHTML = [['You could borrow', gbp(loan)], ['Monthly payment at 4.5% over 25 years', gbp(repay(loan, 4.5, 25))], ['Stamp duty, first-time buyer', gbp(stampDuty(max, true))], ['Homes on sale in this budget', LISTINGS.filter((l) => !l.rent && l.price <= max).length]].map(([k, b]) => `<li><span>${k}</span><b>${b}</b></li>`).join('');
  return max;
}
$('#budget-form').addEventListener('input', afford);
$('#budget-form').addEventListener('submit', (e) => e.preventDefault());
$('#a-show').addEventListener('click', () => {
  const max = afford();
  setMode('buy');
  if (max < MODES.buy.min) { toast('Nothing on sale in this budget yet. Here are homes to rent.'); setMode('rent'); }
  else { reset(); state.max = max >= MODES.buy.max ? 0 : Math.floor(max / MODES.buy.step) * MODES.buy.step; renderSearch(); }
  $('#homes').scrollIntoView({ behavior: 'smooth' });
});

// ---------------------------------------------------------------- areas and valuation: numbers come from the listings
const perM2 = (area, type) => {
  const all = LISTINGS.filter((l) => !l.rent && l.area === area), same = all.filter((l) => l.type === type), list = same.length ? same : all;
  return { value: list.reduce((t, l) => t + l.price / l.sqm, 0) / list.length, count: list.length };
};
$('#area-list').innerHTML = Object.entries(AREAS).map(([name, a]) => {
  const sale = LISTINGS.filter((l) => l.area === name && !l.rent), walk = Math.round(LISTINGS.filter((l) => l.area === name).reduce((t, l, _, all) => t + l.station / all.length, 0));
  return `<li><h3>${name}</h3><p>${a.text}</p><ul class="rows">${[['Average price', short(sale.reduce((t, l) => t + l.price, 0) / sale.length)], ['Price per m²', gbp(perM2(name).value)], ['Walk to the station', `about ${walk} min`], ['Nearest school', a.school], ['Good for', a.good], ['Less good', a.bad]].map(([k, v]) => `<li><span>${k}</span><b>${v}</b></li>`).join('')}</ul><button type="button" class="link" data-k="${name}">See homes in ${name}</button></li>`;
}).join('');
pick('#area-list', (k) => { reset(); state.q = k; renderSearch(); $('#homes').scrollIntoView({ behavior: 'smooth' }); });

const CONDITIONS = [['work', 'Needs work', 0.86], ['good', 'Good', 1], ['new', 'Just renovated', 1.09]];
let condition = 'good';
$('#v-area').innerHTML = Object.keys(AREAS).map((a) => `<option>${a}</option>`).join('');
function valuation() {
  const area = $('#v-area').value, type = $('#v-type').value, size = Number($('#v-size').value), { value, count } = perM2(area, type);
  const mid = value * size * CONDITIONS.find(([id]) => id === condition)[2], round = (n) => Math.round(n / 5000) * 5000;
  draw($('#v-cond'), seg(CONDITIONS, condition));
  $('#v-size-label').textContent = `${size} m²`;
  $('#v-range').textContent = `${short(round(mid * 0.94))}–${short(round(mid * 1.06))}`;
  $('#v-note').textContent = `From ${count} ${type === 'Flat' ? (count === 1 ? 'flat' : 'flats') : count === 1 ? 'house' : 'houses'} on sale in ${area}, ${gbp(value)} per m² on average.`;
}
['#v-area', '#v-type', '#v-size'].forEach((s) => $(s).addEventListener('input', valuation));
pick('#v-cond', (k) => { condition = k; valuation(); });
$('#val-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const error = !/^[A-Za-z]{1,2}\d[A-Za-z\d]? ?\d[A-Za-z]{2}$/.test($('#v-postcode').value.trim()) ? 'Enter a postcode like NF1 2AB.'
    : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($('#v-email').value) ? 'Enter an email like you@example.com.' : '';
  $('#v-error').textContent = error;
  if (error) return;
  toast('Thanks! An agent would email you two times to choose from. (Concept: nothing is sent.)');
  $('#v-postcode').value = ''; $('#v-email').value = '';
});

// ---------------------------------------------------------------- my homes
function renderMine() {
  $('#mine-count').textContent = my.saved.length + my.viewings.length;
  const row = (l, extra, actions) => `<li><div class="mine__art">${art(l)}</div><div><b>${l.title}</b><p class="muted small">${l.street}, ${l.area} · ${l.rent ? `${gbp(l.price)} a month` : gbp(l.price)}</p>${extra}</div><p class="mine__do">${actions}</p></li>`;
  draw($('#mine-box'), `<div><h3>Viewings</h3>${my.viewings.length ? `<ul>${my.viewings.map((v) => row(find(v.id), `<p class="small ok">${v.when}, ${v.slot} with ${v.agent}</p>`, `<button type="button" class="link" data-k="ics|${v.id}">Add to calendar</button><button type="button" class="link" data-k="open|${v.id}">Open</button>`)).join('')}</ul>` : '<p class="muted">No viewings yet. Open a home and pick a slot.</p>'}</div>
    <div><h3>Saved</h3>${my.saved.length ? `<ul>${my.saved.map((id) => row(find(id), '', `<button type="button" class="link" data-k="open|${id}">Open</button><button type="button" class="link" data-k="save|${id}">Remove</button>`)).join('')}</ul>` : '<p class="muted">Tap the heart on a home to keep it here.</p>'}</div>`);
}
pick('#mine-box', (k) => {
  const [what, id] = k.split('|');
  if (what !== 'ics') { cardAction(k); return; }
  const v = my.viewings.find((x) => x.id === Number(id)), l = find(id), start = new Date(v.date), [h, m] = v.slot.split(':').map(Number);
  start.setHours(h, m);
  const stamp = (d) => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
  const text = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Northfield concept//EN', 'BEGIN:VEVENT', `UID:${v.id}-${v.date}@northfield.example`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(new Date(+start + 1800000))}`, `SUMMARY:Viewing: ${l.title}`, `LOCATION:${l.street}\\, ${l.area}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/calendar' })); a.download = 'viewing.ics'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});

renderSearch(); renderMine(); afford(); valuation();
