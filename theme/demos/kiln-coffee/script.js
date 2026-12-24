// Kiln Coffee Roasters — concept project by Zenterra
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isDesktop = () => matchMedia('(min-width: 721px)').matches;

  /* ---------- Menu data ---------- */
  const MENU = {
    coffee: {
      img: 'assets/portafilter.jpg',
      cap: 'Pulled on a 1987 La Marzocco we refuse to retire.',
      items: [
        ['Espresso', 'Kiln Fire blend, 18g in, 38g out', '3.5'],
        ['Flat white', 'Double ristretto, silky milk', '4.5'],
        ['Pour-over', 'Ask what’s on — it changes weekly', '6', 'Favourite'],
        ['Batch brew', 'Bottomless until 10am', '3.5'],
        ['Cortado', 'Equal parts, no nonsense', '4'],
        ['Cold brew', 'Steeped 18 hours, served over one big cube', '5'],
      ],
    },
    other: {
      img: 'assets/iced.jpg',
      cap: 'Iced chai, poured the slow way.',
      items: [
        ['Masala chai', 'Brewed in-house with whole spices', '5'],
        ['Hojicha latte', 'Roasted green tea, oat milk', '5.5', 'New'],
        ['Hot chocolate', '70% single-origin, barely sweet', '5'],
        ['Fresh orange', 'Squeezed when you order it', '6'],
        ['Kombucha', 'Rotating local tap', '5.5'],
      ],
    },
    bakery: {
      img: 'assets/croissant.jpg',
      cap: 'Three days of lamination. Gone by eleven.',
      items: [
        ['Butter croissant', '72-hour dough, cultured butter', '4.5', 'Sells out'],
        ['Cardamom bun', 'Swedish style, pearl sugar', '5'],
        ['Country sourdough', 'Whole loaf, 900g', '9'],
        ['Seeded rye', 'Thursdays only', '10'],
        ['Brown butter cookie', 'Sea salt, dark chocolate', '4'],
        ['Toast & jam', 'Our sourdough, seasonal jam', '6'],
      ],
    },
  };

  const list = $('#menuList');
  const fig = $('#menuImg');
  const tabs = $$('.tabs [role="tab"]');
  const pill = $('.tabs__pill');

  function renderMenu(key) {
    const m = MENU[key];
    list.innerHTML = m.items.map(([name, desc, price, tag], i) => `
      <li style="--i:${i}">
        <h3>${name}${tag ? `<span class="tag">${tag}</span>` : ''}</h3>
        <span class="price">$${(+price).toFixed(2)}</span>
        <p>${desc}</p>
      </li>`).join('');
    const img = $('img', fig);
    if (!img.src.endsWith(m.img)) {
      fig.classList.add('is-swapping');
      setTimeout(() => {
        img.src = m.img;
        $('#menuCap').textContent = m.cap;
        img.decode?.().catch(() => {}).finally(() => fig.classList.remove('is-swapping'));
      }, 300);
    }
  }
  function movePill(tab) {
    pill.style.width = tab.offsetWidth + 'px';
    pill.style.transform = `translateX(${tab.offsetLeft}px)`;
  }
  function selectTab(tab, focus) {
    tabs.forEach(t => { t.setAttribute('aria-selected', t === tab); t.tabIndex = t === tab ? 0 : -1; });
    $('#menuPanel').setAttribute('aria-labelledby', tab.id);
    movePill(tab);
    renderMenu(tab.dataset.tab);
    if (focus) tab.focus();
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', e => {
      const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (dir) { e.preventDefault(); selectTab(tabs[(i + dir + tabs.length) % tabs.length], true); }
    });
  });
  renderMenu('coffee');
  const currentTab = () => tabs.find(t => t.getAttribute('aria-selected') === 'true');
  (document.fonts?.ready ?? Promise.resolve()).then(() => movePill(currentTab()));
  addEventListener('resize', () => movePill(currentTab()));

  /* ---------- Opening hours (shop time: Portland) ---------- */
  const HOURS = [ // Sunday first
    ['Sunday', 8, 16], ['Monday', 7, 17], ['Tuesday', 7, 17], ['Wednesday', 7, 17],
    ['Thursday', 7, 17], ['Friday', 7, 18], ['Saturday', 8, 18],
  ];
  const fmt = h => `${((h + 11) % 12) + 1}${h < 12 ? 'am' : 'pm'}`;
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Los_Angeles', weekday: 'long', hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
  }).formatToParts(new Date()).map(p => [p.type, p.value]));
  const today = HOURS.findIndex(d => d[0] === parts.weekday);
  const now = +parts.hour + +parts.minute / 60;

  $('#hours').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(i => {
    const [day, open, close] = HOURS[i];
    return `<tr class="${i === today ? 'today' : ''}"><td>${day}</td><td>${fmt(open)} – ${fmt(close)}</td></tr>`;
  }).join('');

  const [, open, close] = HOURS[today];
  const status = $('#status');
  const next = HOURS[(today + 1) % 7];
  if (now >= open && now < close) {
    status.classList.add('is-open');
    $('#statusText').textContent = close - now < 1 ? `Open — closing soon, at ${fmt(close)}` : `Open now · until ${fmt(close)}`;
  } else {
    status.classList.add('is-closed');
    $('#statusText').textContent = now < open ? `Closed · opens today at ${fmt(open)}` : `Closed · opens ${next[0]} at ${fmt(next[1])}`;
  }

  /* ---------- Nav: stuck state, hide on scroll down, active link ---------- */
  const nav = $('#nav');
  const links = $('#navLinks');
  const burger = $('#burger');
  let lastY = 0;
  function onScrollNav(y) {
    nav.classList.toggle('is-stuck', y > 24);
    const menuOpen = links.classList.contains('open');
    nav.classList.toggle('is-hidden', !menuOpen && y > lastY && y > 500);
    lastY = y;
  }
  function toggleMenu(open) {
    links.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  }
  burger.addEventListener('click', () => toggleMenu(!links.classList.contains('open')));
  links.addEventListener('click', e => e.target.matches('a') && toggleMenu(false));
  addEventListener('keydown', e => e.key === 'Escape' && toggleMenu(false));

  const spy = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) $$('a', links).forEach(a => a.classList.toggle('is-active', a.hash === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => spy.observe(s));

  /* ---------- Split headings into words ---------- */
  $$('[data-split]').forEach(el => {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = words.map((w, i) => `<span class="w" aria-hidden="true"><span style="--i:${i}">${w}</span></span>`).join(' ');
  });

  /* ---------- Reveal on scroll + counters ---------- */
  function count(el) {
    const end = +el.dataset.count, suffix = el.dataset.suffix || '';
    if (reduceMotion) { el.textContent = end + suffix; return; }
    const t0 = performance.now(), dur = 1400;
    (function tick(t) {
      const p = Math.min((t - t0) / dur, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 4))) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    $$('[data-count]', e.target).forEach(count);
    io.unobserve(e.target);
  }), { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
  $$('[data-reveal], [data-split]').forEach(el => {
    const sibs = $$(':scope > [data-reveal]', el.parentElement);
    if (el.matches('.bean, .quote')) el.style.setProperty('--d', sibs.indexOf(el) * 110 + 'ms');
    io.observe(el);
  });

  /* ---------- Scroll-linked: parallax + pinned gallery ---------- */
  const parallax = $$('[data-parallax]').map(el => ({ el, img: $('img', el), speed: +el.dataset.parallax }));
  const gallery = $('#gallery'), track = $('#galleryTrack'), bar = $('#galleryBar');
  let travel = 0;
  function measureGallery() {
    if (!isDesktop() || reduceMotion) { gallery.style.height = ''; track.style.transform = ''; travel = 0; return; }
    travel = Math.max(track.scrollWidth - innerWidth, 0);
    gallery.style.height = innerHeight + travel + 'px';
  }
  function frame() {
    const y = scrollY;
    onScrollNav(y);
    if (!reduceMotion) {
      for (const { el, img, speed } of parallax) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -100 || r.top > innerHeight + 100) continue;
        const offset = (r.top + r.height / 2 - innerHeight / 2) * speed;
        img.style.transform = `translate3d(0, ${(-offset - r.height * 0.08).toFixed(1)}px, 0)`;
      }
      if (travel) {
        const p = Math.min(Math.max((y - gallery.offsetTop) / travel, 0), 1);
        track.style.transform = `translate3d(${(-p * travel).toFixed(1)}px, 0, 0)`;
        bar.style.transform = `scaleX(${p})`;
      }
    }
    ticking = false;
  }
  let ticking = false;
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  addEventListener('resize', () => { measureGallery(); frame(); });
  addEventListener('load', () => { measureGallery(); frame(); });
  measureGallery(); frame();

  /* ---------- Bean cards: tilt + add to bag ---------- */
  if (!reduceMotion && matchMedia('(hover: hover)').matches) {
    $$('[data-tilt]').forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-6px)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }

  const toastEl = $('#toast');
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }
  const bag = $('#bag'), bagCount = $('#bagCount');
  let items = 0;
  $$('.add').forEach(btn => btn.addEventListener('click', () => {
    items++;
    bagCount.textContent = items;
    bag.setAttribute('aria-label', `Bag, ${items} item${items > 1 ? 's' : ''}`);
    bag.classList.add('has-items');
    bag.classList.remove('bump'); void bag.offsetWidth; bag.classList.add('bump');
    nav.classList.remove('is-hidden');
    btn.classList.add('added'); btn.textContent = 'Added ✓';
    setTimeout(() => { btn.classList.remove('added'); btn.textContent = 'Add to bag'; }, 1600);
    toast(`${btn.dataset.name} · 250g added to your bag`);
  }));
  bag.addEventListener('click', () => toast(items ? `${items} bag${items > 1 ? 's' : ''} in your order. Checkout is switched off in this demo.` : 'Your bag is empty — the Guji is a good place to start.'));
  $('#orderBtn').addEventListener('click', e => { e.preventDefault(); toast('Online ordering is switched off in this demo.'); });

  /* ---------- Newsletter ---------- */
  $('#newsForm').addEventListener('submit', e => {
    e.preventDefault();
    const input = $('#email'), msg = $('#newsMsg');
    if (!input.validity.valid) { msg.textContent = 'That email doesn’t look right — mind checking it?'; input.focus(); return; }
    msg.textContent = 'You’re on the list. First roast notes land Friday.';
    e.target.reset();
  });
})();
