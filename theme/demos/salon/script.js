/* Ліра — concept salon site by Zenterra IT. Booking runs in the browser; nothing is sent. */

const SERVICES = {
  'Волосся': [
    { name: 'Жіноча стрижка', minutes: 60, price: 650 },
    { name: 'Чоловіча стрижка', minutes: 40, price: 400 },
    { name: 'Фарбування в один тон', minutes: 120, price: 1600 },
    { name: 'Укладка', minutes: 45, price: 500 },
  ],
  'Нігті': [
    { name: 'Манікюр з покриттям', minutes: 90, price: 700 },
    { name: 'Педикюр з покриттям', minutes: 90, price: 850 },
    { name: 'Зняття покриття', minutes: 20, price: 150 },
  ],
  'Обличчя': [
    { name: 'Чистка обличчя', minutes: 75, price: 1100 },
    { name: 'Корекція брів', minutes: 30, price: 350 },
    { name: 'Ламінування вій', minutes: 60, price: 750 },
  ],
};
const MASTERS = [
  { name: 'Олена', role: 'Колорист, стиліст', skills: ['Волосся'], color: '#d9a7b4' },
  { name: 'Ірина', role: 'Майстер манікюру', skills: ['Нігті'], color: '#c9b6d9' },
  { name: 'Марта', role: 'Косметолог, бровист', skills: ['Обличчя'], color: '#e8c6a0' },
  { name: 'Андрій', role: 'Барбер', skills: ['Волосся'], color: '#a9c4bd' },
];
const DAY_NAMES = ['Нд', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

const $ = (s) => document.querySelector(s);
const uah = (n) => `${n.toLocaleString('uk-UA')} грн`;
const booking = { service: null, master: 'any', day: null, time: null };

function toast(text) {
  const t = $('#toast');
  t.textContent = text;
  t.classList.add('is-on');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove('is-on'), 3000);
}

/* Price list with tabs */
function showCategory(category) {
  document.querySelectorAll('#tabs button').forEach((b) => b.setAttribute('aria-selected', String(b.textContent === category)));
  $('#prices').innerHTML = SERVICES[category].map((s) =>
    `<li><span>${s.name}<small>${s.minutes} хв</small></span><i></i><b>${uah(s.price)}</b></li>`).join('');
}
$('#tabs').innerHTML = Object.keys(SERVICES).map((c) => `<button type="button" role="tab">${c}</button>`).join('');
document.querySelectorAll('#tabs button').forEach((b) => b.addEventListener('click', () => showCategory(b.textContent)));
showCategory('Волосся');

/* Team */
$('#team-list').innerHTML = MASTERS.map((m) => `
  <li class="master">
    <span class="master__photo" style="--c:${m.color}" aria-hidden="true">${m.name[0]}</span>
    <b>${m.name}</b><span class="muted">${m.role}</span>
  </li>`).join('');

/* Booking */
const allServices = Object.entries(SERVICES).flatMap(([category, list]) => list.map((s) => ({ ...s, category })));
$('#b-service').innerHTML = '<option value="">Оберіть послугу</option>' + Object.entries(SERVICES).map(([category, list]) =>
  `<optgroup label="${category}">${list.map((s) => `<option value="${s.name}">${s.name} — ${uah(s.price)}</option>`).join('')}</optgroup>`).join('');

function chip(label, selected, onClick, disabled = false) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'chip';
  b.innerHTML = label;
  b.disabled = disabled;
  b.setAttribute('aria-pressed', String(selected));
  b.addEventListener('click', onClick);
  return b;
}

function renderMasters() {
  const box = $('#b-masters');
  const fits = MASTERS.filter((m) => !booking.service || m.skills.includes(booking.service.category));
  if (booking.master !== 'any' && !fits.some((m) => m.name === booking.master)) booking.master = 'any';
  box.replaceChildren(
    chip('Будь-який', booking.master === 'any', () => { booking.master = 'any'; booking.time = null; renderAll(); }),
    ...fits.map((m) => chip(m.name, booking.master === m.name, () => { booking.master = m.name; booking.time = null; renderAll(); })));
}

function renderDays() {
  const box = $('#b-days');
  const today = new Date();
  box.replaceChildren(...Array.from({ length: 10 }, (_, i) => {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
    const key = d.toDateString();
    const label = `<small>${i === 0 ? 'Сьогодні' : i === 1 ? 'Завтра' : DAY_NAMES[d.getDay()]}</small>${d.getDate()}.${String(d.getMonth() + 1).padStart(2, '0')}`;
    return chip(label, booking.day === key, () => { booking.day = key; booking.time = null; renderAll(); });
  }));
}

// Taken slots are made up but stable for a given day, master and service.
function isTaken(day, time) {
  const seed = `${day}${time}${booking.master}`.split('').reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 9973, 7);
  return seed % 3 === 0;
}

function renderTimes() {
  const box = $('#b-times');
  if (!booking.day) return;
  const day = new Date(booking.day);
  const isSunday = day.getDay() === 0;
  const [open, close] = isSunday ? [10, 18] : [9, 21];
  const length = booking.service ? Math.ceil(booking.service.minutes / 30) * 30 : 60;
  const now = new Date();
  const slots = [];
  for (let m = open * 60; m + length <= close * 60; m += 30) {
    const time = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    const past = day.toDateString() === now.toDateString() && m <= now.getHours() * 60 + now.getMinutes();
    slots.push(chip(time, booking.time === time, () => { booking.time = time; renderAll(); }, past || isTaken(booking.day, time)));
  }
  box.replaceChildren(...slots);
  if (!slots.some((s) => !s.disabled)) box.innerHTML = '<p class="muted small">На цей день вільного часу немає. Оберіть інший день.</p>';
}

function renderSummary() {
  const s = booking.service;
  $('#b-summary').innerHTML = s && booking.day && booking.time
    ? `<b>${s.name}</b> · ${booking.master === 'any' ? 'будь-який майстер' : booking.master}<br>${new Date(booking.day).toLocaleDateString('uk-UA', { weekday: 'long', day: 'numeric', month: 'long' })}, ${booking.time} · ${s.minutes} хв · <b>${uah(s.price)}</b>`
    : '';
}

function renderAll() { renderMasters(); renderDays(); renderTimes(); renderSummary(); }

$('#b-service').addEventListener('change', (e) => {
  booking.service = allServices.find((s) => s.name === e.target.value) || null;
  booking.time = null;
  renderAll();
});

$('#booking-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('#b-name').value.trim();
  const phone = $('#b-phone').value.replace(/[\s()-]/g, '');
  const missing = !booking.service ? 'Оберіть послугу.' : !booking.day ? 'Оберіть день.' : !booking.time ? 'Оберіть час.'
    : name.length < 2 ? 'Вкажіть ім’я.' : !/^(\+?380|0)\d{9}$/.test(phone) ? 'Вкажіть телефон у форматі +380 67 123 45 67.' : '';
  $('#b-error').textContent = missing;
  if (missing) return;
  toast(`Дякуємо, ${name}! Ми зателефонуємо, щоб підтвердити запис. (Концепт: дані нікуди не надсилаються.)`);
  e.target.reset();
  Object.assign(booking, { service: null, master: 'any', day: null, time: null });
  $('#b-times').innerHTML = '<p class="muted small">Спершу оберіть день.</p>';
  renderMasters(); renderDays(); renderSummary();
});

renderMasters();
renderDays();
