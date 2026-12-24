/* Pulse Studio — concept fitness site by Zenterra IT. Bookings stay in this browser; nothing is sent. */

// ---------------------------------------------------------------- data
const TYPES = {
  strength: { name: 'Strength', spot: 'rack', effort: 4, text: 'Barbells and dumbbells in pairs. Squat, press, pull, then a short finisher.', bring: 'Flat shoes and water' },
  cycle: { name: 'Cycle', spot: 'bike', effort: 4, text: 'Lights down, music up. Hills and sprints on your own resistance, so nobody sees your numbers.', bring: 'Water. Cycling shoes are free to borrow' },
  yoga: { name: 'Yoga', spot: 'mat', effort: 2, text: 'A slow, steady flow, then ten minutes of doing nothing at all.', bring: 'A warm layer for the end' },
  boxing: { name: 'Boxing', spot: 'bag', effort: 5, text: 'Footwork, combinations and three hard rounds on the bag. No sparring.', bring: 'Hand wraps, or buy them for £4' },
  hiit: { name: 'HIIT', spot: 'mat', effort: 5, text: 'Thirty minutes, no equipment, forty seconds on and twenty off.', bring: 'A towel. You’ll see why' },
};
const COACHES = [
  { name: 'Maya', does: ['cycle', 'hiit'], line: 'Ex-track cyclist. Will sprint with you.', color: '#4ad6ff' },
  { name: 'Leo', does: ['strength'], line: 'Fixes your squat in one session.', color: '#ff6b4a' },
  { name: 'Priya', does: ['yoga'], line: 'Teaches breathing you’ll use at work.', color: '#b89cff' },
  { name: 'Sam', does: ['boxing', 'strength'], line: 'Fifteen amateur fights, very calm voice.', color: '#ffd23f' },
  { name: 'Noor', does: ['yoga', 'hiit', 'cycle'], line: 'Physio by training. Good with old injuries.', color: '#d7ff3a' },
];
// time, class, minutes, coach on even days, coach on odd days
const TEMPLATE = [
  ['06:30', 'cycle', 45, 'Maya', 'Noor'], ['07:30', 'strength', 50, 'Leo', 'Sam'], ['09:30', 'yoga', 60, 'Priya', 'Noor'], ['12:15', 'hiit', 30, 'Noor', 'Maya'],
  ['17:30', 'boxing', 55, 'Sam', 'Sam'], ['18:00', 'cycle', 45, 'Maya', 'Noor'], ['18:30', 'strength', 50, 'Leo', 'Leo'], ['19:30', 'yoga', 60, 'Priya', 'Priya'],
];
const PLANS = [
  { id: 'Drop-in', price: 14, unit: '/class', text: 'Pay as you go. No commitment.', monthly: (n) => n * 14 },
  { id: '10-class pack', price: 115, unit: '', text: 'Use within 3 months. Share with a friend.', monthly: (n) => n * 11.5 },
  { id: 'Unlimited', price: 79, unit: '/month', text: 'Every class, every day. Pause any month.', monthly: () => 79 },
];
const CAPACITY = 14;
const CANCEL_HOURS = 2;
const STORE = 'pulse-v2';

// ---------------------------------------------------------------- helpers
const $ = (s) => document.querySelector(s);
const gbp = (n) => '£' + (Number.isInteger(n) ? n : n.toFixed(2));
const my = (() => { try { return { booked: {}, wait: [], goal: 3, ...JSON.parse(localStorage.getItem(STORE)) }; } catch { return { booked: {}, wait: [], goal: 3 }; } })();
const store = () => { try { localStorage.setItem(STORE, JSON.stringify(my)); } catch { /* private mode: keep going without saving */ } };
const now = () => new Date();
const today = new Date(); today.setHours(0, 0, 0, 0);
const state = { type: 'all', coach: '', time: '', day: 0, answers: { goal: 'move', level: 'new', time: 'pm' } };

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

// ---------------------------------------------------------------- two weeks of classes; weekends start later and skip lunch
const hash = (t) => t.split('').reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 9973, 7);
const days = Array.from({ length: 14 }, (_, i) => {
  const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
  const weekend = date.getDay() === 0 || date.getDay() === 6;
  const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  return { date, classes: TEMPLATE.filter(([time]) => !weekend || (time >= '09:00' && time !== '12:15')).map(([time, type, minutes, a, b]) => {
    const id = `${key}T${time}`, [h, m] = time.split(':').map(Number);
    const start = new Date(date.getFullYear(), date.getMonth(), date.getDate(), h, m);
    // Which spots other people took is made up, but stays the same for a class.
    const full = hash(id) % 6 === 0;
    const taken = Array.from({ length: CAPACITY }, (_, s) => s + 1).filter((s) => full || hash(`${id}-${s}`) % 10 < 5);
    return { id, day: i, time, type, minutes, coach: date.getDate() % 2 ? b : a, start, end: new Date(+start + minutes * 60000), taken };
  }) };
});
const all = days.flatMap((d) => d.classes);
const find = (id) => all.find((c) => c.id === id);
const free = (c) => CAPACITY - c.taken.length - (my.booked[c.id] ? 1 : 0);
const dayName = (d) => (+d === +today ? 'Today' : +d === +days[1].date ? 'Tomorrow' : d.toLocaleDateString('en-GB', { weekday: 'long' }));
const whenText = (c) => `${dayName(days[c.day].date)} ${c.time}`;
const whenIn = (c) => whenText(c).replace(/^To/, 'to'); // inside a sentence
const clash = (c) => all.find((x) => x !== c && my.booked[x.id] && x.start < c.end && c.start < x.end);
const mine = () => all.filter((c) => my.booked[c.id] && c.end > now()).sort((a, b) => a.start - b.start);

// ---------------------------------------------------------------- hero numbers come from the timetable
const weekCount = days.slice(0, 7).reduce((t, d) => t + d.classes.length, 0);
$('#s-classes').textContent = weekCount;
$('#s-cap').textContent = CAPACITY;
$('#s-first').textContent = TEMPLATE[0][0].replace(/^0/, '');

// ---------------------------------------------------------------- timetable
const effort = (n) => `<span class="effort" role="img" aria-label="Effort ${n} of 5">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
$('#f-coach').innerHTML = `<option value="">Any coach</option>${COACHES.map((c) => `<option>${c.name}</option>`).join('')}`;
function renderClasses() {
  draw($('#filters'), [['all', 'All'], ...Object.entries(TYPES).map(([id, t]) => [id, t.name])].map(([id, label]) => `<button type="button" data-k="${id}" aria-pressed="${id === state.type}">${label}</button>`).join(''));
  draw($('#days'), days.map((d, i) => `<button type="button" data-k="${i}" aria-pressed="${i === state.day}"><small>${i === 0 ? 'Today' : d.date.toLocaleDateString('en-GB', { weekday: 'short' })}</small>${d.date.getDate()}<i class="${d.classes.some((c) => my.booked[c.id]) ? 'on' : ''}"></i></button>`).join(''));
  $('#f-coach').value = state.coach; $('#f-time').value = state.time;
  const list = days[state.day].classes.filter((c) => (state.type === 'all' || c.type === state.type) && (!state.coach || c.coach === state.coach)
    && (!state.time || (state.time === 'am' ? c.time < '12:00' : state.time === 'mid' ? c.time >= '12:00' && c.time < '17:00' : c.time >= '17:00')));
  draw($('#classes'), list.length ? list.map((c) => {
    const spot = my.booked[c.id], waiting = my.wait.includes(c.id), n = free(c), t = TYPES[c.type], started = c.start <= now();
    const label = started ? 'Started' : spot ? `${t.spot[0].toUpperCase() + t.spot.slice(1)} ${spot} ✓` : waiting ? 'On waitlist ✓' : n <= 0 ? 'Join waitlist' : `Choose ${t.spot}`;
    return `<li class="class class--${c.type}${spot ? ' is-mine' : ''}">
      <time>${c.time}</time>
      <div><b>${t.name}</b><span class="muted">${c.minutes} min · ${c.coach}</span></div>
      ${effort(t.effort)}
      <div class="spots"><span><i style="width:${(Math.max(n, 0) / CAPACITY) * 100}%"></i></span><small>${n > 0 ? `${n} of ${CAPACITY} free` : 'Full'}</small></div>
      <button type="button" class="btn btn--sm${spot || waiting ? ' btn--line' : ''}" data-k="${c.id}" ${started ? 'disabled' : ''}>${label}</button>
    </li>`;
  }).join('') : `<li class="none">Nothing matches on this day. <button type="button" class="link" data-k="next">Find the next one</button></li>`);
}
pick('#filters', (k) => { state.type = k; renderClasses(); });
pick('#days', (k) => { state.day = Number(k); renderClasses(); });
$('#f-coach').addEventListener('change', (e) => { state.coach = e.target.value; renderClasses(); });
$('#f-time').addEventListener('change', (e) => { state.time = e.target.value; renderClasses(); });
pick('#classes', (k) => {
  if (k !== 'next') { openClass(k); return; }
  const ok = (c) => c.start > now() && (state.type === 'all' || c.type === state.type) && (!state.coach || c.coach === state.coach) && (!state.time || (state.time === 'am' ? c.time < '12:00' : state.time === 'mid' ? c.time >= '12:00' && c.time < '17:00' : c.time >= '17:00'));
  const c = all.find((x) => x.day > state.day && ok(x)) || all.find(ok);
  if (c) { state.day = c.day; renderClasses(); } else toast(`${state.coach || 'This coach'} has no ${state.type === 'all' ? 'classes' : TYPES[state.type].name} at that time. Try another filter.`);
});

// ---------------------------------------------------------------- choosing a spot in the room
const dialog = $('#dialog');
let open = null;
function openClass(id) { open = id; renderDialog(); if (!dialog.open) dialog.showModal(); }
function renderDialog() {
  const c = find(open), t = TYPES[c.type], spot = my.booked[c.id], waiting = my.wait.includes(c.id), other = clash(c), n = free(c);
  const rows = [[1, 2, 3, 4], [5, 6, 7, 8, 9], [10, 11, 12, 13, 14]];
  draw(dialog, `<div class="modal__in class--${c.type}">
    <button class="modal__x" type="button" data-k="close" aria-label="Close">×</button>
    <p class="muted">${whenText(c)} · ${c.minutes} min · ${c.coach}</p>
    <h2 id="d-title">${t.name}</h2>
    <p>${t.text}</p>
    <p class="muted small">Bring: ${t.bring[0].toLowerCase() + t.bring.slice(1)}.</p>
    <div class="room"><p class="room__coach">${c.coach}</p>${rows.map((r) => `<div>${r.map((s) => {
      const gone = c.taken.includes(s);
      return `<button type="button" data-k="spot-${s}" ${gone ? 'disabled' : ''} aria-pressed="${spot === s}" aria-label="${t.spot} ${s}${gone ? ', taken' : ''}">${s}</button>`;
    }).join('')}</div>`).join('')}</div>
    <p class="legend"><span><i></i>free</span><span><i class="gone"></i>taken</span><span><i class="you"></i>yours</span></p>
    ${other && !spot ? `<p class="warn">You already have ${TYPES[other.type].name} at ${other.time}, and the two overlap.</p>` : ''}
    <div class="modal__do">${spot ? `<p><b>You’re on ${t.spot} ${spot}.</b> Tap another to move.</p><button class="btn btn--line" type="button" data-k="cancel">Cancel booking</button>`
      : n > 0 ? `<p>Tap a free ${t.spot} to book it.</p>`
      : waiting ? '<p><b>You’re on the waitlist.</b> We’d message you when a spot frees up.</p><button class="btn btn--line" type="button" data-k="wait">Leave the waitlist</button>'
      : '<p>This class is full.</p><button class="btn" type="button" data-k="wait">Join the waitlist</button>'}</div></div>`);
}
pick('#dialog', (k) => {
  const c = find(open), t = TYPES[c.type];
  if (k === 'close') { dialog.close(); return; }
  if (k.startsWith('spot-')) {
    const s = Number(k.slice(5)), moved = my.booked[c.id];
    if (moved === s) return;
    my.booked[c.id] = s;
    toast(moved ? `Moved to ${t.spot} ${s}.` : `Booked: ${t.name}, ${whenIn(c)}, ${t.spot} ${s}.`);
  }
  if (k === 'cancel') {
    const hours = (c.start - now()) / 3600000;
    if (hours < CANCEL_HOURS) { toast('It starts in under 2 hours, so this class would count as used. Call us if something happened.'); return; }
    delete my.booked[c.id]; toast(`Cancelled ${t.name}, ${whenIn(c)}.`);
  }
  if (k === 'wait') my.wait = my.wait.includes(c.id) ? my.wait.filter((x) => x !== c.id) : [...my.wait, c.id];
  store(); renderDialog(); renderClasses(); renderWeek();
});
dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });

// ---------------------------------------------------------------- my week
function renderWeek() {
  const list = mine(), soon = list.filter((c) => c.day < 7), done = soon.length, minutes = soon.reduce((t, c) => t + c.minutes, 0);
  $('#g-done').textContent = done;
  $('#g-of').textContent = `of ${my.goal}`;
  $('#ring').style.strokeDashoffset = 100 - Math.min(1, done / my.goal) * 100;
  document.querySelector('.goal').classList.toggle('is-done', done >= my.goal);
  $('#g-text').textContent = !done ? 'Nothing booked for the next 7 days. Pick a class above, and it will appear here.'
    : done >= my.goal ? `Goal reached: ${done} ${done === 1 ? 'class' : 'classes'}, ${minutes} minutes of training. Rest days count too.`
    : `${my.goal - done} more to reach your goal. So far: ${minutes} minutes in the next 7 days.`;
  draw($('#mine'), list.map((c) => `<li class="class--${c.type}"><div><b>${TYPES[c.type].name}</b><span class="muted">${whenText(c)}${c.day > 6 ? `, ${days[c.day].date.getDate()} ${days[c.day].date.toLocaleDateString('en-GB', { month: 'short' })}` : ''} · ${c.coach} · ${TYPES[c.type].spot} ${my.booked[c.id]}</span></div><button type="button" class="link" data-k="ics|${c.id}">Calendar</button><button type="button" class="link" data-k="open|${c.id}">Change</button></li>`).join(''));
  const next = list[0];
  $('#nextup').innerHTML = next ? `<b>Your next class:</b> ${TYPES[next.type].name}, ${whenIn(next)}, ${TYPES[next.type].spot} ${my.booked[next.id]}` : (() => { const c = all.find((x) => x.start > now() && free(x) > 0); return `<b>Next with space:</b> ${TYPES[c.type].name}, ${whenIn(c)}, ${free(c)} free`; })();
}
pick('.goal__set', (k) => { my.goal = Math.min(7, Math.max(1, my.goal + Number(k))); store(); renderWeek(); });
pick('#mine', (k) => {
  const [what, id] = k.split('|');
  if (what === 'open') { openClass(id); return; }
  const c = find(id), stamp = (d) => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
  const text = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Pulse concept//EN', 'BEGIN:VEVENT', `UID:${id}@pulse.example`, `DTSTAMP:${stamp(now())}`, `DTSTART:${stamp(c.start)}`, `DTEND:${stamp(c.end)}`, `SUMMARY:${TYPES[c.type].name} at Pulse`, `DESCRIPTION:Coach ${c.coach}\\, ${TYPES[c.type].spot} ${my.booked[id]}`, 'LOCATION:14 Example Yard', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/calendar' })); a.download = 'pulse.ics'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});

// ---------------------------------------------------------------- class finder
const QUESTIONS = [
  ['goal', 'What do you want most?', [['strong', 'Get stronger'], ['move', 'Get fitter'], ['calm', 'Stress less']]],
  ['level', 'How do you feel about training?', [['new', 'New to it'], ['some', 'Now and then'], ['fit', 'Push me']]],
  ['time', 'When suits you?', [['am', 'Morning'], ['pm', 'Evening']]],
];
function match() {
  const { goal, level, time } = state.answers;
  const type = goal === 'calm' ? (level === 'fit' ? 'boxing' : 'yoga') : goal === 'strong' ? 'strength' : level === 'new' ? 'cycle' : level === 'some' ? (time === 'am' ? 'cycle' : 'boxing') : 'hiit';
  const why = { yoga: 'Slow movement and long breaths: the quickest way we know to switch off.', boxing: goal === 'calm' ? 'Hard to think about emails while hitting a bag. People leave lighter.' : 'Fast, technical and never boring. You’ll forget it’s cardio.', strength: level === 'new' ? 'You’ll learn four lifts with light weights and a coach beside you.' : 'Progressive lifting: the weight on your bar goes up every fortnight.', cycle: 'You set the resistance, so you can’t fall behind. Easy on the knees too.', hiit: 'Half an hour, everything you’ve got, then back to your day.' }[type];
  const fits = (c) => c.type === type && c.start > now() && free(c) > 0 && !my.booked[c.id];
  // HIIT runs at lunch and boxing in the evening only, so fall back to any time.
  const c = all.find((x) => fits(x) && (time === 'am' ? x.time < '12:00' : x.time >= '17:00')) || all.find(fits);
  return { type, why, c, exact: c && (time === 'am' ? c.time < '12:00' : c.time >= '17:00') };
}
function renderFinder() {
  draw($('#questions'), QUESTIONS.map(([key, q, options]) => `<div class="q"><p id="q-${key}">${q}</p><div class="filters" role="group" aria-labelledby="q-${key}">${options.map(([id, label]) => `<button type="button" data-k="${key}|${id}" aria-pressed="${state.answers[key] === id}">${label}</button>`).join('')}</div></div>`).join(''));
  const { type, why, c, exact } = match(), t = TYPES[type];
  draw($('#match'), `<div class="class--${type}"><p class="muted">Your class</p><h3>${t.name}</h3>${effort(t.effort)}<p>${why}</p>
    ${c ? `<p class="small">Next: <b>${whenText(c)}</b> with ${c.coach}, ${free(c)} spots free.${exact ? '' : ' It doesn’t run at the time you chose, so this is the closest.'}</p><button class="btn" type="button" data-k="${c.id}">Choose ${t.spot}</button>` : ''}</div>`);
}
pick('#questions', (k) => { const [key, id] = k.split('|'); state.answers[key] = id; renderFinder(); });
pick('#match', openClass);

// ---------------------------------------------------------------- coaches
$('#coach-list').innerHTML = COACHES.map((c) => {
  const count = days.slice(0, 7).flatMap((d) => d.classes).filter((x) => x.coach === c.name).length;
  return `<li style="--c:${c.color}"><span class="face" aria-hidden="true"><svg viewBox="0 0 100 100"><circle cx="50" cy="38" r="17"/><path d="M14 100c2-26 18-38 36-38s34 12 36 38Z"/></svg></span><h3>${c.name}</h3><p>${c.line}</p><p class="muted small">${c.does.map((d) => TYPES[d].name).join(', ')} · ${count} ${count === 1 ? 'class' : 'classes'} a week</p><button type="button" class="link" data-k="${c.name}">See ${c.name}’s classes</button></li>`;
}).join('');
pick('#coach-list', (name) => {
  Object.assign(state, { coach: name, type: 'all', time: '' });
  const c = all.find((x) => x.coach === name && x.start > now());
  state.day = c.day; renderClasses(); $('#timetable').scrollIntoView({ behavior: 'smooth' });
});

// ---------------------------------------------------------------- membership
let chosen = null;
function renderPlans() {
  const perWeek = Number($('#p-week').value), perMonth = perWeek * 52 / 12;
  const costs = PLANS.map((p) => ({ ...p, cost: p.monthly(perMonth) })), best = costs.reduce((a, b) => (b.cost < a.cost ? b : a)), worst = Math.max(...costs.map((c) => c.cost));
  $('#p-num').textContent = perWeek;
  $('#p-unit').textContent = perWeek === 1 ? 'class a week' : 'classes a week';
  $('#costs').innerHTML = costs.map((c) => `<li class="${c === best ? 'is-best' : ''}"><span>${c.id}</span><i><b style="width:${(c.cost / worst) * 100}%"></b></i><strong>£${Math.round(c.cost)}</strong></li>`).join('');
  $('#p-text').textContent = `${best.id} is cheapest for you: about ${gbp(Math.round(best.cost / perMonth * 100) / 100)} a class, ${gbp(Math.round(worst - best.cost))} a month less than the dearest option.`;
  draw($('#plan-list'), PLANS.map((p) => `<li class="plan${p.id === best.id ? ' plan--hot' : ''}">${p.id === best.id ? '<span class="plan__tag">Best for you</span>' : ''}<h3>${p.id}</h3><p class="plan__price">${gbp(p.price)}<small>${p.unit}</small></p><p class="muted">${p.text}</p><button class="btn${p.id === best.id ? '' : ' btn--line'}" type="button" data-k="${p.id}">Choose</button></li>`).join(''));
}
function renderOrder() {
  const p = PLANS.find((x) => x.id === chosen), box = $('#order');
  box.hidden = !p;
  if (!p) return;
  const end = new Date(today.getFullYear(), today.getMonth() + (p.id === 'Unlimited' ? 1 : 3), today.getDate()).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  box.innerHTML = `<div><h3>${p.id}</h3><p class="muted">${p.id === 'Unlimited' ? `Starts today, next payment on ${end}. Cancel or pause before then.` : p.id === 'Drop-in' ? 'Paid when you book a class. Nothing to set up.' : `Ten classes, valid until ${end}.`}</p></div><p class="order__sum">${gbp(p.price)}<small> today</small></p><button class="btn" type="button" data-k="pay">Continue</button><button class="link" type="button" data-k="no">Not now</button>`;
}
$('#p-week').addEventListener('input', renderPlans);
pick('#plan-list', (k) => { chosen = k; renderOrder(); $('#order').scrollIntoView({ behavior: 'smooth', block: 'center' }); });
pick('#order', (k) => { if (k === 'pay') toast('A real site would open a secure payment page here. This concept takes no payment.'); chosen = null; renderOrder(); });

// ---------------------------------------------------------------- free trial
$('#t-class').innerHTML = all.filter((c) => c.start > now() && c.day < 7 && c.taken.length < CAPACITY).map((c) => `<option value="${c.id}">${whenText(c)}, ${TYPES[c.type].name} with ${c.coach}</option>`).join('');
$('#trial-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('#t-name').value.trim();
  const error = name.length < 2 ? 'Enter your name.' : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($('#t-email').value) ? 'Enter an email like you@example.com.' : '';
  $('#t-error').textContent = error;
  if (error) return;
  const c = find($('#t-class').value);
  if (!my.booked[c.id]) my.booked[c.id] = Array.from({ length: CAPACITY }, (_, i) => i + 1).find((s) => !c.taken.includes(s));
  store(); renderClasses(); renderWeek();
  toast(`See you ${whenIn(c)}, ${name}: ${TYPES[c.type].spot} ${my.booked[c.id]} is yours. (Concept: nothing is sent.)`);
  e.target.reset();
});

// Open on tomorrow once today's classes are over.
if (!days[0].classes.some((c) => c.start > now())) state.day = 1;
renderClasses(); renderWeek(); renderFinder(); renderPlans();
