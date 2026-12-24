/* Clearbook — concept accounting site by Zenterra IT. Prices are invented; nothing is sent. */

const BUSINESS = [
  { id: 'sole', label: 'Sole trader', base: 49 },
  { id: 'ltd', label: 'Limited company', base: 99 },
  { id: 'partner', label: 'Partnership', base: 89 },
];
const TURNOVER = [
  { label: 'up to £50k', extra: 0 }, { label: '£50k–£90k', extra: 20 }, { label: '£90k–£150k', extra: 45 },
  { label: '£150k–£300k', extra: 80 }, { label: '£300k–£600k', extra: 130 }, { label: '£600k–£1m', extra: 190 }, { label: 'over £1m', extra: 260 },
];
const VAT_FEE = 35;
const PAYROLL_BASE = 20, PAYROLL_PER_HEAD = 6;
const CATCH_UP = 350;
const ADDONS = [
  { id: 'call', name: 'Quarterly review call', price: 30 },
  { id: 'credit', name: 'Chasing late invoices', price: 45 },
  { id: 'forecast', name: 'Cash-flow forecast', price: 40 },
];

const $ = (s) => document.querySelector(s);
const gbp = (n) => '£' + Math.round(n).toLocaleString('en-GB');
const state = { biz: 'ltd', addons: new Set() };
const dateText = (d, year) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', ...(year && { year: 'numeric' }) });
const now = new Date();
const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

// Redraw a block without losing keyboard focus on the button that was pressed.
function draw(box, html) {
  const key = box.contains(document.activeElement) && document.activeElement.dataset.k;
  box.innerHTML = html;
  if (key) box.querySelector(`[data-k="${key}"]`)?.focus({ preventScroll: true });
}
function pick(box, handler) {
  $(box).addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b && !b.disabled) handler(b.dataset.k); });
}
const seg = (list, on) => list.map(([id, label]) => `<button type="button" data-k="${id}" aria-pressed="${id === on}">${label}</button>`).join('');

function toast(text) {
  const t = $('#toast'); t.textContent = text; t.classList.add('is-on');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => t.classList.remove('is-on'), 3000);
}

$('#biz').innerHTML = BUSINESS.map((b) => `<button type="button" data-id="${b.id}">${b.label}</button>`).join('');
document.querySelectorAll('#biz button').forEach((b) => b.addEventListener('click', () => { state.biz = b.dataset.id; price(); }));
['#turnover', '#staff', '#vat', '#catchup'].forEach((s) => $(s).addEventListener('input', price));

let shown = 0;
function animateFee(target) {
  const start = shown, t0 = performance.now();
  const step = (t) => {
    const p = Math.min(1, (t - t0) / 350);
    shown = start + (target - start) * (1 - Math.pow(1 - p, 3));
    $('#fee').innerHTML = `${gbp(shown)}<small>/month</small>`;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function price() {
  const biz = BUSINESS.find((b) => b.id === state.biz);
  const turnover = TURNOVER[Number($('#turnover').value)];
  const staff = Number($('#staff').value);
  const lines = [[`${biz.label} bookkeeping & accounts`, biz.base], [`Turnover ${turnover.label}`, turnover.extra]];
  if ($('#vat').checked) lines.push(['Quarterly VAT returns', VAT_FEE]);
  ADDONS.filter((a) => state.addons.has(a.id)).forEach((a) => lines.push([a.name, a.price]));
  if (staff) lines.push([`Payroll for ${staff} ${staff === 1 ? 'person' : 'people'}`, PAYROLL_BASE + staff * PAYROLL_PER_HEAD]);
  const total = lines.reduce((s, [, v]) => s + v, 0);
  document.querySelectorAll('#biz button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === state.biz)));
  draw($('#addons'), ADDONS.map((a) => `<button type="button" class="chip" data-k="${a.id}" aria-pressed="${state.addons.has(a.id)}">${a.name} <small>+${gbp(a.price)}</small></button>`).join(''));
  $('#turnover-label').textContent = turnover.label;
  $('#staff-label').textContent = staff ? staff : 'none';
  $('#lines').innerHTML = lines.filter(([, v]) => v).map(([k, v]) => `<li><span>${k}</span><b>${gbp(v)}</b></li>`).join('');
  $('#once').textContent = $('#catchup').checked ? `Plus a one-off ${gbp(CATCH_UP)} to bring your books up to date.` : 'No setup fee. Cancel with one month’s notice.';
  $('#quote-cta').dataset.quote = `${biz.label}, ${turnover.label}, ${gbp(total)}/month`;
  animateFee(total);
}

$('#quote-cta').addEventListener('click', (e) => { $('#c-msg').value = `Quote: ${e.currentTarget.dataset.quote}.`; });

pick('#addons', (k) => { state.addons.has(k) ? state.addons.delete(k) : state.addons.add(k); price(); });
price();

// ---------------------------------------------------------------- deadlines (UK)
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const setup = { type: 'ltd' };
const lastDay = (y, m) => new Date(y, m + 1, 0); // m may run past 11: the date rolls into the next year
$('#dl-year').innerHTML = MONTHS.map((m, i) => `<option value="${i}" ${i === 2 ? 'selected' : ''}>${m}</option>`).join('');
function deadlines() {
  const list = [], y = today.getFullYear();
  const add = (date, title, note) => { if (date >= today && date - today < 366 * 86400000) list.push({ date, title, note }); };
  if (setup.type === 'ltd') {
    const m = Number($('#dl-year').value);
    for (let yy = y - 2; yy <= y + 1; yy++) {
      const end = `year to ${dateText(lastDay(yy, m), true)}`;
      add(lastDay(yy, m + 9), 'Annual accounts to Companies House', end);
      add(new Date(yy, m + 10, 1), 'Pay corporation tax', end);
      add(lastDay(yy, m + 12), 'Company tax return to HMRC', end);
    }
  } else {
    for (let yy = y; yy <= y + 1; yy++) {
      add(new Date(yy, 0, 31), 'Self Assessment: file online and pay', `tax year ${yy - 2}/${String(yy - 1).slice(2)}`);
      add(new Date(yy, 6, 31), 'Self Assessment: second payment on account', 'if you make payments on account');
    }
  }
  const vat = $('#dl-vat').value;
  if (vat !== '') for (let q = -3; q <= 5; q++) {
    const m = 2 + Number(vat) + q * 3; // quarter ends at the end of month m
    add(new Date(y, m + 2, 7), 'VAT return and payment', `quarter to ${dateText(lastDay(y, m), true)}`);
  }
  if ($('#dl-paye').checked) {
    add(new Date(y, today.getMonth() + (today.getDate() > 22 ? 1 : 0), 22), 'PAYE and National Insurance', 'then on the 22nd of every month');
    for (let yy = y; yy <= y + 1; yy++) add(new Date(yy, 4, 31), 'P60s to your staff', `tax year ${yy - 1}/${String(yy).slice(2)}`);
  }
  if (setup.type === 'sole' && $('#dl-mtd').checked) for (let yy = y; yy <= y + 1; yy++) [[1, '5 January'], [4, '5 April'], [7, '5 July'], [10, '5 October']].forEach(([m, to]) => add(new Date(yy, m, 7), 'Quarterly update for Making Tax Digital', `figures up to ${to}`));
  return list.sort((a, b) => a.date - b.date);
}
function renderDates() {
  draw($('#dl-type'), seg(BUSINESS.map((b) => [b.id, b.label]), setup.type));
  $('#dl-year-box').hidden = setup.type !== 'ltd';
  $('#dl-mtd-box').hidden = setup.type !== 'sole';
  $('#dates').innerHTML = deadlines().slice(0, 7).map((d) => {
    const left = Math.round((d.date - today) / 86400000);
    return `<li class="${left <= 30 ? 'is-soon' : ''}"><p class="dates__day"><b>${d.date.getDate()}</b>${d.date.toLocaleDateString('en-GB', { month: 'short' })}</p><p><b>${d.title}</b><span>${d.note}</span></p><p class="dates__left">${left === 0 ? 'today' : left === 1 ? 'tomorrow' : `${left} days`}</p></li>`;
  }).join('');
}
pick('#dl-type', (k) => { setup.type = k; renderDates(); });
$('#dl-form').addEventListener('change', renderDates);
$('#dl-form').addEventListener('submit', (e) => e.preventDefault());
$('#dl-ics').addEventListener('click', () => {
  const day = (d) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const stamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g, ''), list = deadlines();
  const text = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Clearbook concept//EN', ...list.flatMap((d, i) => ['BEGIN:VEVENT', `UID:${day(d.date)}-${i}@clearbook.example`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${day(d.date)}`, `SUMMARY:${d.title}`, `DESCRIPTION:${d.note}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Tax deadline in two weeks', 'TRIGGER:-P14D', 'END:VALARM', 'END:VEVENT']), 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/calendar' })); a.download = 'tax-deadlines.ics'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast(`${list.length} dates for the next 12 months, each with a reminder two weeks before.`);
});

// ---------------------------------------------------------------- tax to set aside: 2026/27, income tax and Class 4 National Insurance
const band = (amount, from, to) => Math.max(0, Math.min(amount, to) - from);
function soleTrader(profit) {
  const allowance = Math.max(0, 12570 - Math.max(0, profit - 100000) / 2); // tapers away above £100,000
  const taxable = Math.max(0, profit - allowance);
  const tax = band(taxable, 0, 37700) * 0.2 + band(taxable, 37700, 125140) * 0.4 + band(taxable, 125140, Infinity) * 0.45;
  const ni = band(profit, 12570, 50270) * 0.06 + band(profit, 50270, Infinity) * 0.02;
  return { tax, ni, bill: tax + ni };
}
function renderTax() {
  const profit = Number($('#t-profit').value), { tax, ni, bill } = soleTrader(profit), keep = profit - bill;
  $('#t-profit-label').textContent = gbp(profit);
  $('#t-split').innerHTML = [[keep, 'keep'], [tax, 'tax'], [ni, 'ni']].map(([v, c]) => `<i class="${c}" style="flex:${v}"></i>`).join('');
  $('#t-lines').innerHTML = [['keep', 'Yours to keep', keep], ['tax', 'Income tax', tax], ['ni', 'National Insurance', ni]].map(([c, k, v]) => `<li><span><i class="${c}"></i>${k}</span><b>${gbp(v)}</b></li>`).join('');
  $('#t-month').innerHTML = `${gbp(Math.ceil(bill / 12))}<small>/month</small>`;
  $('#t-share').textContent = bill ? `That’s ${Math.round((bill / profit) * 100)}% of every pound of profit, ${gbp(bill)} over the year.` : 'Your profit is below the personal allowance, so there is nothing to pay.';
  $('#t-tip').innerHTML = bill > 1000 ? `<b>Your first January can surprise you.</b> On top of the ${gbp(bill)} bill, HMRC asks for half of the next one in advance: ${gbp(bill * 1.5)} in total.` : 'A bill under £1,000 means no payments on account: you pay once, in January.';
}
$('#t-profit').addEventListener('input', renderTax);
function renderMtd() {
  const v = Number($('#m-income').value) || 0;
  $('#m-out').innerHTML = v > 50000 ? '<b>Making Tax Digital applies from 6 April 2026.</b> You keep digital records and send HMRC an update every quarter. We do both.'
    : v > 30000 ? '<b>Making Tax Digital applies from 6 April 2027.</b> A good year to move from spreadsheets, without the rush.'
    : v > 20000 ? '<b>Making Tax Digital applies from 6 April 2028.</b> Nothing to change yet.'
    : '<b>Making Tax Digital doesn’t apply</b> at this income under the current plans.';
}
$('#m-income').addEventListener('input', renderMtd);

// ---------------------------------------------------------------- client area: receipts change the VAT return
const money = (n) => '£' + n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const PAYMENTS = [
  { id: 'a', name: 'TIMBER YARD LTD', date: '12 Dec', sum: 84, vat: 14, right: 'r1' },
  { id: 'b', name: 'CARD 4471 RAIL', date: '14 Dec', sum: 46.2, vat: 0, right: 'r3' },
  { id: 'c', name: 'SOFTWARE SUBS', date: '15 Dec', sum: 36, vat: 6, right: 'r2' },
];
const RECEIPTS = { r1: ['Timber Yard, oak boards', 84], r2: ['Drawing software, monthly', 36], r3: ['Train to a client, return', 46.2], r4: ['Lunch, 11 Dec', 18.4] };
const client = { tab: 'receipts', pay: 'a', matched: {}, approved: false, asked: [], error: '' };
const BOX1 = 3684, BOX4 = 1127.4;
const box4 = () => BOX4 + PAYMENTS.reduce((t, p) => t + (client.matched[p.id] ? p.vat : 0), 0);
const QUESTIONS = [
  ['Why is VAT higher this quarter?', 'You invoiced £3,100 more than last quarter, so there is more VAT to pass on. Your costs barely moved.'],
  ['Can I buy a van before year end?', 'Yes, and it would lower this year’s corporation tax if you use it for the business. Send me the price and I’ll work out by how much.'],
  ['When does the money leave?', 'On 10 February if you pay by Direct Debit, three working days after the deadline. I’ll remind you the week before.'],
];
function renderClient() {
  const open = PAYMENTS.filter((p) => !client.matched[p.id]), left = open.length + (client.approved ? 0 : 1);
  $('#app-left').textContent = left ? `${left} ${left === 1 ? 'thing' : 'things'} to do` : 'All done for this quarter ✓';
  draw($('#app-tabs'), [['receipts', 'Receipts', open.length], ['vat', 'VAT return', client.approved ? 0 : 1], ['ask', 'Ask Hannah', 0]].map(([id, label, n]) => `<button type="button" data-k="${id}" aria-pressed="${client.tab === id}">${label}${n ? `<i>${n}</i>` : ''}</button>`).join(''));
  let html = '';
  if (client.tab === 'receipts') {
    if (client.matched[client.pay] && open.length) client.pay = open[0].id;
    html = `<div class="match"><div><h3>Payments from the bank</h3><ul class="pays">${PAYMENTS.map((p) => `<li><button type="button" data-k="pay|${p.id}" aria-pressed="${client.pay === p.id && !client.matched[p.id]}" ${client.matched[p.id] ? 'disabled' : ''}><span><b>${p.name}</b><small>${p.date}${client.matched[p.id] ? ` · ${RECEIPTS[p.right][0]}` : ''}</small></span><b>${client.matched[p.id] ? '✓' : money(p.sum)}</b></button></li>`).join('')}</ul></div>
      <div><h3>${open.length ? 'Which receipt is it?' : 'Every payment has a receipt'}</h3>${open.length ? `<ul class="recs">${Object.entries(RECEIPTS).filter(([id]) => !PAYMENTS.some((p) => client.matched[p.id] && p.right === id)).map(([id, [name, sum]]) => `<li><button type="button" data-k="rec|${id}"><i aria-hidden="true"></i><span>${name}</span><b>${money(sum)}</b></button></li>`).join('')}</ul>` : `<p>That added ${money(box4() - BOX4)} of VAT you can claim back.</p><button class="btn" type="button" data-k="tab|vat">See the VAT return</button>`}
      <p class="error" role="alert">${client.error}</p></div></div>`;
  }
  if (client.tab === 'vat') {
    html = `<div class="vat"><h3>VAT return, October to December</h3><ul class="lines lines--dark"><li><span>VAT on your sales</span><b>${money(BOX1)}</b></li><li><span>VAT you claim back${open.length ? ` <small>(${open.length} ${open.length === 1 ? 'receipt' : 'receipts'} missing)</small>` : ''}</span><b>−${money(box4())}</b></li></ul><p class="vat__sum"><span>To pay by 7 February</span><b>${money(BOX1 - box4())}</b></p>
      ${client.approved ? '<p class="filed">Approved by you. Hannah files it today and sends the receipt here.</p><button class="link" type="button" data-k="undo">Undo approval</button>' : `<div class="cta"><button class="btn" type="button" data-k="approve">Approve and file</button><button class="btn btn--line" type="button" data-k="tab|ask">Ask a question first</button></div>${open.length ? '<p class="muted small">You can file now, but matching the receipts first may lower the bill.</p>' : ''}`}</div>`;
  }
  if (client.tab === 'ask') {
    html = `<div class="chat"><p class="msg msg--in">Hi Tom, the quarter is ready for you to check. Anything unclear, ask me here.</p>${client.asked.map((i) => `<p class="msg msg--out">${QUESTIONS[i][0]}</p><p class="msg msg--in">${QUESTIONS[i][1]}</p>`).join('')}
      <div class="chips">${QUESTIONS.map(([q], i) => (client.asked.includes(i) ? '' : `<button type="button" class="chip" data-k="ask|${i}">${q}</button>`)).join('')}</div><p class="muted small">Sample conversation. On a real site this is a message to your accountant.</p></div>`;
  }
  draw($('#app-body'), html);
}
pick('#app-tabs', (k) => { client.tab = k; client.error = ''; renderClient(); });
pick('#app-body', (k) => {
  const [what, id] = k.split('|');
  client.error = '';
  if (what === 'tab') client.tab = id;
  if (what === 'pay') client.pay = id;
  if (what === 'approve') { client.approved = true; toast('Approved. That’s your VAT done until spring.'); }
  if (what === 'undo') client.approved = false;
  if (what === 'ask') client.asked.push(Number(id));
  if (what === 'rec') {
    const p = PAYMENTS.find((x) => x.id === client.pay);
    if (p.right === id) { client.matched[p.id] = true; client.approved = false; toast(p.vat ? `Matched. ${money(p.vat)} of VAT to claim back.` : 'Matched. Train tickets carry no VAT, but the cost lowers your profit.'); }
    else client.error = `The amounts differ: the bank says ${money(p.sum)}, this receipt says ${money(RECEIPTS[id][1])}.`;
  }
  renderClient();
});

// ---------------------------------------------------------------- sectors
const SECTORS = [
  ['trades', 'Builders and trades', 'CIS, vans and tools', ['We claim back the CIS tax your contractors held from you', 'Monthly CIS returns if you pay subcontractors, by the 19th', 'Vans, tools and mileage counted in the way that saves you more'], 'Typical fee', '£134 a month', 'limited company, VAT registered'],
  ['shops', 'Online shops', 'Marketplaces, stock, VAT', ['Payouts split into sales, fees and refunds, so the profit is real', 'A warning before you cross the £90,000 VAT threshold', 'Stock counted twice a year, not guessed'], 'Typical fee', '£179 a month', 'limited company, £90k–£150k, VAT registered'],
  ['freelance', 'Freelancers', 'One person, many invoices', ['Your tax bill known in April, not in January', 'Home office, phone and travel claimed properly', 'A straight answer on going limited, every spring'], 'Typical fee', '£49 a month', 'sole trader under £50k'],
  ['landlords', 'Landlords', 'Rent, repairs, mortgages', ['Repairs and improvements kept apart, because the tax differs', 'Mortgage interest relief worked out for you', 'Quarterly digital updates, if your rent brings you in'], 'Typical fee', '£69 a month', 'sole trader, £50k–£90k'],
];
let sector = 'trades';
function renderSector() {
  draw($('#sec-tabs'), seg(SECTORS.map((s) => [s[0], s[1]]), sector));
  const [, name, sub, points, label, fee, note] = SECTORS.find((s) => s[0] === sector);
  $('#sector').innerHTML = `<div><p class="muted">${sub}</p><h3>${name}</h3><ul class="ticks">${points.map((p) => `<li>${p}</li>`).join('')}</ul></div><p class="sector__fee"><span>${label}</span><b>${fee}</b><small>${note}</small></p>`;
}
pick('#sec-tabs', (k) => { sector = k; renderSector(); });

// ---------------------------------------------------------------- switching, dated from today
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
const workday = (n) => { const d = new Date(today); while (n > 0) { d.setDate(d.getDate() + 1); if (d.getDay() % 6 && !isHoliday(d)) n--; } return d; };
$('#steps').innerHTML = [[0, 'You say yes', 'Sign online and tell us who does your books now. Ten minutes.'], [1, 'We write to them', 'We ask for your records and get authorised with HMRC for you.'], [5, 'Books come across', 'We check the opening balances and list anything that looks odd.'], [10, 'First call with your accountant', 'What we found, what we would change, and your dates for the year.']]
  .map(([n, t, text]) => `<li><time>${n ? dateText(workday(n)) : 'Today'}</time><h3>${t}</h3><p>${text}</p></li>`).join('');

// ---------------------------------------------------------------- booking a call
const callDays = [1, 2, 3, 4, 5].map(workday), TIMES = ['09:20', '10:40', '12:00', '14:20', '15:40', '17:00'];
const call = { day: 0, time: null }, CALL = 'clearbook-call-v1';
const booked = () => { try { const b = JSON.parse(localStorage.getItem(CALL)); return b && new Date(b.at) > new Date() ? b : null; } catch { return null; } };
const keep = (b) => { try { b ? localStorage.setItem(CALL, JSON.stringify(b)) : localStorage.removeItem(CALL); } catch { /* private mode: keep going without saving */ } };
const busy = (d, t) => (d.getDate() * 3 + TIMES.indexOf(t) * 5) % 7 < 3;
const shortDay = (d) => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
function renderCall(b = booked()) {
  $('#contact-form').hidden = Boolean(b);
  $('#c-done').hidden = !b;
  if (b) $('#c-done').innerHTML = `<h3>Your call is booked</h3><p class="done__when">${shortDay(new Date(b.at))}, ${b.time}</p><p>20 minutes, by phone or video. Hannah will have your numbers in front of her.</p><button class="link" type="button" data-k="cancel">Cancel or choose another time</button>`;
  draw($('#c-days'), callDays.map((d, i) => `<button type="button" class="chip" data-k="${i}" aria-pressed="${i === call.day}">${shortDay(d)}</button>`).join(''));
  draw($('#c-times'), TIMES.map((t) => `<button type="button" class="chip" data-k="${t}" aria-pressed="${t === call.time}" ${busy(callDays[call.day], t) ? 'disabled' : ''}>${t}</button>`).join(''));
  $('#c-send').textContent = call.time ? `Book ${shortDay(callDays[call.day])}, ${call.time}` : 'Book the call';
}
pick('#c-days', (k) => { call.day = Number(k); call.time = null; renderCall(); });
pick('#c-times', (k) => { call.time = k; renderCall(); });
$('#contact-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const error = !call.time ? 'Choose a time for the call.' : $('#c-name').value.trim().length < 2 ? 'Enter your name.'
    : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($('#c-email').value) ? 'Enter an email like you@example.com.' : '';
  $('#c-error').textContent = error;
  if (error) return;
  const at = new Date(callDays[call.day]), [h, m] = call.time.split(':').map(Number);
  at.setHours(h, m);
  const b = { at: at.toISOString(), time: call.time };
  keep(b); e.target.reset(); call.time = null; renderCall(b);
  $('#c-done').focus();
  toast('Call booked. (Concept: nothing is sent, it stays in your browser.)');
});
pick('#c-done', () => { keep(null); renderCall(null); toast('Call cancelled. Pick another time whenever you like.'); });

renderDates(); renderTax(); renderMtd(); renderClient(); renderSector(); renderCall();
