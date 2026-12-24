/* Смерекова хата — concept guesthouse site by Zenterra IT. Availability is made up; nothing is sent. */

const ROOMS = [
  { id: 'loft', name: 'Мансарда з балконом', guests: 2, price: 2200, features: ['Двоспальне ліжко', 'Балкон на гори', 'Ванна кімната'], color: '#c98b5a' },
  { id: 'family', name: 'Сімейний номер', guests: 4, price: 3100, features: ['2 кімнати', 'Дитяче ліжечко', 'Кухонний куточок'], color: '#6f8f6b' },
  { id: 'cabin', name: 'Окрема хатинка', guests: 6, price: 4800, features: ['Камін', 'Тераса з мангалом', 'Власний чан'], color: '#8a5a44' },
];
const WEEKEND_EXTRA = 0.15; // Friday and Saturday nights cost more
const MIN_NIGHTS = 2;
const MONTHS = ['Січень', 'Лютий', 'Березень', 'Квітень', 'Травень', 'Червень', 'Липень', 'Серпень', 'Вересень', 'Жовтень', 'Листопад', 'Грудень'];

const $ = (s) => document.querySelector(s);
const uah = (n) => `${Math.round(n)}`.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' грн';
const DAY = 86400000;
const today = new Date(); today.setHours(0, 0, 0, 0);
const state = { room: ROOMS[0], guests: 2, start: null, end: null, month: new Date(today.getFullYear(), today.getMonth(), 1) };

function toast(text) {
  const t = $('#toast'); t.textContent = text; t.classList.add('is-on');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => t.classList.remove('is-on'), 3200);
}

// Trees along the hills, drawn once.
$('#trees').innerHTML = Array.from({ length: 34 }, (_, i) => {
  const x = i * 44 + (i % 3) * 9, y = 470 + ((i * 37) % 50), h = 40 + ((i * 53) % 34);
  return `<path d="M${x} ${y} l${h * 0.28} ${-h} l${h * 0.28} ${h}z"/>`;
}).join('');

$('#rooms-list').innerHTML = ROOMS.map((r) => `
  <li class="room">
    <div class="room__art" style="--c:${r.color}" aria-hidden="true"><span></span></div>
    <div class="room__body">
      <h3>${r.name}</h3>
      <p class="muted">До ${r.guests} гостей</p>
      <ul>${r.features.map((f) => `<li>${f}</li>`).join('')}</ul>
      <p class="room__price"><b>${uah(r.price)}</b> / ніч</p>
      <button class="btn btn--line" type="button" data-room="${r.id}">Обрати дати</button>
    </div>
  </li>`).join('');
document.querySelectorAll('[data-room]').forEach((b) => b.addEventListener('click', () => {
  selectRoom(b.dataset.room);
  $('#book').scrollIntoView({ behavior: 'smooth' });
}));

$('#room').innerHTML = ROOMS.map((r) => `<option value="${r.id}">${r.name} · ${uah(r.price)}</option>`).join('');
$('#room').addEventListener('change', (e) => selectRoom(e.target.value));
$('#guests').addEventListener('change', (e) => { state.guests = Number(e.target.value); renderQuote(); });

function selectRoom(id) {
  state.room = ROOMS.find((r) => r.id === id);
  $('#room').value = id;
  $('#guests').innerHTML = Array.from({ length: state.room.guests }, (_, i) => `<option>${i + 1}</option>`).join('');
  state.guests = Math.min(state.guests, state.room.guests);
  $('#guests').value = state.guests;
  if (state.start && rangeHasBusy(state.start, state.end || state.start)) { state.start = null; state.end = null; }
  renderCalendar(); renderQuote();
}

// Busy nights: made up, but stable for each room and date.
function isBusy(date) {
  const key = `${state.room.id}${date.getFullYear()}${date.getMonth()}${date.getDate()}`;
  const h = key.split('').reduce((a, c) => (a * 33 + c.charCodeAt(0)) % 10007, 5);
  const block = Math.floor(date.getTime() / DAY / 3);
  return h % 5 === 0 || (block + state.room.id.length) % 7 === 0;
}
function rangeHasBusy(from, to) {
  for (let t = from.getTime(); t < to.getTime(); t += DAY) if (isBusy(new Date(t))) return true;
  return false;
}

function renderCalendar() {
  const first = state.month;
  $('#month-label').textContent = `${MONTHS[first.getMonth()]} ${first.getFullYear()}`;
  $('#prev').disabled = first <= new Date(today.getFullYear(), today.getMonth(), 1);
  const offset = (first.getDay() + 6) % 7; // Monday first
  const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const cells = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'].map((d) => `<span class="cal__dow">${d}</span>`);
  for (let i = 0; i < offset; i++) cells.push('<span></span>');
  for (let d = 1; d <= days; d++) {
    const date = new Date(first.getFullYear(), first.getMonth(), d);
    const past = date < today;
    const busy = !past && isBusy(date);
    const inRange = state.start && state.end && date >= state.start && date <= state.end;
    const edge = (state.start && +date === +state.start) || (state.end && +date === +state.end);
    const cls = ['cal__day', past && 'is-past', busy && 'is-busy', inRange && 'is-range', edge && 'is-edge'].filter(Boolean).join(' ');
    cells.push(`<button type="button" class="${cls}" data-t="${date.getTime()}" ${past ? 'disabled' : ''} aria-label="${d} ${MONTHS[first.getMonth()].toLowerCase()}${busy ? ', зайнято' : ''}">${d}</button>`);
  }
  $('#cal').innerHTML = cells.join('');
  document.querySelectorAll('.cal__day:not(:disabled)').forEach((b) => b.addEventListener('click', () => pickDate(new Date(Number(b.dataset.t)))));
}

function pickDate(date) {
  // A busy night can still be a check-out day, but not a check-in day.
  if (!state.start || state.end || date <= state.start) {
    if (isBusy(date)) { toast('Ця ніч уже зайнята. Оберіть інший день заїзду.'); return; }
    state.start = date; state.end = null;
  } else {
    const nights = Math.round((date - state.start) / DAY);
    const problem = nights < MIN_NIGHTS ? `Мінімальне бронювання — ${MIN_NIGHTS} ночі.`
      : rangeHasBusy(state.start, date) ? 'У цьому проміжку є зайняті ночі.' : '';
    if (problem) {
      // Start a new stay from the clicked day instead of leaving the visitor stuck.
      if (isBusy(date)) { toast(`${problem} Оберіть інші дати.`); return; }
      state.start = date;
      toast(`${problem} Почнемо з цього дня: тепер оберіть виїзд.`);
    } else {
      state.end = date;
    }
  }
  renderCalendar(); renderQuote();
}

function renderQuote() {
  const box = $('#quote');
  const fmt = (d) => d.toLocaleDateString('uk-UA', { day: 'numeric', month: 'long' });
  if (!state.start) { box.innerHTML = '<p class="muted">Оберіть дату заїзду в календарі.</p>'; return; }
  if (!state.end) { box.innerHTML = `<p>Заїзд: <b>${fmt(state.start)}</b></p><p class="muted">Тепер оберіть дату виїзду.</p>`; return; }
  let total = 0, weekend = 0;
  const nights = Math.round((state.end - state.start) / DAY);
  for (let i = 0; i < nights; i++) {
    const night = new Date(state.start.getTime() + i * DAY);
    const isWeekend = night.getDay() === 5 || night.getDay() === 6;
    if (isWeekend) weekend++;
    total += state.room.price * (isWeekend ? 1 + WEEKEND_EXTRA : 1);
  }
  box.innerHTML = `
    <p><b>${state.room.name}</b>, ${state.guests} ${state.guests === 1 ? 'гість' : state.guests < 5 ? 'гості' : 'гостей'}</p>
    <p>${fmt(state.start)} → ${fmt(state.end)} · ${nights} ${nights < 5 ? 'ночі' : 'ночей'}</p>
    <ul class="lines"><li><span>${nights} × ${uah(state.room.price)}</span><b>${uah(state.room.price * nights)}</b></li>
    ${weekend ? `<li><span>Вихідні ночі (+15%) × ${weekend}</span><b>${uah(state.room.price * WEEKEND_EXTRA * weekend)}</b></li>` : ''}
    <li><span>Сніданки</span><b>включено</b></li></ul>
    <p class="sum"><span>Разом</span><b>${uah(total)}</b></p>`;
}

$('#prev').addEventListener('click', () => { state.month = new Date(state.month.getFullYear(), state.month.getMonth() - 1, 1); renderCalendar(); });
$('#next').addEventListener('click', () => { state.month = new Date(state.month.getFullYear(), state.month.getMonth() + 1, 1); renderCalendar(); });

$('#book-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const phone = $('#b-phone').value.replace(/[\s()-]/g, '');
  const error = !state.start || !state.end ? 'Оберіть дати заїзду й виїзду в календарі.'
    : $('#b-name').value.trim().length < 2 ? 'Вкажіть ім’я.'
    : !/^(\+?380|0)\d{9}$/.test(phone) ? 'Вкажіть телефон у форматі +380 67 123 45 67.' : '';
  $('#b-error').textContent = error;
  if (error) return;
  toast('Заявку отримано! Ми зателефонуємо протягом години. (Концепт: дані нікуди не надсилаються.)');
  e.target.reset(); state.start = null; state.end = null; renderCalendar(); renderQuote();
});

selectRoom(ROOMS[0].id);
