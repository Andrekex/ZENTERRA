// Website price calculator. Prices come from inc/prices.php through the JSON in the page;
// nothing here invents a number: it only picks a package and adds the chosen services.
(() => {
  const form = document.getElementById('calc');
  const data = JSON.parse(document.getElementById('calc-data').textContent);
  const { prices, text, topics, uk } = data;
  const total = document.getElementById('calc-total');
  const list = document.getElementById('calc-lines');
  const note = document.getElementById('calc-note');

  const digits = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, uk ? '\u00a0' : ',');
  const money = (low, high) => (uk ? `від\u00a0${digits(low)}\u00a0грн` : `$${digits(low)}${high ? `–${digits(high)}` : ''}`);
  const checked = (name) => [...form.querySelectorAll(`input[name="${name}"]:checked`)];
  const label = (input) => input.parentElement.querySelector('strong').textContent;

  // The visitor's choice → the package from the price list, the add-ons and the remarks.
  function estimate() {
    const type = form.elements.type.value;
    const extras = checked('extra');
    const addons = checked('addon').map((i) => i.value);
    const manyPages = ['company', 'redesign'].includes(type) && form.elements.pages.value === 'more';
    const notes = [];
    let tier = type === 'store' ? 'advanced' : type;
    if (extras.length && (type === 'company' || type === 'redesign')) { tier = 'advanced'; notes.push(text.noteAdvanced); }
    if (extras.length && type === 'landing') notes.push(text.noteLanding);
    if (manyPages) notes.push(text.notePages);

    const oneOff = [tier, ...addons.filter((a) => a !== 'support')];
    const low = oneOff.reduce((sum, k) => sum + prices[k].low, 0);
    const high = uk ? null : oneOff.reduce((sum, k) => sum + prices[k].high, 0);
    const lines = [...oneOff, ...addons.filter((a) => a === 'support')].map((k) => ({
      name: k === tier && type === 'store' ? text.store : prices[k].name,
      time: prices[k].time,
      price: money(prices[k].low, prices[k].high) + (k === 'support' ? text.month : ''),
    }));
    const support = addons.includes('support') ? `${money(prices.support.low, prices.support.high)}${text.month}` : '';
    return { tier, extras: extras.map(label), manyPages, notes, lines, total: money(low, high), support };
  }

  function render() {
    const type = form.elements.type.value;
    form.querySelectorAll('[data-for]').forEach((el) => { el.hidden = !el.dataset.for.split(' ').includes(type); });
    const e = estimate();
    total.textContent = e.total;
    if (e.support) {
      const small = document.createElement('small');
      small.textContent = `${text.plus} ${e.support}`;
      total.append(small);
    }
    list.replaceChildren(...e.lines.map((l) => {
      const li = document.createElement('li');
      const name = document.createElement('span');
      const time = document.createElement('small');
      const price = document.createElement('b');
      name.textContent = l.name;
      time.textContent = l.time;
      price.textContent = l.price;
      name.append(time);
      li.append(name, price);
      return li;
    }));
    note.textContent = e.notes.join(' ');
    note.hidden = !e.notes.length;
  }

  // Put the estimate into the contact form, above anything the visitor already wrote there.
  let sent = '';
  document.getElementById('calc-send').addEventListener('click', () => {
    const contact = document.getElementById('contact-form');
    const e = estimate();
    const goal = contact.elements.goal;
    const summary = [
      text.intro,
      ...e.lines.map((l) => `– ${l.name}: ${l.price}`),
      ...(e.extras.length ? [`– ${text.extras}: ${e.extras.join(', ')}`] : []),
      ...(e.manyPages ? [`– ${text.pages}`] : []),
      `${text.total}: ${e.total}${e.support ? ` ${text.plus} ${e.support}` : ''}`,
    ].join('\n');
    const own = goal.value.replace(sent, '').trim();
    goal.value = `${summary}\n\n${own}`;
    goal.rows = 9;
    sent = summary;
    contact.elements.topic.value = topics[e.tier];
  });

  form.addEventListener('change', render);
  form.addEventListener('submit', (e) => e.preventDefault());
  render();
})();
