/* Смерекова хата — concept guesthouse site by Zenterra IT. Availability is made up; nothing is sent. */

// ---------------------------------------------------------------- data
const ROOMS = [
  { id: 'loft', name: 'Мансарда з балконом', guests: 2, price: 2200, area: 22, beds: 'двоспальне', bath: 'душ', view: 'на гори', kitchen: 'чайник і кава', features: ['Двоспальне ліжко', 'Балкон на гори', 'Ванна кімната'], color: '#c98b5a' },
  { id: 'meadow', name: 'Номер «Полонина»', guests: 3, price: 2600, area: 28, beds: 'двоспальне + диван', bath: 'душ', view: 'на сад', kitchen: 'холодильник, чайник', features: ['Ліжко й розкладний диван', 'Вихід у сад', 'Перший поверх, без сходів'], color: '#9aa35a' },
  { id: 'family', name: 'Сімейний номер', guests: 4, price: 3100, area: 40, beds: 'двоспальне + 2 односпальні', bath: 'ванна', view: 'на ліс', kitchen: 'кухонний куточок', features: ['2 кімнати', 'Дитяче ліжечко й стілець', 'Кухонний куточок'], color: '#6f8f6b' },
  { id: 'cabin', name: 'Окрема хатинка', guests: 6, price: 4800, area: 68, beds: '2 двоспальні + диван', bath: 'душ і санвузол', view: 'на гори й ліс', kitchen: 'повна кухня', ownTub: true, features: ['Камін і дрова', 'Тераса з мангалом', 'Власний чан у ціні'], color: '#8a5a44' },
];
// per: how the price is counted. 'evening' extras have their own counter.
const EXTRAS = [
  { id: 'tub', icon: '♨', name: 'Чан на дровах', price: 900, per: 'evening', note: 'за вечір, до 6 людей' },
  { id: 'dinner', icon: '🍲', name: 'Вечеря', price: 380, per: 'guestNight', note: 'за людину щодня: банош, юшка, вареники' },
  { id: 'transfer', icon: '🚙', name: 'Трансфер зі станції', price: 700, per: 'stay', note: 'за авто, туди й назад' },
  { id: 'sled', icon: '🛷', name: 'Лижі або ґринджоли', price: 350, per: 'guest', note: 'за людину на весь час' },
  { id: 'pet', icon: '🐾', name: 'З улюбленцем', price: 300, per: 'stay', note: 'підстилка й миска' },
  { id: 'late', icon: '🕓', name: 'Пізній виїзд', price: 600, per: 'stay', note: 'до 16:00 замість 11:00' },
];
const WEEKEND = 0.15; // Friday and Saturday nights
const MIN_NIGHTS = 2;
const MONTHS = ['Січень', 'Лютий', 'Березень', 'Квітень', 'Травень', 'Червень', 'Липень', 'Серпень', 'Вересень', 'Жовтень', 'Листопад', 'Грудень'];
const STORE = 'smereka-stay-v1';
const PACK_STORE = 'smereka-pack-v1';

// ---------------------------------------------------------------- helpers
const $ = (s) => document.querySelector(s);
const uah = (n) => `${Math.round(n / 10) * 10}`.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' грн';
const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
const nightsText = (n) => `${n} ${plural(n, 'ніч', 'ночі', 'ночей')}`;
const guestsText = (n) => `${n} ${plural(n, 'гість', 'гості', 'гостей')}`;
// Calendar arithmetic by date, not by milliseconds: days are 23 or 25 hours long when clocks change.
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const dayNumber = (d) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
const between = (a, b) => dayNumber(b) - dayNumber(a);
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const fromIso = (t) => { const [y, m, d] = t.split('-').map(Number); return new Date(y, m - 1, d); };
const fmt = (d) => d.toLocaleDateString('uk-UA', { day: 'numeric', month: 'long' });
const load = (key, empty) => { try { return JSON.parse(localStorage.getItem(key)) ?? empty; } catch { return empty; } };
const store = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode: keep going without saving */ } };

const now = new Date();
const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
const state = { room: ROOMS[0], guests: 2, start: null, end: null, month: new Date(today.getFullYear(), today.getMonth(), 1), extras: {}, search: null };

function toast(text) {
  const t = $('#toast'); t.textContent = text; t.classList.add('is-on');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => t.classList.remove('is-on'), 3400);
}
function draw(box, html) {
  const key = box.contains(document.activeElement) && document.activeElement.dataset.k;
  box.innerHTML = html;
  if (key) box.querySelector(`[data-k="${key}"]`)?.focus({ preventScroll: true });
}
function pick(box, handler) {
  $(box).addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b && !b.disabled) handler(b.dataset.k); });
}

// ---------------------------------------------------------------- hero scene
$('#trees').innerHTML = Array.from({ length: 34 }, (_, i) => {
  const x = i * 44 + (i % 3) * 9, y = 470 + ((i * 37) % 50), h = 40 + ((i * 53) % 34);
  return `<path d="M${x} ${y} l${h * 0.28} ${-h} l${h * 0.28} ${h}z"/>`;
}).join('');
$('#stars').innerHTML = Array.from({ length: 46 }, (_, i) => `<circle cx="${(i * 197) % 1440}" cy="${(i * 83) % 250}" r="${1 + (i % 3) * 0.6}"/>`).join('');
const winter = [10, 11, 0, 1, 2].includes(now.getMonth());
document.body.classList.toggle('is-winter', winter);
if (winter) $('#snow').innerHTML = Array.from({ length: 26 }, (_, i) => `<i style="left:${(i * 37) % 100}%;--s:${3 + (i % 4)}px;--t:${9 + (i % 7)}s;--d:${-(i * 1.7) % 15}s;--x:${((i * 29) % 60) - 30}px"></i>`).join('');
function setEvening(on) {
  document.body.classList.toggle('is-evening', on);
  $('#mode').setAttribute('aria-pressed', String(on));
  $('#mode').textContent = on ? 'День' : 'Вечір';
}
setEvening(now.getHours() >= 17 || now.getHours() < 7);
$('#mode').addEventListener('click', () => setEvening(!document.body.classList.contains('is-evening')));

// ---------------------------------------------------------------- availability and price
// Busy nights are made up, but stay the same for each room and date.
function isBusy(room, date) {
  const text = `${room.id}${iso(date)}`;
  const h = text.split('').reduce((a, c) => (a * 33 + c.charCodeAt(0)) % 10007, 5);
  const block = Math.floor(dayNumber(date) / 3) + room.area;
  const stay = load(STORE, null);
  const mine = stay && stay.room === room.id && iso(date) >= stay.start && iso(date) < stay.end;
  return mine || h % 9 === 0 || block % 6 === 0;
}
function hasBusy(room, from, to) {
  for (let d = from; d < to; d = addDays(d, 1)) if (isBusy(room, d)) return true;
  return false;
}
function season(date) {
  const m = date.getMonth(), d = date.getDate();
  if ((m === 11 && d >= 25) || (m === 0 && d <= 8)) return { name: 'Різдвяні свята', extra: 0.4 };
  if (m === 6 || m === 7) return { name: 'Літній сезон', extra: 0.15 };
  return null;
}
function nightPrice(room, date) {
  const weekend = date.getDay() === 5 || date.getDay() === 6;
  return room.price * (1 + (season(date)?.extra || 0) + (weekend ? WEEKEND : 0));
}
const longStay = (nights) => (nights >= 7 ? 0.15 : nights >= 5 ? 0.1 : 0);
function stayPrice(room, start, end) {
  const nights = between(start, end);
  let base = 0, weekend = 0, holiday = 0, holidayName = '';
  for (let i = 0; i < nights; i++) {
    const d = addDays(start, i), s = season(d);
    base += room.price;
    if (d.getDay() === 5 || d.getDay() === 6) weekend += room.price * WEEKEND;
    if (s) { holiday += room.price * s.extra; holidayName = s.name; }
  }
  const full = base + weekend + holiday;
  const off = full * longStay(nights);
  return { nights, base, weekend, holiday, holidayName, off, total: full - off };
}
function nearest(room, from, nights) {
  for (let i = 0; i < 120; i++) { const d = addDays(from, i); if (!hasBusy(room, d, addDays(d, nights))) return d; }
  return null;
}

// ---------------------------------------------------------------- room pictures, drawn in code
const windowView = (x, y, w, h) => `<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" fill="#cfe3ea"/><path d="M0 ${h * 0.75} L${w * 0.28} ${h * 0.35} L${w * 0.5} ${h * 0.62} L${w * 0.74} ${h * 0.25} L${w} ${h * 0.6} V${h} H0Z" fill="#7f9a8f"/><path d="M0 ${h * 0.92} L${w * 0.35} ${h * 0.68} L${w * 0.7} ${h * 0.88} L${w} ${h * 0.72} V${h} H0Z" fill="#3f6553"/><path d="M0 0H${w}V${h}H0Z M${w / 2} 0V${h}" fill="none" stroke="#7a5238" stroke-width="5"/></g>`;
const bed = (x, y, w, colour) => `<g transform="translate(${x} ${y})"><rect x="0" y="-34" width="${w}" height="50" rx="8" fill="#7a5238"/><rect x="6" y="-6" width="${w - 12}" height="34" rx="6" fill="#fffaf2"/><rect x="${w * 0.12}" y="-18" width="${w * 0.33}" height="18" rx="7" fill="#fff"/><rect x="${w * 0.55}" y="-18" width="${w * 0.33}" height="18" rx="7" fill="#fff"/><rect x="0" y="8" width="${w}" height="34" rx="8" fill="${colour}"/><path d="M0 18H${w}" stroke="#fff" stroke-opacity=".35" stroke-width="4"/><path d="M8 42v10M${w - 8} 42v10" stroke="#5c3b28" stroke-width="6"/></g>`;
const lamp = (x, y) => `<circle cx="${x}" cy="${y + 8}" r="34" fill="#ffd98a" opacity=".3"/><path d="M${x} 0V${y}" stroke="#5c3b28" stroke-width="2"/><path d="M${x - 14} ${y + 14}L${x - 7} ${y}H${x + 7}L${x + 14} ${y + 14}Z" fill="#e2a45f"/>`;
const PICTURES = {
  loft: (c) => `${windowView(150, 40, 76, 118)}<path d="M150 158h76M160 158v-26M175 158v-26M190 158v-26M205 158v-26M217 158v-26M150 132h76" stroke="#7a5238" stroke-width="3"/>${bed(24, 150, 110, c)}${lamp(116, 46)}<path d="M0 0H92L0 104Z M320 0H228L320 104Z" fill="#8f6244"/><path d="M92 0L0 104M228 0L320 104" stroke="#6b452f" stroke-width="6"/><path d="M252 196v-34h34v34M256 162c0-16 26-16 26 0" fill="none" stroke="#5c3b28" stroke-width="5"/>`,
  meadow: (c) => `<g transform="translate(206 44)"><rect width="78" height="152" fill="#d8ebd2"/><path d="M0 100q38-26 78-6v58H0Z" fill="#8fb27a"/><circle cx="18" cy="118" r="4" fill="#fff"/><circle cx="40" cy="106" r="4" fill="#f2c14e"/><circle cx="60" cy="124" r="4" fill="#e58f8f"/><path d="M0 0H78V152H0ZM39 0V152M0 50H78" fill="none" stroke="#7a5238" stroke-width="5"/></g>${bed(26, 150, 128, c)}${lamp(90, 34)}<rect x="40" y="56" width="44" height="34" rx="3" fill="#fffaf2" stroke="#7a5238" stroke-width="4"/><path d="M46 84l12-14 8 8 6-7 8 13Z" fill="#9aa35a"/>`,
  family: (c) => `${windowView(112, 34, 92, 66)}${bed(18, 150, 112, c)}${bed(222, 158, 74, '#c98b5a')}<g stroke="#8d5e3f" stroke-width="4" fill="none"><path d="M150 196v-54M202 196v-54M150 148h52M150 184h52M163 148v36M176 148v36M189 148v36"/></g>${lamp(74, 38)}<path d="M242 40h50M242 40v30M258 40v22M275 40v28M291 40v20" stroke="#5c3b28" stroke-width="2"/><circle cx="242" cy="74" r="6" fill="#e58f8f"/><circle cx="258" cy="66" r="6" fill="#f2c14e"/><circle cx="275" cy="72" r="6" fill="#7fb4bd"/><circle cx="291" cy="64" r="6" fill="#9aa35a"/>`,
  cabin: (c) => `${windowView(20, 48, 78, 70)}<path d="M196 196V84h94v112Z" fill="#a39a8d"/><path d="M212 84V0h62v84Z" fill="#b5ac9f"/><path d="M188 78h110v12H188Z" fill="#6b452f"/><path d="M212 196v-56q31-34 62 0v56Z" fill="#2b1d17"/><circle cx="243" cy="172" r="46" fill="#ffb45a" opacity=".28"/><path class="fire" d="M243 138c18 20 20 30 18 40-3 14-33 14-36 0-2-10 4-18 8-22 2 8 6 8 8 4 2-6 0-14 2-22Z" fill="#f08a3c"/><path class="fire" d="M243 160c8 10 9 15 8 20-2 7-15 7-16 0-1-6 4-10 8-20Z" fill="#ffd98a"/><path d="M222 190l42 6M264 190l-42 6" stroke="#6b452f" stroke-width="7" stroke-linecap="round"/><g transform="translate(18 142)"><rect width="140" height="34" rx="12" fill="${c}"/><rect x="-6" y="16" width="152" height="32" rx="10" fill="${c}"/><rect x="8" y="20" width="60" height="16" rx="6" fill="#fff" opacity=".28"/><rect x="72" y="20" width="60" height="16" rx="6" fill="#fff" opacity=".28"/><path d="M6 48v8M134 48v8" stroke="#5c3b28" stroke-width="6"/></g>`,
};
const picture = (r) => `<svg viewBox="0 0 320 240" preserveAspectRatio="xMidYMid slice"><rect width="320" height="240" fill="#ecd5b4"/><path d="M0 40H320M0 80H320M0 120H320M0 160H320" stroke="#dfc39c" stroke-width="2"/><rect y="196" width="320" height="44" fill="#b98a62"/><path d="M0 210H320M0 225H320" stroke="#a5774f" stroke-width="2"/><ellipse cx="160" cy="218" rx="104" ry="12" fill="${r.color}" opacity=".45"/>${PICTURES[r.id](r.color)}</svg>`;

// ---------------------------------------------------------------- rooms and search
function renderRooms() {
  const s = state.search;
  $('#rooms-list').innerHTML = ROOMS.map((r) => {
    let status = '', label = 'Обрати дати', from = '';
    if (s) {
      if (r.guests < s.guests) status = `<p class="flag flag--no">Замалий: до ${r.guests} гостей</p>`;
      else if (!hasBusy(r, s.start, addDays(s.start, s.nights))) {
        status = `<p class="flag flag--ok">Вільно · ${nightsText(s.nights)} за ${uah(stayPrice(r, s.start, addDays(s.start, s.nights)).total)}</p>`;
        from = iso(s.start); label = 'Забронювати ці дати';
      } else {
        const d = nearest(r, s.start, s.nights);
        status = `<p class="flag flag--mid">${d ? `Зайнято. Вільно з ${fmt(d)}` : 'Зайнято'}</p>`;
        if (d) { from = iso(d); label = `Взяти з ${fmt(d)}`; }
      }
    }
    return `<li class="room">
      <div class="room__art" aria-hidden="true">${picture(r)}</div>
      <div class="room__body">
        <h3>${r.name}</h3>
        <p class="muted">До ${r.guests} гостей · ${r.area} м²</p>
        <ul>${r.features.map((f) => `<li>${f}</li>`).join('')}</ul>
        ${status}
        <p class="room__price"><b>від ${uah(r.price)}</b> / ніч</p>
        <button class="btn btn--line" type="button" data-k="${r.id}|${from}">${label}</button>
      </div></li>`;
  }).join('');
}
$('#s-from').min = iso(today);
$('#s-from').value = iso(addDays(today, ((5 - today.getDay() + 7) % 7) + 7)); // the Friday after next
$('#find').addEventListener('submit', (e) => {
  e.preventDefault();
  const start = $('#s-from').value ? fromIso($('#s-from').value) : null;
  if (!start || start < today) { $('#find-note').textContent = 'Вкажіть дату заїзду, починаючи від сьогодні.'; $('#s-from').focus(); return; }
  state.search = { start, nights: Number($('#s-nights').value), guests: Number($('#s-guests').value) };
  const { nights, guests } = state.search;
  const free = ROOMS.filter((r) => r.guests >= guests && !hasBusy(r, start, addDays(start, nights))).length;
  $('#find-note').textContent = `${fmt(start)} – ${fmt(addDays(start, nights))}, ${guestsText(guests)}: ${free ? `вільно ${free} ${plural(free, 'номер', 'номери', 'номерів')}` : 'усе зайнято, але нижче найближчі вільні дати'}.`;
  renderRooms();
  $('#rooms').scrollIntoView({ behavior: 'smooth' });
});
pick('#rooms-list', (k) => {
  const [id, from] = k.split('|');
  if (state.search) state.guests = state.search.guests;
  state.start = null; state.end = null;
  selectRoom(id);
  if (from) {
    state.start = fromIso(from); state.end = addDays(state.start, state.search.nights);
    state.month = new Date(state.start.getFullYear(), state.start.getMonth(), 1);
    renderCalendar(); renderQuote();
  }
  $('#book').scrollIntoView({ behavior: 'smooth' });
});
$('#compare').innerHTML = `<thead><tr><th scope="col">Номер</th>${ROOMS.map((r) => `<th scope="col">${r.name}</th>`).join('')}</tr></thead><tbody>${[
  ['Гостей', (r) => `до ${r.guests}`], ['Площа', (r) => `${r.area} м²`], ['Ліжка', (r) => r.beds], ['Ванна', (r) => r.bath], ['Вид', (r) => r.view],
  ['Кухня', (r) => r.kitchen], ['Чан', (r) => (r.ownTub ? 'власний, у ціні' : 'спільний, 900 грн за вечір')], ['Ціна за ніч', (r) => `<b>від ${uah(r.price)}</b>`],
].map(([label, get]) => `<tr><th scope="row">${label}</th>${ROOMS.map((r) => `<td>${get(r)}</td>`).join('')}</tr>`).join('')}</tbody>`;

// ---------------------------------------------------------------- calendar
$('#room').innerHTML = ROOMS.map((r) => `<option value="${r.id}">${r.name} · від ${uah(r.price)}</option>`).join('');
$('#room').addEventListener('change', (e) => selectRoom(e.target.value));
$('#guests').addEventListener('change', (e) => { state.guests = Number(e.target.value); renderExtras(); renderQuote(); });

function selectRoom(id) {
  state.room = ROOMS.find((r) => r.id === id);
  $('#room').value = id;
  $('#guests').innerHTML = Array.from({ length: state.room.guests }, (_, i) => `<option>${i + 1}</option>`).join('');
  state.guests = Math.min(state.guests, state.room.guests);
  $('#guests').value = state.guests;
  if (state.room.ownTub) delete state.extras.tub;
  if (state.start && hasBusy(state.room, state.start, state.end || addDays(state.start, 1))) {
    state.start = null; state.end = null;
    toast('У цьому номері ваші дати зайняті. Оберіть інші.');
  }
  renderCalendar(); renderExtras(); renderQuote();
}

function renderCalendar() {
  const first = state.month;
  $('#month-label').textContent = `${MONTHS[first.getMonth()]} ${first.getFullYear()}`;
  $('#prev').disabled = first <= new Date(today.getFullYear(), today.getMonth(), 1);
  const offset = (first.getDay() + 6) % 7; // Monday first
  const count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const cells = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'].map((d) => `<span class="cal__dow">${d}</span>`);
  for (let i = 0; i < offset; i++) cells.push('<span></span>');
  for (let n = 1; n <= count; n++) {
    const date = new Date(first.getFullYear(), first.getMonth(), n);
    const past = date < today;
    const busy = !past && isBusy(state.room, date);
    const inRange = state.start && state.end && date >= state.start && date <= state.end;
    const edge = (state.start && +date === +state.start) || (state.end && +date === +state.end);
    const cls = ['cal__day', past && 'is-past', busy && 'is-busy', inRange && 'is-range', edge && 'is-edge'].filter(Boolean).join(' ');
    const price = nightPrice(state.room, date);
    cells.push(`<button type="button" class="${cls}" data-k="${iso(date)}" ${past ? 'disabled' : ''} aria-label="${n} ${MONTHS[first.getMonth()].toLowerCase()}, ${past ? 'минуло' : busy ? 'зайнято' : uah(price)}">${n}${past || busy ? '' : `<small>${(price / 1000).toFixed(1).replace('.', ',')}</small>`}</button>`);
  }
  draw($('#cal'), cells.join(''));
}
pick('#cal', (k) => pickDate(fromIso(k)));
function pickDate(date) {
  // A busy night can still be a check-out day, but not a check-in day.
  if (!state.start || state.end || date <= state.start) {
    if (isBusy(state.room, date)) { toast('Ця ніч уже зайнята. Оберіть інший день заїзду.'); return; }
    state.start = date; state.end = null;
  } else {
    const problem = between(state.start, date) < MIN_NIGHTS ? `Мінімальне бронювання — ${MIN_NIGHTS} ночі.`
      : hasBusy(state.room, state.start, date) ? 'У цьому проміжку є зайняті ночі.' : '';
    if (!problem) state.end = date;
    else if (isBusy(state.room, date)) { toast(`${problem} Оберіть інші дати.`); return; }
    else {
      // Start a new stay from the clicked day instead of leaving the visitor stuck.
      state.start = date;
      toast(`${problem} Почнемо з цього дня: тепер оберіть виїзд.`);
    }
  }
  renderCalendar(); renderExtras(); renderQuote();
}
const turn = (n) => { state.month = new Date(state.month.getFullYear(), state.month.getMonth() + n, 1); renderCalendar(); };
$('#prev').addEventListener('click', () => turn(-1));
$('#next').addEventListener('click', () => turn(1));

// ---------------------------------------------------------------- extras
const nightsNow = () => (state.start && state.end ? between(state.start, state.end) : MIN_NIGHTS);
function extraCost(x) {
  const n = state.extras[x.id] || 0;
  if (!n) return 0;
  return x.price * { evening: n, guestNight: state.guests * nightsNow(), guest: state.guests, stay: 1 }[x.per];
}
function renderExtras() {
  if (state.extras.tub > nightsNow()) state.extras.tub = nightsNow();
  draw($('#extras'), EXTRAS.map((x) => {
    const n = state.extras[x.id] || 0;
    const own = x.id === 'tub' && state.room.ownTub;
    const control = own ? '<b class="ok">у ціні</b>'
      : x.per === 'evening' ? `<span class="count"><button type="button" data-k="${x.id}|-1" ${n ? '' : 'disabled'} aria-label="Менше вечорів">−</button><b aria-live="polite">${n}</b><button type="button" data-k="${x.id}|1" ${n >= nightsNow() ? 'disabled' : ''} aria-label="Більше вечорів">+</button></span>`
      : `<button type="button" class="add" data-k="${x.id}|0" aria-pressed="${!!n}" aria-label="${x.name}">${n ? '✓ Додано' : '+ Додати'}</button>`;
    return `<li class="${n || own ? 'is-on' : ''}"><i aria-hidden="true">${x.icon}</i><span><b>${x.name}</b><small>${uah(x.price)} ${x.note}</small></span>${control}</li>`;
  }).join(''));
}
pick('#extras', (k) => {
  const [id, step] = k.split('|');
  state.extras[id] = Number(step) ? Math.max(0, (state.extras[id] || 0) + Number(step)) : state.extras[id] ? 0 : 1;
  renderExtras(); renderQuote();
});

// ---------------------------------------------------------------- quote and booking
function total() {
  const p = stayPrice(state.room, state.start, state.end);
  return { ...p, sum: p.total + EXTRAS.reduce((t, x) => t + extraCost(x), 0) };
}
function renderQuote() {
  const box = $('#quote');
  if (!state.start) { box.innerHTML = '<p class="muted">Оберіть дату заїзду в календарі.</p>'; return; }
  if (!state.end) { box.innerHTML = `<p>Заїзд: <b>${fmt(state.start)}</b></p><p class="muted">Тепер оберіть дату виїзду.</p>`; return; }
  const p = total();
  const line = (label, value) => `<li><span>${label}</span><b>${value}</b></li>`;
  box.innerHTML = `
    <p><b>${state.room.name}</b>, ${guestsText(state.guests)}</p>
    <p>${fmt(state.start)} → ${fmt(state.end)} · ${nightsText(p.nights)}</p>
    <ul class="lines">
      ${line(`${p.nights} × ${uah(state.room.price)}`, uah(p.base))}
      ${p.weekend ? line('П’ятниця й субота, +15%', uah(p.weekend)) : ''}
      ${p.holiday ? line(`${p.holidayName}, +${p.holidayName[0] === 'Л' ? 15 : 40}%`, uah(p.holiday)) : ''}
      ${p.off ? line(`Знижка за ${p.nights >= 7 ? '7' : '5'}+ ночей`, `−${uah(p.off)}`) : ''}
      ${line('Сніданки', 'включено')}
      ${EXTRAS.filter((x) => state.extras[x.id]).map((x) => line(x.per === 'evening' ? `${x.name} × ${state.extras[x.id]}` : x.name, uah(extraCost(x)))).join('')}
    </ul>
    <p class="sum"><span>Разом</span><b>${uah(p.sum)}</b></p>
    <p class="muted small">Це ${uah(p.sum / p.nights / state.guests)} за ніч на людину.</p>`;
}
$('#book-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const phone = $('#b-phone').value.replace(/[\s()-]/g, '');
  const error = !state.start || !state.end ? 'Оберіть дати заїзду й виїзду в календарі.'
    : $('#b-name').value.trim().length < 2 ? 'Вкажіть ім’я.'
    : !/^(\+?380|0)\d{9}$/.test(phone) ? 'Вкажіть телефон у форматі +380 67 123 45 67.' : '';
  $('#b-error').textContent = error;
  if (error) return;
  store(STORE, { room: state.room.id, start: iso(state.start), end: iso(state.end), guests: state.guests, sum: total().sum, extras: EXTRAS.filter((x) => state.extras[x.id]).map((x) => x.name) });
  toast('Дати ваші! Ми зателефонуємо протягом години. (Концепт: дані лишаються у вашому браузері.)');
  e.target.reset();
  Object.assign(state, { start: null, end: null, extras: {} });
  renderAll();
});
function renderMine() {
  const s = load(STORE, null);
  if (!s || s.end < iso(today)) { $('#mine').innerHTML = ''; return; }
  const room = ROOMS.find((r) => r.id === s.room), left = between(today, fromIso(s.start));
  $('#mine').innerHTML = `<div class="stay"><p><b>${left > 0 ? `${left} ${plural(left, 'день', 'дні', 'днів')} до гір` : 'Ви вже в горах'}</b></p>
    <p>${room.name}, ${fmt(fromIso(s.start))} – ${fmt(fromIso(s.end))}, ${guestsText(s.guests)} · ${uah(s.sum)}</p>${s.extras.length ? `<p class="small">Також: ${s.extras.join(', ').toLowerCase()}</p>` : ''}
    <p class="stay__do"><button type="button" data-k="ics">Додати в календар</button><button type="button" data-k="cancel">Скасувати</button></p></div>`;
}
pick('#mine', (k) => {
  const s = load(STORE, null);
  if (k === 'cancel') {
    if (between(today, fromIso(s.start)) < 3) { toast('До заїзду менше 3 днів. Зателефонуйте нам, спробуємо перенести дати.'); return; }
    store(STORE, null); toast('Бронювання скасовано. Дати знову вільні.'); renderAll();
    return;
  }
  const text = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Smereka concept//UK', 'BEGIN:VEVENT', `UID:${s.start}@smereka.example`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d{3}/g, '')}`,
    `DTSTART;VALUE=DATE:${s.start.replace(/-/g, '')}`, `DTEND;VALUE=DATE:${s.end.replace(/-/g, '')}`, 'SUMMARY:Смерекова хата\\, Карпати', 'DESCRIPTION:Заїзд з 14:00\\, виїзд до 11:00', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/calendar' }));
  a.download = 'smerekova-khata.ics';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});

// ---------------------------------------------------------------- two-day plan and packing list
const SEASONS = [['winter', 'Зима'], ['summer', 'Тепла пора']];
const MOODS = [['kids', 'З дітьми'], ['active', 'Активно'], ['quiet', 'Удвох і спокійно']];
const PLANS = {
  winter: {
    kids: [['Ґринджоли на галявині за садибою', 'Обід і казка біля каміна', 'Ліпимо вареники разом із господинею'], ['Прогулянка до замерзлого водоспаду', 'Годуємо овець у сусідів', 'Какао й настільні ігри у вітальні']],
    active: [['Лижі: підйомник за 4 км, відкрито з 9:00', 'Ще кілька спусків і чай на горі', 'Чан під снігом'], ['Снігоступи стежкою на полонину', 'Обід із собою на вершині', 'Банош і мʼязи відпочивають']],
    quiet: [['Пізній сніданок і кава на балконі', 'Повільна прогулянка лісом', 'Чан удвох, поки падає сніг'], ['Книжка біля вікна', 'Водоспад, коли там нікого немає', 'Вечеря при свічках у садибі']],
  },
  summer: {
    kids: [['Стежка до водоспаду, 15 хвилин', 'Обід і гойдалки в саду', 'Вогнище й картопля в попелі'], ['Збираємо чорниці з господарем', 'Ферма: кози, сир, молоко', 'Дивимося на зорі з пледа']],
    active: [['Підйом на вершину, 5 годин туди й назад', 'Перекус на полонині', 'Чан для втомлених ніг'], ['Велосипеди вздовж річки', 'Купання в холодній ямі під порогом', 'Мангал на терасі']],
    quiet: [['Сніданок у саду', 'Гамак і нічого більше', 'Захід сонця з полонини'], ['Сироварня по сусідству', 'Книжка в тіні смерек', 'Вечеря надворі й тиша']],
  },
};
const PACK = {
  winter: ['Термобілизна', 'Непромокальні черевики', 'Рукавиці й шапка', 'Купальник для чану', 'Термос'],
  summer: ['Трекінгове взуття', 'Дощовик', 'Засіб від комах', 'Купальник для чану', 'Крем від сонця'],
  kids: ['Змінний одяг для дітей', 'Улюблена іграшка'], active: ['Рюкзак на один день', 'Павербанк'], quiet: ['Книжка', 'Теплий светр'],
};
const trip = { season: winter ? 'winter' : 'summer', mood: 'quiet' };
const seg = (list, on) => list.map(([id, label]) => `<button type="button" data-k="${id}" aria-pressed="${id === on}">${label}</button>`).join('');
function renderPlan() {
  draw($('#p-season'), seg(SEASONS, trip.season));
  draw($('#p-mood'), seg(MOODS, trip.mood));
  $('#days').innerHTML = PLANS[trip.season][trip.mood].map((day, i) => `<div class="day"><h3>День ${i + 1}</h3><ol>${day.map((text, j) => `<li><small>${['Ранок', 'День', 'Вечір'][j]}</small>${text}</li>`).join('')}</ol></div>`).join('');
  const items = [...PACK[trip.season], ...PACK[trip.mood]], done = load(PACK_STORE, []);
  draw($('#pack'), items.map((x) => `<li><label><input type="checkbox" data-k="${x}" ${done.includes(x) ? 'checked' : ''}><span>${x}</span></label></li>`).join(''));
  $('#pack-count').textContent = `· зібрано ${items.filter((x) => done.includes(x)).length} з ${items.length}`;
}
pick('#p-season', (k) => { trip.season = k; renderPlan(); });
pick('#p-mood', (k) => { trip.mood = k; renderPlan(); });
$('#pack').addEventListener('change', (e) => {
  const done = new Set(load(PACK_STORE, []));
  e.target.checked ? done.add(e.target.dataset.k) : done.delete(e.target.dataset.k);
  store(PACK_STORE, [...done]);
  renderPlan();
});

// ---------------------------------------------------------------- directions
const ROUTES = {
  lviv: ['Зі Львова', [['Авто', 'Близько 4 годин через Стрий та Івано-Франківськ, дорога чищена цілий рік.'], ['Потяг', 'До Івано-Франківська близько 2,5 години, далі автобус у гори, ще 2 години.'], ['Останні 5 км', 'Від станції забираємо своїм авто: додайте трансфер до бронювання.']]],
  frank: ['З Івано-Франківська', [['Авто', 'Близько 2 годин. Заправтеся в місті: ближче до гір заправок мало.'], ['Автобус', 'Від автостанції щогодини, до нашого села близько 2 годин.'], ['Останні 600 м', 'Підйом від зупинки пішки 10 хвилин. З валізами зустрінемо.']]],
  kyiv: ['З Києва', [['Нічний потяг', 'До Івано-Франківська, зранку ви вже майже в горах.'], ['Далі', 'Автобусом 2 години або нашим трансфером від станції.'], ['Авто', 'Близько 9–10 годин. Радимо виїхати рано або заночувати дорогою.']]],
};
let from = 'lviv';
function renderRoute() {
  draw($('#from'), seg(Object.entries(ROUTES).map(([id, [label]]) => [id, label]), from));
  $('#route').innerHTML = ROUTES[from][1].map(([t, d]) => `<li><b>${t}</b><span>${d}</span></li>`).join('');
}
pick('#from', (k) => { from = k; renderRoute(); });

function renderAll() { renderRooms(); renderCalendar(); renderExtras(); renderQuote(); renderMine(); }
selectRoom(ROOMS[0].id);
renderAll();
renderPlan();
renderRoute();
