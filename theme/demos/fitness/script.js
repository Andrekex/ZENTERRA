/* Pulse Studio — concept fitness site by Zenterra IT. Bookings stay in this browser. */

const TYPES = { strength: 'Strength', cycle: 'Cycle', yoga: 'Yoga', boxing: 'Boxing', hiit: 'HIIT' };
const COACHES = ['Maya', 'Leo', 'Priya', 'Sam', 'Noor'];
const TEMPLATE = [
  ['06:30', 'cycle', 45], ['07:30', 'strength', 50], ['09:30', 'yoga', 60], ['12:15', 'hiit', 30],
  ['17:30', 'boxing', 55], ['18:30', 'strength', 50], ['19:30', 'yoga', 60],
];
const CAPACITY = 14;
const STORE = 'pulse-bookings-v1';

const $ = (s) => document.querySelector(s);
const booked = new Set(JSON.parse(localStorage.getItem(STORE) || '[]'));
const state = { type: 'all', day: 0 };
const today = new Date(); today.setHours(0, 0, 0, 0);

function toast(text) {
  const t = $('#toast'); t.textContent = text; t.classList.add('is-on');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => t.classList.remove('is-on'), 2800);
}

// Seven days of classes; weekends start later and skip lunch.
const week = Array.from({ length: 7 }, (_, i) => {
  const date = new Date(today.getTime() + i * 86400000);
  const weekend = date.getDay() === 0 || date.getDay() === 6;
  const slots = TEMPLATE.filter(([time]) => !weekend || (time >= '09:00' && time !== '12:15'));
  return {
    date,
    classes: slots.map(([time, type, minutes], j) => {
      const id = `${date.toDateString()}-${time}`;
      const taken = (i * 5 + j * 3 + time.charCodeAt(1)) % (CAPACITY + 1);
      return { id, time, type, minutes, coach: COACHES[(i + j) % COACHES.length], taken };
    }),
  };
});

$('#filters').innerHTML = [['all', 'All'], ...Object.entries(TYPES)].map(([id, label]) => `<button type="button" data-type="${id}">${label}</button>`).join('');
$('#days').innerHTML = week.map((d, i) => `<button type="button" role="tab" data-day="${i}"><small>${i === 0 ? 'Today' : d.date.toLocaleDateString('en-GB', { weekday: 'short' })}</small>${d.date.getDate()}</button>`).join('');

function render() {
  document.querySelectorAll('#filters button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.type === state.type)));
  document.querySelectorAll('#days button').forEach((b) => b.setAttribute('aria-selected', String(Number(b.dataset.day) === state.day)));
  const now = new Date();
  const list = week[state.day].classes.filter((c) => state.type === 'all' || c.type === state.type);
  $('#classes').innerHTML = list.length ? list.map((c) => {
    const mine = booked.has(c.id);
    const spots = CAPACITY - c.taken - (mine ? 1 : 0);
    const [h, m] = c.time.split(':').map(Number);
    const started = state.day === 0 && h * 60 + m <= now.getHours() * 60 + now.getMinutes();
    const label = started ? 'Started' : mine ? 'Booked ✓' : spots <= 0 ? 'Join waitlist' : 'Book';
    return `<li class="class class--${c.type}${mine ? ' is-mine' : ''}">
      <time>${c.time}</time>
      <div><b>${TYPES[c.type]}</b><span class="muted">${c.minutes} min · with ${c.coach}</span></div>
      <div class="spots" aria-label="${Math.max(spots, 0)} of ${CAPACITY} spots left"><span style="width:${(Math.max(spots, 0) / CAPACITY) * 100}%"></span><small>${spots > 0 ? `${spots} left` : 'Full'}</small></div>
      <button type="button" class="btn btn--sm${mine ? ' btn--line' : ''}" data-id="${c.id}" ${started ? 'disabled' : ''}>${label}</button>
    </li>`;
  }).join('') : '<li class="none">No classes of this type on this day.</li>';
  document.querySelectorAll('#classes [data-id]').forEach((b) => b.addEventListener('click', () => toggle(b.dataset.id)));
  $('#my-count').textContent = booked.size ? `You have ${booked.size} class${booked.size === 1 ? '' : 'es'} booked this week. Saved in this browser only.` : '';
}

function toggle(id) {
  const cls = week.flatMap((d) => d.classes).find((c) => c.id === id);
  if (booked.has(id)) { booked.delete(id); toast(`Cancelled ${TYPES[cls.type]} at ${cls.time}.`); }
  else if (CAPACITY - cls.taken <= 0) { toast('Class is full. You’re on the waitlist (demo).'); return; }
  else { booked.add(id); toast(`Booked: ${TYPES[cls.type]} at ${cls.time} with ${cls.coach}.`); }
  localStorage.setItem(STORE, JSON.stringify([...booked]));
  render();
}

document.querySelectorAll('#filters button').forEach((b) => b.addEventListener('click', () => { state.type = b.dataset.type; render(); }));
document.querySelectorAll('#days button').forEach((b) => b.addEventListener('click', () => { state.day = Number(b.dataset.day); render(); }));
document.querySelectorAll('[data-plan]').forEach((b) => b.addEventListener('click', () => toast(`${b.dataset.plan} chosen. A real site would open checkout here (concept: no payment).`)));
render();
