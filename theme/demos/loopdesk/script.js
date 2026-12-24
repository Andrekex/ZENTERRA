// Loopdesk — concept project by Zenterra
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (n, a, b) => Math.min(Math.max(n, a), b);

  /* ---------- Nav ---------- */
  const nav = $('#nav'), links = $('#navLinks'), burger = $('#burger');
  const toggleMenu = open => { links.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); };
  burger.addEventListener('click', () => toggleMenu(!links.classList.contains('open')));
  links.addEventListener('click', e => e.target.matches('a') && toggleMenu(false));
  addEventListener('keydown', e => e.key === 'Escape' && toggleMenu(false));

  /* ---------- Scroll: nav state + dashboard tilt ---------- */
  const app = $('#app'), stage = $('#stage');
  let ticking = false;
  function onScroll() {
    nav.classList.toggle('is-stuck', scrollY > 30);
    if (!reduceMotion) {
      const r = stage.getBoundingClientRect();
      // 0 when the mock enters from the bottom, 1 once its top reaches ~30% of the viewport
      const p = clamp((innerHeight - r.top) / (innerHeight * 0.7), 0, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      app.style.setProperty('--tilt', (16 * (1 - eased)).toFixed(2) + 'deg');
      app.style.setProperty('--scale', (0.94 + 0.06 * eased).toFixed(3));
    }
    ticking = false;
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ---------- Reveal + counters ---------- */
  function tween(from, to, ms, draw) {
    if (reduceMotion) return draw(to);
    const t0 = performance.now();
    (function tick(t) {
      const p = Math.min((t - t0) / ms, 1);
      draw(from + (to - from) * (1 - Math.pow(1 - p, 4)));
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    $$('[data-count]', e.target).forEach(el => {
      const d = +(el.dataset.decimals || 0);
      tween(0, +el.dataset.count, 1600, v => { el.textContent = v.toFixed(d); });
    });
    io.unobserve(e.target);
  }), { threshold: 0.14 });
  $$('[data-reveal]').forEach(el => {
    const sibs = $$(':scope > [data-reveal]', el.parentElement);
    el.style.setProperty('--d', Math.min(sibs.indexOf(el), 5) * 90 + 'ms');
    io.observe(el);
  });

  /* ---------- Spotlight cards ---------- */
  if (matchMedia('(hover: hover)').matches) {
    $$('[data-spot]').forEach(card => card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', e.clientX - r.left + 'px');
      card.style.setProperty('--my', e.clientY - r.top + 'px');
    }));
  }

  /* ---------- Live dashboard ---------- */
  const FEED = [
    ['chat', 'Mara · Halcyon', 'Data export', 'Is there any way to get all our responses out as a CSV?'],
    ['call', 'Sales call · Parcelo', 'SSO / SAML', 'Security won’t sign off until we have SSO. It’s the last blocker.'],
    ['star', 'App Store · ★★★★', 'Mobile app', 'Great on desktop. Would be five stars with a proper mobile app.'],
    ['mail', 'Jonas · Fernway', 'Data export', 'We export to Sheets by hand every Monday. Please automate this.'],
    ['chat', 'Aiko · Quillon', 'Dark mode', 'My eyes at 11pm are begging for a dark theme.'],
    ['call', 'Renewal · Stackwell', 'SSO / SAML', 'We’d upgrade to the annual plan if SAML was included.'],
    ['mail', 'Priya · Orbitly', 'Data export', 'Need bulk export for our quarterly board report.'],
    ['star', 'G2 review', 'Mobile app', 'The only thing missing is push notifications on my phone.'],
  ];
  const THEMES = [['Data export', 23], ['SSO / SAML', 18], ['Mobile app', 14], ['Dark mode', 9], ['Onboarding', 6]];
  const feed = $('#feed'), themesEl = $('#themes'), inboxCount = $('#inboxCount');
  const item = ([src, who, theme, text], enter) => `<li class="${enter ? 'enter' : ''}"><div class="feed__meta"><i class="src src--${src}"></i><b>${who}</b><em>${theme}</em></div>${text}</li>`;
  function drawThemes(bumped) {
    const max = Math.max(...THEMES.map(t => t[1])) * 1.1;
    themesEl.innerHTML = THEMES.map(([name, n]) => `<li class="${name === bumped ? 'bump' : ''}"><span>${name}</span><i style="--w:${Math.round(n / max * 100)}%"></i><em>${n}</em></li>`).join('');
  }
  let cursor = 4, inbox = 128;
  feed.innerHTML = FEED.slice(0, 4).reverse().map(f => item(f)).join('');
  drawThemes();
  function pushFeed() {
    const f = FEED[cursor++ % FEED.length];
    feed.insertAdjacentHTML('afterbegin', item(f, true));
    while (feed.children.length > 6) feed.lastElementChild.remove();
    inboxCount.textContent = ++inbox;
    const t = THEMES.find(t => t[0] === f[2]);
    if (t) { t[1]++; drawThemes(t[0]); }
  }
  let feedTimer;
  if (!reduceMotion) {
    new IntersectionObserver(([e]) => {
      clearInterval(feedTimer);
      if (e.isIntersecting) feedTimer = setInterval(pushFeed, 2600);
    }, { threshold: 0.2 }).observe(stage);
  }

  /* ---------- How it works: auto-advancing steps ---------- */
  const steps = $$('#stepsList li'), panels = $$('.panel');
  const STEP_MS = 5200;
  let step = 0, stepTimer, stepsVisible = false;
  function showStep(i, auto) {
    step = i;
    steps.forEach((s, n) => { s.classList.remove('is-active'); s.style.setProperty('--dur', auto ? STEP_MS + 'ms' : '0.4s'); void s.offsetWidth; s.classList.toggle('is-active', n === i); });
    panels.forEach((p, n) => p.classList.toggle('is-active', n === i));
    clearTimeout(stepTimer);
    if (stepsVisible && !reduceMotion) stepTimer = setTimeout(() => showStep((step + 1) % steps.length, true), auto ? STEP_MS : STEP_MS * 1.6);
  }
  steps.forEach((s, i) => {
    s.tabIndex = 0;
    s.addEventListener('click', () => showStep(i, false));
    s.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showStep(i, false); } });
  });
  new IntersectionObserver(([e]) => {
    stepsVisible = e.isIntersecting;
    if (stepsVisible) showStep(step, true); else clearTimeout(stepTimer);
  }, { threshold: 0.3 }).observe($('.steps'));

  /* ---------- Pricing toggle ---------- */
  const toggle = $('.toggle'), pill = $('.toggle__pill');
  const billBtns = $$('button', toggle);
  function movePill() {
    const on = $('.is-on', toggle);
    pill.style.width = on.offsetWidth + 'px';
    pill.style.transform = `translateX(${on.offsetLeft}px)`;
  }
  function setBilling(mode) {
    billBtns.forEach(b => { const on = b.dataset.bill === mode; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
    movePill();
    $$('[data-price]').forEach(el => tween(+el.textContent, +el.dataset[mode], 600, v => { el.textContent = Math.round(v); }));
    $$('[data-note]').forEach(el => { el.textContent = el.dataset[mode]; });
  }
  billBtns.forEach(b => b.addEventListener('click', () => setBilling(b.dataset.bill)));
  (document.fonts?.ready ?? Promise.resolve()).then(movePill);
  addEventListener('resize', movePill);
  movePill();

  /* ---------- FAQ: animated <details> ---------- */
  $$('.faq details').forEach(d => {
    const summary = $('summary', d), body = $('div', d);
    summary.addEventListener('click', e => {
      if (reduceMotion) return;
      e.preventDefault();
      if (d.dataset.busy) return;
      d.dataset.busy = '1';
      const opening = !d.open;
      if (opening) d.open = true;
      const h = body.scrollHeight;
      const anim = body.animate({ height: opening ? ['0px', h + 'px'] : [h + 'px', '0px'], opacity: opening ? [0, 1] : [1, 0] }, { duration: 380, easing: 'cubic-bezier(.2,.7,.1,1)' });
      anim.onfinish = () => { if (!opening) d.open = false; delete d.dataset.busy; };
    });
  });

  /* ---------- CTA form ---------- */
  $('#ctaForm').addEventListener('submit', e => {
    e.preventDefault();
    const input = $('#email'), msg = $('#ctaMsg');
    const ok = input.validity.valid;
    msg.classList.toggle('err', !ok);
    msg.textContent = ok ? 'Thanks! This is a demo, so no account was created — but that’s where onboarding would start.' : 'Please enter a valid work email.';
    if (ok) e.target.reset(); else input.focus();
  });
})();
