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

const dateInput = $('#f-date');
const tomorrow = new Date(Date.now() + 86400000);
dateInput.min = tomorrow.toISOString().slice(0, 10);

$('#book-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const phone = $('#f-phone').value.replace(/[\s()-]/g, '');
  const date = dateInput.value ? new Date(dateInput.value) : null;
  const error = $('#f-car').value.trim().length < 2 ? 'Вкажіть марку й модель авто.'
    : !date ? 'Оберіть бажаний день.'
    : date.getDay() === 0 ? 'У неділю ми не працюємо. Оберіть інший день.'
    : $('#f-name').value.trim().length < 2 ? 'Вкажіть ім’я.'
    : !/^(\+?380|0)\d{9}$/.test(phone) ? 'Вкажіть телефон у форматі +380 67 123 45 67.' : '';
  $('#f-error').textContent = error;
  if (error) return;
  toast(`Дякуємо! Майстер-приймальник передзвонить, щоб узгодити час. (Концепт: заявка нікуди не надсилається.)`);
  e.target.reset();
});
