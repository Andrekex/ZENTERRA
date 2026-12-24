/* Гараж 42 — concept car-service site by Zenterra IT. Prices are illustrative; nothing is sent. */

const CAR_CLASSES = [
  { id: 'small', label: 'Малолітражка', factor: 0.9 },
  { id: 'sedan', label: 'Седан / універсал', factor: 1 },
  { id: 'suv', label: 'Кросовер / SUV', factor: 1.2 },
  { id: 'van', label: 'Мікроавтобус', factor: 1.35 },
];
const WORKS = [
  { id: 'oil', name: 'Заміна масла й фільтра', labour: 450, parts: [900, 1600], hours: 0.5, icon: '🛢' },
  { id: 'diag', name: 'Комп’ютерна діагностика', labour: 500, parts: [0, 0], hours: 0.5, icon: '🔌' },
  { id: 'brakes', name: 'Гальмівні колодки (вісь)', labour: 700, parts: [1100, 2400], hours: 1, icon: '🛑' },
  { id: 'align', name: 'Розвал-сходження', labour: 800, parts: [0, 0], hours: 1, icon: '📐' },
  { id: 'tyres', name: 'Шиномонтаж (4 колеса)', labour: 900, parts: [0, 0], hours: 1, icon: '🛞' },
  { id: 'ac', name: 'Заправка кондиціонера', labour: 1100, parts: [400, 400], hours: 1, icon: '❄️' },
  { id: 'susp', name: 'Стійки стабілізатора (пара)', labour: 600, parts: [700, 1500], hours: 1, icon: '🔧' },
  { id: 'belt', name: 'Ремінь ГРМ з помпою', labour: 2800, parts: [3500, 7000], hours: 4, icon: '⚙️' },
];

const $ = (s) => document.querySelector(s);
const uah = (n) => `${Math.round(n / 10) * 10}`.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' грн';
const state = { car: 'sedan', works: new Set(['oil', 'diag']), parts: true };

function toast(text) {
  const t = $('#toast');
  t.textContent = text;
  t.classList.add('is-on');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove('is-on'), 3200);
}

$('#services-list').innerHTML = WORKS.map((w) => `<li><span aria-hidden="true">${w.icon}</span><b>${w.name}</b><small>від ${uah(w.labour * 0.9)}</small></li>`).join('');

$('#car-class').innerHTML = CAR_CLASSES.map((c) => `<button type="button" data-id="${c.id}">${c.label}</button>`).join('');
$('#works').innerHTML = WORKS.map((w) => `<label class="work"><input type="checkbox" value="${w.id}"><span>${w.name}</span><em>${w.hours} год</em></label>`).join('');

function calculate() {
  const car = CAR_CLASSES.find((c) => c.id === state.car);
  const chosen = WORKS.filter((w) => state.works.has(w.id));
  let low = 0, high = 0, hours = 0;
  const rows = chosen.map((w) => {
    const labour = w.labour * car.factor;
    const [pLow, pHigh] = state.parts ? w.parts.map((p) => p * car.factor) : [0, 0];
    low += labour + pLow; high += labour + pHigh; hours += w.hours;
    return `<li><span>${w.name}</span><b>${pHigh > pLow ? `${uah(labour + pLow)}–${uah(labour + pHigh)}` : uah(labour + pLow)}</b></li>`;
  });
  $('#breakdown').innerHTML = rows.join('');
  $('#total').textContent = !chosen.length ? '0 грн' : high > low ? `${uah(low)} – ${uah(high)}` : uah(low);
  $('#total-note').textContent = !chosen.length ? 'Оберіть роботи зліва.'
    : `${chosen.length} ${chosen.length === 1 ? 'робота' : chosen.length < 5 ? 'роботи' : 'робіт'} · близько ${hours} год · ${car.label}${state.parts ? ', з запчастинами' : ', ваші запчастини'}`;
  document.querySelectorAll('#car-class button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === state.car)));
  document.querySelectorAll('#works input').forEach((i) => { i.checked = state.works.has(i.value); });
  $('#parts').checked = state.parts;
}

document.querySelectorAll('#car-class button').forEach((b) => b.addEventListener('click', () => { state.car = b.dataset.id; calculate(); }));
document.querySelectorAll('#works input').forEach((i) => i.addEventListener('change', () => { i.checked ? state.works.add(i.value) : state.works.delete(i.value); calculate(); }));
$('#parts').addEventListener('change', (e) => { state.parts = e.target.checked; calculate(); });
calculate();

// Carry the estimate into the booking form.
$('#calc-book').addEventListener('click', () => {
  const names = WORKS.filter((w) => state.works.has(w.id)).map((w) => w.name.toLowerCase());
  if (names.length) $('#f-note').value = `Розрахунок: ${names.join(', ')}. Орієнтовно ${$('#total').textContent}.`;
});

// ---------------------------------------------------------------- open now & hours
const HOURS = { 1: [8, 20], 2: [8, 20], 3: [8, 20], 4: [8, 20], 5: [8, 20], 6: [9, 16], 0: null };
const DAY_NAMES = ['Неділя', 'Понеділок', 'Вівторок', 'Середа', 'Четвер', 'Пʼятниця', 'Субота'];
const DAY_SHORT = ['Нд', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
const MONTHS = ['січ', 'лют', 'бер', 'квіт', 'трав', 'черв', 'лип', 'серп', 'вер', 'жовт', 'лист', 'груд'];
const now = new Date();
(function openNow() {
  const h = HOURS[now.getDay()];
  const hour = now.getHours() + now.getMinutes() / 60;
  const open = h && hour >= h[0] && hour < h[1];
  $('#open-dot').classList.toggle('is-open', !!open);
  $('#open-now').textContent = open ? `Відчинено до ${h[1]}:00 · Львів, Сихів` : 'Зараз зачинено · запис онлайн працює цілодобово';
  $('#hours').innerHTML = [1, 2, 3, 4, 5, 6, 0].map((d) => `<li class="${d === now.getDay() ? 'is-today' : ''}"><span>${DAY_NAMES[d]}${d === now.getDay() ? ' · сьогодні' : ''}</span><b>${HOURS[d] ? `${HOURS[d][0]}:00–${HOURS[d][1]}:00` : 'вихідний'}</b></li>`).join('');
})();

// ---------------------------------------------------------------- repair status
const ORDER = {
  code: 'Г42-1187', car: 'Škoda Octavia 2017 · ВС 4217 НК', base: 3650,
  stages: [
    ['Авто прийнято', '08:40 · майстер Тарас'],
    ['Діагностика', '09:15 · ходова й гальма перевірені, фото в SMS'],
    ['Погодження', 'чекаємо вашої відповіді'],
    ['Ремонт', 'заміна передніх колодок і масла'],
    ['Готово до видачі', ''],
  ],
};
const order = { step: 2, extra: null };
const norm = (v) => v.toUpperCase().replace(/\s/g, '').replace(/^G/, 'Г');
function renderOrder() {
  const st = ORDER.stages.map(([title, note], i) => {
    let n = note;
    if (i === 2 && order.extra !== null) n = order.extra ? 'додаткову роботу погоджено' : 'від додаткової роботи відмовились';
    if (i === 3 && order.extra) n += ' + передні диски';
    if (i === 4) n = order.extra ? 'орієнтовно о 15:30' : 'орієнтовно о 14:00';
    const cls = i < order.step ? 'done' : i === order.step ? 'now' : '';
    return `<li class="${cls}"><b>${title}</b><span>${n}</span></li>`;
  });
  $('#timeline').innerHTML = st.join('');
  $('#st-order').textContent = `Замовлення ${ORDER.code}`;
  $('#st-car').textContent = ORDER.car;
  $('#st-eta').textContent = order.step < 2 ? 'Діагностика' : order.step === 2 ? 'Чекаємо на вас' : order.extra ? 'Готово ≈ 15:30' : 'Готово ≈ 14:00';
  $('#approve').hidden = order.extra !== null;
  $('#st-sum').textContent = uah(ORDER.base + (order.extra ? 2900 : 0));
}
$('#demo-code').addEventListener('click', () => { $('#order').value = ORDER.code; $('#status-form').requestSubmit(); });
$('#status-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const v = norm($('#order').value);
  const ok = v === norm(ORDER.code);
  $('#status-error').textContent = !v ? 'Введіть номер замовлення.' : ok ? '' : 'Такого замовлення не знайшли. Перевірте номер у SMS або спробуйте Г42-1187.';
  $('#status-card').hidden = !ok;
  if (ok) renderOrder();
});
$('#approve-yes').addEventListener('click', () => { order.extra = true; order.step = 3; renderOrder(); toast('Дякуємо! Майстер уже береться за роботу. Сума оновлена.'); });
$('#approve-no').addEventListener('click', () => { order.extra = false; order.step = 3; renderOrder(); toast('Добре, робимо лише погоджене. Нагадаємо про диски на наступному ТО.'); });

// ---------------------------------------------------------------- maintenance planner
const PLAN = [
  { name: 'Масло й масляний фільтр', every: 10000, work: 'oil', from: 'oil' },
  { name: 'Повітряний і салонний фільтри', every: 20000 },
  { name: 'Гальмівні колодки (перевірка)', every: 30000, work: 'brakes' },
  { name: 'Свічки запалювання', every: 40000 },
  { name: 'Гальмівна рідина', years: 2 },
  { name: 'Ремінь ГРМ з помпою', every: 90000, work: 'belt' },
];
function plan() {
  const km = +$('#p-km').value || 0, oil = +$('#p-oil').value || 0, year = +$('#p-year').value || now.getFullYear();
  const rows = PLAN.map((p) => {
    let left, pct, text;
    if (p.years) {
      const age = now.getFullYear() - year;
      const sinceLast = age % p.years;
      left = p.years - sinceLast; pct = sinceLast / p.years;
      text = sinceLast === 0 && age > 0 ? 'цього року' : `через ${left} р.`;
      pct = sinceLast === 0 && age > 0 ? 1 : pct;
    } else {
      const done = p.from === 'oil' ? oil : Math.floor(km / p.every) * p.every;
      const used = Math.max(0, km - done);
      left = p.every - used; pct = Math.min(1, used / p.every);
      text = left <= 0 ? `прострочено на ${(-left).toLocaleString('uk')} км` : `через ${left.toLocaleString('uk')} км`;
    }
    const state = pct >= 1 || (left <= 0) ? 'due' : pct >= 0.8 ? 'soon' : 'ok';
    return { ...p, pct, text, state };
  });
  $('#plan').innerHTML = rows.map((r) => `<li class="plan__${r.state}"><div><b>${r.name}</b><span>${r.state === 'due' ? 'Час міняти · ' : r.state === 'soon' ? 'Скоро · ' : ''}${r.text}</span></div><i style="--p:${Math.round(r.pct * 100)}%"></i></li>`).join('');
  return rows;
}
['#p-km', '#p-year', '#p-oil'].forEach((id) => $(id).addEventListener('input', plan));
plan();
$('#plan-add').addEventListener('click', () => {
  const add = plan().filter((r) => r.work && r.state !== 'ok');
  add.forEach((r) => state.works.add(r.work));
  calculate();
  toast(add.length ? `Додали в калькулятор: ${add.map((r) => r.name.toLowerCase()).join(', ')}.` : 'Поки нічого не горить. Додайте роботи в калькуляторі вручну.');
  $('#calc').scrollIntoView({ behavior: 'smooth' });
});

// ---------------------------------------------------------------- price list
const PRICES = [
  ['ТО', 'Заміна масла й фільтра', 450], ['ТО', 'Заміна повітряного фільтра', 150], ['ТО', 'Заміна салонного фільтра', 200],
  ['ТО', 'Заміна свічок запалювання (4 шт.)', 400], ['ТО', 'Заміна гальмівної рідини', 500], ['ТО', 'Заміна антифризу', 600],
  ['Гальма', 'Колодки передні', 700], ['Гальма', 'Колодки задні', 800], ['Гальма', 'Диски й колодки передні', 1300], ['Гальма', 'Прокачування гальм', 450],
  ['Ходова', 'Стійки стабілізатора (пара)', 600], ['Ходова', 'Амортизатор передній (1 шт.)', 900], ['Ходова', 'Кульова опора', 650],
  ['Ходова', 'Розвал-сходження', 800], ['Ходова', 'Огляд ходової', 0],
  ['Двигун', 'Ремінь ГРМ з помпою', 2800], ['Двигун', 'Ремінь генератора', 500], ['Двигун', 'Комп’ютерна діагностика', 500],
  ['Електрика', 'Заміна акумулятора', 200], ['Електрика', 'Регулювання фар', 300], ['Електрика', 'Заміна ламп фар (пара)', 250],
  ['Шини', 'Шиномонтаж R13–R16 (4 колеса)', 900], ['Шини', 'Шиномонтаж R17–R19 (4 колеса)', 1200], ['Шини', 'Сезонне зберігання шин', 1200],
  ['Кондиціонер', 'Заправка кондиціонера', 1100], ['Кондиціонер', 'Антибактеріальна обробка', 600],
];
const CATS = ['Усі', ...new Set(PRICES.map((p) => p[0]))];
let cat = 'Усі';
$('#price-cats').innerHTML = CATS.map((c) => `<button type="button" data-c="${c}">${c}</button>`).join('');
function prices() {
  const q = $('#price-search').value.trim().toLowerCase();
  const rows = PRICES.filter(([c, n]) => (cat === 'Усі' || c === cat) && (!q || n.toLowerCase().includes(q) || c.toLowerCase().includes(q)));
  $('#price-rows').innerHTML = rows.map(([c, n, p]) => `<li><span>${n}</span><small>${c}</small><b>${p ? `від ${uah(p)}` : 'безкоштовно'}</b></li>`).join('');
  $('#price-empty').hidden = rows.length > 0;
  document.querySelectorAll('#price-cats button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.c === cat)));
}
$('#price-cats').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { cat = b.dataset.c; prices(); } });
$('#price-search').addEventListener('input', prices);
prices();

// ---------------------------------------------------------------- booking: day and free slot
const days = [];
for (let i = 1; days.length < 10; i++) {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
  days.push(d);
}
const booking = { day: days.findIndex((d) => HOURS[d.getDay()]), slot: null };
const seed = (d, h) => ((d.getDate() * 31 + d.getMonth() * 7 + h * 13) % 10);
function renderDays() {
  $('#days').innerHTML = days.map((d, i) => {
    const closed = !HOURS[d.getDay()];
    return `<button type="button" data-i="${i}" ${closed ? 'disabled' : ''} aria-pressed="${i === booking.day}"><small>${DAY_SHORT[d.getDay()]}</small><b>${d.getDate()}</b><small>${closed ? 'вихідний' : MONTHS[d.getMonth()]}</small></button>`;
  }).join('');
  const d = days[booking.day];
  const [from, to] = HOURS[d.getDay()];
  const slots = [];
  for (let h = from; h < to - 1; h++) slots.push({ h, busy: seed(d, h) < 4 });
  const free = slots.filter((s) => !s.busy).length;
  $('#slot-note').textContent = `· ${DAY_NAMES[d.getDay()].toLowerCase()}, ${d.getDate()} ${MONTHS[d.getMonth()]}: вільно ${free} з ${slots.length}`;
  $('#slots').innerHTML = slots.map((s) => `<button type="button" data-h="${s.h}" ${s.busy ? 'disabled' : ''} aria-pressed="${s.h === booking.slot}">${s.h}:00${s.busy ? '<small>зайнято</small>' : ''}</button>`).join('');
}
$('#days').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && !b.disabled) { booking.day = +b.dataset.i; booking.slot = null; renderDays(); } });
$('#slots').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && !b.disabled) { booking.slot = +b.dataset.h; renderDays(); } });
renderDays();

$('#book-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const phone = $('#f-phone').value.replace(/[\s()-]/g, '');
  const error = booking.slot === null ? 'Оберіть вільний час.'
    : $('#f-car').value.trim().length < 2 ? 'Вкажіть марку й модель авто.'
    : $('#f-name').value.trim().length < 2 ? 'Вкажіть ім’я.'
    : !/^(\+?380|0)\d{9}$/.test(phone) ? 'Вкажіть телефон у форматі +380 67 123 45 67.' : '';
  $('#f-error').textContent = error;
  if (error) return;
  const d = days[booking.day];
  toast(`Записали на ${DAY_NAMES[d.getDay()].toLowerCase()}, ${d.getDate()} ${MONTHS[d.getMonth()]}, о ${booking.slot}:00. Номер замовлення прийде в SMS. (Концепт: заявка нікуди не надсилається.)`);
  e.target.reset();
  booking.slot = null;
  renderDays();
});
