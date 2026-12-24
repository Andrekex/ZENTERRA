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

const $ = (s) => document.querySelector(s);
const gbp = (n) => '£' + Math.round(n).toLocaleString('en-GB');
const state = { biz: 'ltd' };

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
  if (staff) lines.push([`Payroll for ${staff} ${staff === 1 ? 'person' : 'people'}`, PAYROLL_BASE + staff * PAYROLL_PER_HEAD]);
  const total = lines.reduce((s, [, v]) => s + v, 0);
  document.querySelectorAll('#biz button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === state.biz)));
  $('#turnover-label').textContent = turnover.label;
  $('#staff-label').textContent = staff ? staff : 'none';
  $('#lines').innerHTML = lines.filter(([, v]) => v).map(([k, v]) => `<li><span>${k}</span><b>${gbp(v)}</b></li>`).join('');
  $('#once').textContent = $('#catchup').checked ? `Plus a one-off ${gbp(CATCH_UP)} to bring your books up to date.` : 'No setup fee. Cancel with one month’s notice.';
  $('#quote-cta').dataset.quote = `${biz.label}, ${turnover.label}, ${gbp(total)}/month`;
  animateFee(total);
}

$('#quote-cta').addEventListener('click', (e) => { $('#c-msg').value = `Quote: ${e.currentTarget.dataset.quote}.`; });

$('#contact-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const error = $('#c-name').value.trim().length < 2 ? 'Enter your name.'
    : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($('#c-email').value) ? 'Enter an email like you@example.com.' : '';
  $('#c-error').textContent = error;
  if (error) return;
  toast('Thanks! We’d email you a few times to choose from. (Concept: nothing is sent.)');
  e.target.reset();
});

price();
