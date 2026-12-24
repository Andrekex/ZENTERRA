/* Ліра — concept salon site by Zenterra IT. Everything runs in this browser; nothing is sent. */

// ---------------------------------------------------------------- data
// byLength: price and time depend on hair length.
const SERVICES = [
  { id: 'cut', cat: 'Волосся', name: 'Жіноча стрижка', minutes: 60, price: 650, byLength: true, note: 'з миттям і сушкою' },
  { id: 'cut-m', cat: 'Волосся', name: 'Чоловіча стрижка', minutes: 30, price: 400 },
  { id: 'tone', cat: 'Волосся', name: 'Фарбування в один тон', minutes: 120, price: 1600, byLength: true, note: 'фарба й догляд у вартості' },
  { id: 'complex', cat: 'Волосся', name: 'Складне фарбування', minutes: 210, price: 3200, byLength: true, note: 'освітлення, тонування, догляд' },
  { id: 'style', cat: 'Волосся', name: 'Укладка', minutes: 45, price: 500, byLength: true },
  { id: 'care', cat: 'Волосся', name: 'Відновлення волосся', minutes: 60, price: 900, byLength: true, note: 'після освітлення чи літа' },
  { id: 'mani', cat: 'Нігті', name: 'Манікюр з покриттям', minutes: 90, price: 700 },
  { id: 'pedi', cat: 'Нігті', name: 'Педикюр з покриттям', minutes: 90, price: 850 },
  { id: 'mani-j', cat: 'Нігті', name: 'Японський манікюр', minutes: 60, price: 600, note: 'без покриття, з полірувальною пастою' },
  { id: 'nail-off', cat: 'Нігті', name: 'Зняття покриття', minutes: 30, price: 150 },
  { id: 'clean', cat: 'Обличчя', name: 'Чистка обличчя', minutes: 75, price: 1100 },
  { id: 'massage', cat: 'Обличчя', name: 'Масаж обличчя', minutes: 45, price: 700 },
  { id: 'brows', cat: 'Обличчя', name: 'Корекція та фарбування брів', minutes: 45, price: 450 },
  { id: 'lashes', cat: 'Обличчя', name: 'Ламінування вій', minutes: 60, price: 750 },
];
const LENGTHS = [
  { id: 'short', label: 'Коротке', price: 1, minutes: 0 },
  { id: 'mid', label: 'До плечей', price: 1.2, minutes: 15 },
  { id: 'long', label: 'Довге', price: 1.4, minutes: 30 },
];
// off: days of the week without this master (0 is Sunday).
const MASTERS = [
  { id: 'olena', name: 'Олена', role: 'Колористка', years: 11, does: ['cut', 'tone', 'complex', 'style', 'care'], off: [0, 1], color: '#c98a9b' },
  { id: 'danylo', name: 'Данило', role: 'Барбер, стиліст', years: 6, does: ['cut', 'cut-m', 'style'], off: [2], color: '#8fb0a8' },
  { id: 'yulia', name: 'Юлія', role: 'Перукарка', years: 4, does: ['cut', 'cut-m', 'tone', 'style', 'care'], off: [4], color: '#b99a7c' },
  { id: 'iryna', name: 'Ірина', role: 'Майстриня манікюру', years: 8, does: ['mani', 'pedi', 'mani-j', 'nail-off'], off: [0], color: '#a895c2' },
  { id: 'sofia', name: 'Софія', role: 'Майстриня манікюру', years: 3, does: ['mani', 'pedi', 'nail-off'], off: [3], color: '#c9a25e' },
  { id: 'marta', name: 'Марта', role: 'Косметологиня, бровистка', years: 9, does: ['clean', 'massage', 'brows', 'lashes'], off: [1], color: '#8ba3c4' },
];
// level: 1 is black, 9 is the lightest blond.
const SHADES = [
  { name: 'Чорний шоколад', hair: '#2c1d1b', shine: '#5b3f39', level: 1 },
  { name: 'Каштан', hair: '#5a3325', shine: '#8c5a43', level: 3 },
  { name: 'Вишня', hair: '#6d1f2e', shine: '#a64757', level: 3 },
  { name: 'Мідний', hair: '#a9502a', shine: '#d98753', level: 5 },
  { name: 'Карамель', hair: '#a9754a', shine: '#d6a878', level: 6 },
  { name: 'Рожеве золото', hair: '#d49a93', shine: '#f0c9c2', level: 8 },
  { name: 'Медовий блонд', hair: '#d9ad66', shine: '#f3d79f', level: 8 },
  { name: 'Попелястий блонд', hair: '#c9bda9', shine: '#ebe3d5', level: 9 },
];
const BASES = [{ id: 'dark', label: 'Темне', level: 2 }, { id: 'mid', label: 'Русяве', level: 5 }, { id: 'light', label: 'Світле', level: 8 }];
const HOURS = { 0: [10, 18], 1: [9, 21], 2: [9, 21], 3: [9, 21], 4: [9, 21], 5: [9, 21], 6: [9, 21] };
const DAY_NAMES = ['Неділя', 'Понеділок', 'Вівторок', 'Середа', 'Четвер', 'П’ятниця', 'Субота'];
const DAY_SHORT = ['Нд', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
const MAX_SERVICES = 4;
const COMBO = 0.1;
const STORE = 'lira-visits-v1';

// ---------------------------------------------------------------- helpers
const $ = (s) => document.querySelector(s);
const uah = (n) => `${Math.round(n / 10) * 10}`.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' грн';
const hm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
const duration = (m) => [Math.floor(m / 60) ? `${Math.floor(m / 60)} год` : '', m % 60 ? `${m % 60} хв` : ''].filter(Boolean).join(' ');
const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const keyOf = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const longDate = (d) => d.toLocaleDateString('uk-UA', { weekday: 'long', day: 'numeric', month: 'long' });
const load = () => { try { return JSON.parse(localStorage.getItem(STORE)) || []; } catch { return []; } };
const store = (list) => { try { localStorage.setItem(STORE, JSON.stringify(list)); } catch { /* private mode: keep going without saving */ } };

function toast(text) {
  const t = $('#toast');
  t.textContent = text;
  t.classList.add('is-on');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove('is-on'), 3400);
}
// Redraw a block without losing keyboard focus on the button that was pressed.
function draw(box, html) {
  const key = box.contains(document.activeElement) && document.activeElement.dataset.k;
  box.innerHTML = html;
  if (key) box.querySelector(`[data-k="${key}"]`)?.focus({ preventScroll: true });
}
const button = (k, label, on, cls = '', disabled = false) => `<button type="button" class="${cls}" data-k="${k}" aria-pressed="${on}" ${disabled ? 'disabled' : ''}>${label}</button>`;
function pick(box, handler) {
  $(box).addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b && !b.disabled) handler(b.dataset.k); });
}

const now = new Date();
const state = { cat: 'Волосся', length: 'mid', visit: [], prefs: {}, day: null, time: null, shade: SHADES[3], base: 'mid', gift: { sum: 1000, style: 'rose', code: '' } };

const lengthOf = () => LENGTHS.find((l) => l.id === state.length);
function quote(id) {
  const s = SERVICES.find((x) => x.id === id);
  const l = s.byLength ? lengthOf() : LENGTHS[0];
  return { ...s, price: s.price * l.price, minutes: s.minutes + l.minutes };
}
function totals() {
  const items = state.visit.map(quote);
  const sum = items.reduce((t, s) => t + s.price, 0);
  const combo = new Set(items.map((s) => s.cat)).size > 1;
  return { items, sum, combo, total: combo ? sum * (1 - COMBO) : sum, minutes: items.reduce((t, s) => t + s.minutes, 0) };
}

// ---------------------------------------------------------------- price list
const CATS = [...new Set(SERVICES.map((s) => s.cat))];
function renderPrices() {
  draw($('#tabs'), CATS.map((c) => button(c, c, c === state.cat)).join(''));
  draw($('#length'), LENGTHS.map((l) => button(l.id, l.label, l.id === state.length)).join(''));
  $('#length-box').hidden = state.cat !== 'Волосся';
  draw($('#prices'), SERVICES.filter((s) => s.cat === state.cat).map((s) => {
    const q = quote(s.id);
    const on = state.visit.includes(s.id);
    return `<li class="${on ? 'is-on' : ''}"><span>${s.name}<small>${duration(q.minutes)}${s.note ? ` · ${s.note}` : ''}</small></span><b>${uah(q.price)}</b>
      <button type="button" class="add" data-k="${s.id}" aria-pressed="${on}" aria-label="${on ? 'Прибрати' : 'Додати'}: ${s.name}">${on ? '✓ У візиті' : '+ Додати'}</button></li>`;
  }).join(''));
}
pick('#tabs', (k) => { state.cat = k; renderPrices(); });
pick('#length', (k) => { state.length = k; state.time = null; renderAll(); });
pick('#prices', toggleService);

function toggleService(id) {
  if (state.visit.includes(id)) state.visit = state.visit.filter((x) => x !== id);
  else if (state.visit.length >= MAX_SERVICES) return toast('За один візит — до чотирьох послуг. Приберіть одну, щоб додати іншу.');
  else {
    // Only one of these makes sense per visit.
    if (id === 'tone') state.visit = state.visit.filter((x) => x !== 'complex');
    if (id === 'complex') state.visit = state.visit.filter((x) => x !== 'tone');
    state.visit.push(id);
  }
  state.time = null;
  renderAll();
}

// ---------------------------------------------------------------- shade try-on
function shadePlan() {
  const base = BASES.find((b) => b.id === state.base);
  const lift = state.shade.level - base.level;
  const id = lift > 1 ? 'complex' : 'tone';
  const text = lift > 4 ? 'Щоб перейти з темного у світле, потрібне освітлення. Радимо робити це поступово: можливо, знадобиться другий візит за місяць.'
    : lift > 1 ? 'Потрібне легке освітлення, а потім тонування. Усе за один візит.'
    : lift < -3 ? 'Освітлювати не треба. Спершу повернемо волоссю теплий пігмент, щоб колір не вимився.'
    : 'Освітлювати не треба: достатньо фарбування в один тон.';
  return { id, text, q: quote(id) };
}
function renderShade() {
  draw($('#swatches'), SHADES.map((s, i) => `<button type="button" data-k="${i}" style="--c:${s.hair};--s:${s.shine}" aria-pressed="${s === state.shade}" aria-label="${s.name}"></button>`).join(''));
  draw($('#base'), BASES.map((b) => button(b.id, b.label, b.id === state.base)).join(''));
  const p = $('#shade-portrait');
  p.style.setProperty('--hair', state.shade.hair);
  p.style.setProperty('--shine', state.shade.shine);
  p.dataset.length = state.length;
  $('#shade-name').textContent = state.shade.name;
  const plan = shadePlan();
  $('#verdict').innerHTML = `<p><b>${plan.q.name}</b></p><p>${plan.text}</p><p class="verdict__sum"><b>${uah(plan.q.price)}</b><span>${duration(plan.q.minutes)} · ${{ short: 'коротке волосся', mid: 'волосся до плечей', long: 'довге волосся' }[state.length]}</span></p>`;
  $('#shade-add').textContent = state.visit.includes(plan.id) ? 'Уже у візиті ✓' : 'Додати у візит';
}
pick('#swatches', (k) => { state.shade = SHADES[k]; renderShade(); });
pick('#base', (k) => { state.base = k; renderShade(); });
$('#shade-add').addEventListener('click', () => {
  const { id, q } = shadePlan();
  if (!state.visit.includes(id)) { toggleService(id); if (state.visit.includes(id)) toast(`Додали: ${q.name.toLowerCase()}, відтінок «${state.shade.name}».`); }
  $('#booking').scrollIntoView({ behavior: 'smooth' });
});

// ---------------------------------------------------------------- free time
// Busy half-hours are invented, but stay the same for a given master and day.
function busy(master, day, m) {
  const text = `${master.id}${keyOf(day)}${Math.floor(m / 60)}`;
  return text.split('').reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 9973, 7) % 10 < 3;
}
const booked = (master, day, m) => load().some((v) => v.day === keyOf(day) && v.plan.some((p) => p.master === master.id && m >= p.from && m < p.to));
const closed = (d) => d.getMonth() === 0 && d.getDate() === 1;
function isFree(master, day, from, to) {
  if (closed(day) || master.off.includes(day.getDay())) return false;
  for (let m = from; m < to; m += 30) if (busy(master, day, m) || booked(master, day, m)) return false;
  return true;
}
function orders(list) {
  if (list.length < 2) return [list];
  return list.flatMap((x, i) => orders([...list.slice(0, i), ...list.slice(i + 1)]).map((rest) => [x, ...rest]));
}
// Finds masters who are free one after another, trying every order of the services.
function planFrom(day, start) {
  const close = HOURS[day.getDay()][1] * 60;
  for (const order of orders(state.visit.map(quote))) {
    let t = start;
    const plan = [];
    for (const s of order) {
      const to = t + Math.ceil(s.minutes / 30) * 30;
      const pref = state.prefs[s.cat];
      const m = to <= close && MASTERS.find((x) => x.does.includes(s.id) && (!pref || pref === x.id) && isFree(x, day, t, to));
      if (!m) break;
      plan.push({ service: s.name, master: m.id, name: m.name, from: t, to });
      t = to;
    }
    if (plan.length === order.length) return plan;
  }
  return null;
}
function starts(day) {
  const [open, close] = HOURS[day.getDay()];
  const isToday = keyOf(day) === keyOf(now);
  const list = [];
  for (let m = open * 60; m < close * 60; m += 30) {
    if (isToday && m < now.getHours() * 60 + now.getMinutes() + 60) continue;
    if (planFrom(day, m)) list.push(m);
  }
  return list;
}
const days = Array.from({ length: 14 }, (_, i) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + i));

// ---------------------------------------------------------------- visit and booking
function renderVisit() {
  const { items, sum, combo, total, minutes } = totals();
  draw($('#visit'), items.length ? `
    <ul class="visit__list">${items.map((s) => `<li><span>${s.name}<small>${duration(s.minutes)}</small></span><b>${uah(s.price)}</b><button type="button" data-k="${s.id}" aria-label="Прибрати: ${s.name}">×</button></li>`).join('')}</ul>
    ${combo ? `<p class="visit__row"><span>Знижка за комплекс, 10%</span><b>−${uah(sum - total)}</b></p>` : `<p class="muted small">Додайте послугу з іншої категорії, і на весь візит буде знижка 10%.</p>`}
    <p class="visit__row visit__total"><span>Разом · ${duration(minutes)}</span><b>${uah(total)}</b></p>`
    : `<p>Поки порожньо. Почніть із популярного:</p><div class="chips">${['cut', 'mani', 'brows'].map((id) => `<button type="button" class="chip" data-k="${id}">+ ${quote(id).name}</button>`).join('')}</div>`);
}
pick('#visit', toggleService);

function renderBooking() {
  const cats = [...new Set(state.visit.map((id) => quote(id).cat))];
  draw($('#b-masters'), cats.length ? cats.map((cat) => {
    const ids = state.visit.filter((id) => quote(id).cat === cat);
    const fits = MASTERS.filter((m) => ids.every((id) => m.does.includes(id)));
    if (state.prefs[cat] && !fits.some((m) => m.id === state.prefs[cat])) state.prefs[cat] = '';
    return `<div class="pref"><span>${cat}</span><div class="chips">${[{ id: '', name: 'Будь-хто' }, ...fits].map((m) => button(`${cat}|${m.id}`, m.name, (state.prefs[cat] || '') === m.id, 'chip')).join('')}</div></div>`;
  }).join('') : '<p class="muted small">Спершу додайте послуги у візит.</p>');

  const free = state.visit.length ? days.map(starts) : days.map(() => []);
  if (state.visit.length && (state.day === null || !free[state.day].length)) {
    const first = free.findIndex((f) => f.length);
    state.day = first < 0 ? null : first;
  }
  if (!state.visit.length) state.day = null;
  draw($('#b-days'), days.map((d, i) => button(i, `<small>${i === 0 ? 'Сьогодні' : i === 1 ? 'Завтра' : DAY_SHORT[d.getDay()]}</small>${d.getDate()}.${String(d.getMonth() + 1).padStart(2, '0')}<small>${state.visit.length ? (free[i].length ? `${free[i].length} ${plural(free[i].length, 'вікно', 'вікна', 'вікон')}` : 'немає') : '—'}</small>`, i === state.day, 'chip', !free[i].length)).join(''));

  const slots = state.day === null ? [] : free[state.day];
  if (!slots.includes(state.time)) state.time = null;
  draw($('#b-times'), slots.length ? slots.map((m) => button(m, hm(m), m === state.time, 'chip')).join('')
    : `<p class="muted small">${state.visit.length ? 'За два тижні не знайшли часу, щоб зробити все підряд. Оберіть «Будь-хто» або приберіть одну послугу.' : 'Тут зʼявиться вільний час.'}</p>`);

  const plan = state.time === null ? null : planFrom(days[state.day], state.time);
  const { total } = totals();
  $('#b-plan').innerHTML = plan ? `<div class="plan"><p><b>${longDate(days[state.day])}</b> · ${uah(total)}</p>
    <ol>${plan.map((p) => `<li><time>${hm(p.from)}</time><span>${p.service}<small>${p.name}</small></span></li>`).join('')}<li><time>${hm(plan[plan.length - 1].to)}</time><span>Готово</span></li></ol></div>` : '';
}
pick('#b-masters', (k) => { const [cat, id] = k.split('|'); state.prefs[cat] = id; state.time = null; renderBooking(); });
pick('#b-days', (k) => { state.day = Number(k); state.time = null; renderBooking(); });
pick('#b-times', (k) => { state.time = Number(k); renderBooking(); });

$('#booking-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('#b-name').value.trim();
  const phone = $('#b-phone').value.replace(/[\s()-]/g, '');
  const error = !state.visit.length ? 'Додайте у візит хоча б одну послугу.' : state.time === null ? 'Оберіть час початку.'
    : name.length < 2 ? 'Вкажіть ім’я.' : !/^(\+?380|0)\d{9}$/.test(phone) ? 'Вкажіть телефон у форматі +380 67 123 45 67.' : '';
  $('#b-error').textContent = error;
  if (error) return;
  const day = days[state.day];
  store([...load(), { id: Date.now(), day: keyOf(day), plan: planFrom(day, state.time), total: totals().total }]);
  toast(`Дякуємо, ${name}! Візит записано. (Концепт: дані лишаються у вашому браузері.)`);
  e.target.reset();
  Object.assign(state, { visit: [], prefs: {}, day: null, time: null });
  renderAll();
  $('#my-visits').scrollIntoView({ behavior: 'smooth', block: 'center' });
});

// ---------------------------------------------------------------- saved visits
const dateOf = (v, m = 0) => { const [y, mo, d] = v.day.split('-').map(Number); return new Date(y, mo - 1, d, 0, m); };
function renderMine() {
  const list = load().filter((v) => dateOf(v, v.plan[v.plan.length - 1].to) > new Date()).sort((a, b) => dateOf(a, a.plan[0].from) - dateOf(b, b.plan[0].from));
  $('#my-visits').innerHTML = list.length ? `<h3>Мої записи</h3>${list.map((v) => `
    <div class="mine"><p><b>${longDate(dateOf(v))}, ${hm(v.plan[0].from)}</b></p>
      <p class="muted small">${v.plan.map((p) => `${p.service} (${p.name})`).join(', ')} · ${uah(v.total)}</p>
      <p class="mine__do"><button type="button" data-ics="${v.id}">Додати в календар</button><button type="button" data-cancel="${v.id}">Скасувати</button></p></div>`).join('')}` : '';
}
$('#my-visits').addEventListener('click', (e) => {
  const { ics, cancel } = e.target.dataset;
  if (cancel) {
    const v = load().find((x) => x.id === Number(cancel));
    if (dateOf(v, v.plan[0].from) - new Date() < 3 * 3600000) return toast('До візиту менше 3 годин. Зателефонуйте нам, і ми допоможемо.');
    store(load().filter((x) => x !== v && x.id !== v.id));
    toast('Запис скасовано. Час знову вільний.');
    renderAll();
  }
  if (ics) {
    const v = load().find((x) => x.id === Number(ics));
    const stamp = (d) => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
    const text = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Lira concept//UK', 'BEGIN:VEVENT', `UID:${v.id}@lira.example`, `DTSTAMP:${stamp(new Date())}`,
      `DTSTART:${stamp(dateOf(v, v.plan[0].from))}`, `DTEND:${stamp(dateOf(v, v.plan[v.plan.length - 1].to))}`, 'SUMMARY:Студія краси «Ліра»',
      `DESCRIPTION:${v.plan.map((p) => `${hm(p.from)} ${p.service} (${p.name})`).join('\\n')}`, 'LOCATION:вул. Вигадана\\, 7\\, Львів', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/calendar' }));
    a.download = 'lira.ics';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
});

// ---------------------------------------------------------------- team
function nextFree(m) {
  const main = SERVICES.find((s) => s.id === m.does[0]);
  for (const d of days) {
    const [open, close] = HOURS[d.getDay()];
    for (let t = open * 60; t + main.minutes <= close * 60; t += 30) {
      if (keyOf(d) === keyOf(now) && t < now.getHours() * 60 + now.getMinutes() + 60) continue;
      if (isFree(m, d, t, t + Math.ceil(main.minutes / 30) * 30)) return { d, t, i: days.indexOf(d) };
    }
  }
  return null;
}
const when = (f) => (f ? `${f.i === 0 ? 'сьогодні' : f.i === 1 ? 'завтра' : DAY_SHORT[f.d.getDay()] + ' ' + f.d.getDate() + '.' + String(f.d.getMonth() + 1).padStart(2, '0')}, ${hm(f.t)}` : 'за два тижні');
function renderTeam() {
  const free = MASTERS.map(nextFree);
  $('#team-list').innerHTML = MASTERS.map((m, i) => `
    <li class="master">
      <span class="master__photo" style="--c:${m.color}" aria-hidden="true">${m.name[0]}</span>
      <div><h3>${m.name}</h3><p class="muted small">${m.role} · ${m.years} ${plural(m.years, 'рік', 'роки', 'років')} досвіду</p>
      <p class="small">Вихідні: ${m.off.map((d) => DAY_SHORT[d]).join(', ')}</p>
      <p class="master__free">Вільно ${when(free[i])}</p>
      <button type="button" class="link" data-k="${m.id}">Записатися</button></div>
    </li>`).join('');
  const first = free.filter(Boolean).sort((a, b) => a.d - b.d || a.t - b.t)[0];
  const text = when(first);
  $('#next-free').textContent = text[0].toUpperCase() + text.slice(1);
}
pick('#team-list', (id) => {
  const m = MASTERS.find((x) => x.id === id);
  const cat = SERVICES.find((s) => s.id === m.does[0]).cat;
  // Keep what the visitor already chose if this master can do it.
  if (!state.visit.some((v) => quote(v).cat === cat && m.does.includes(v)) && state.visit.length < MAX_SERVICES) state.visit.push(m.does[0]);
  state.prefs[cat] = id;
  state.time = null;
  renderAll();
  $('#booking').scrollIntoView({ behavior: 'smooth' });
});

// ---------------------------------------------------------------- gift certificate
const STYLES = [['rose', 'Пудра'], ['night', 'Вечір'], ['sage', 'Шавлія']];
function renderGift() {
  const g = state.gift;
  draw($('#gift-sums'), [500, 1000, 1500, 3000].map((n) => button(n, uah(n), n === g.sum, 'chip')).join(''));
  draw($('#gift-styles'), STYLES.map(([id, label]) => button(id, label, id === g.style, 'chip')).join(''));
  $('#gift-card').dataset.style = g.style;
  $('#c-sum').textContent = uah(g.sum);
  const to = $('#g-to').value.trim(), from = $('#g-from').value.trim();
  $('#c-to').textContent = [to || 'Для вас', from].filter(Boolean).join(' · ');
  $('#c-text').textContent = $('#g-text').value.trim() || 'Нехай цей день буде лише твоїм';
  $('#c-code').textContent = g.code || 'Код зʼявиться після оформлення';
  const until = new Date(now.getFullYear(), now.getMonth() + 6, now.getDate());
  $('#c-until').textContent = `до ${until.toLocaleDateString('uk-UA')}`;
}
pick('#gift-sums', (k) => { state.gift.sum = Number(k); state.gift.code = ''; renderGift(); });
pick('#gift-styles', (k) => { state.gift.style = k; renderGift(); });
['#g-to', '#g-from', '#g-text'].forEach((s) => $(s).addEventListener('input', () => { state.gift.code = ''; renderGift(); }));
$('#gift-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const abc = 'ACEHKMPTX234579';
  state.gift.code = 'LIRA-' + Array.from({ length: 6 }, () => abc[Math.floor(Math.random() * abc.length)]).join('');
  renderGift();
  toast('Сертифікат готовий. На справжньому сайті тут була б оплата, а картка прийшла б на пошту.');
});

// ---------------------------------------------------------------- hours, bottom bar
(function hours() {
  const h = HOURS[now.getDay()], t = now.getHours() + now.getMinutes() / 60;
  const open = !closed(now) && t >= h[0] && t < h[1];
  $('#open-dot').classList.toggle('is-open', open);
  $('#open-now').textContent = open ? `Відчинено до ${h[1]}:00 · Львів` : 'Зараз зачинено · запис онлайн цілодобово';
  $('#hours').innerHTML = [1, 2, 3, 4, 5, 6, 0].map((d) => `<li class="${d === now.getDay() ? 'is-today' : ''}"><span>${DAY_NAMES[d]}</span><b>${HOURS[d][0]}:00–${HOURS[d][1]}:00</b></li>`).join('') + '<li><span>1 січня</span><b>зачинено</b></li>';
})();
let bookingInView = false;
function renderBar() {
  const { items, total } = totals();
  const show = items.length > 0 && !bookingInView;
  $('#bar').hidden = !show;
  document.body.classList.toggle('has-bar', show);
  $('#bar-text').textContent = `${items.length} ${plural(items.length, 'послуга', 'послуги', 'послуг')} · ${uah(total)}`;
}
new IntersectionObserver(([e]) => { bookingInView = e.isIntersecting; renderBar(); }).observe($('#booking'));

function renderAll() { renderPrices(); renderShade(); renderVisit(); renderBooking(); renderTeam(); renderMine(); renderBar(); }
renderAll();
renderGift();
