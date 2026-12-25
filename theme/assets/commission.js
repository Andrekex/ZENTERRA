// Commission calculator in the article about direct bookings (parts/post-commission.php).
{
  const calc = document.getElementById('commission');
  const locale = document.documentElement.lang.startsWith('uk') ? 'uk-UA' : 'en-US';
  const format = (n) => Math.round(n).toLocaleString(locale) + calc.dataset.suffix;
  const update = () => {
    const [price, nights, rate, share] = ['price', 'nights', 'rate', 'share'].map((name) => {
      const field = calc.elements[name];
      return Math.min(Number(field.max), Math.max(0, Number(field.value) || 0));
    });
    const total = price * nights * 12 * (rate / 100);
    calc.querySelector('[data-out="total"]').textContent = format(total);
    calc.querySelector('[data-out="kept"]').textContent = format(total * (share / 10));
  };
  calc.addEventListener('input', update);
  calc.addEventListener('submit', (e) => e.preventDefault());
  update();
}
