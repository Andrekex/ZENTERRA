// Ledgerline front end. Plain JavaScript, no build step.
(() => {
  const $ = sel => document.querySelector(sel);
  const SAMPLES = globalThis.LEDGERLINE_SAMPLES || [];
  const { runChecks, toCSV } = globalThis.LedgerChecks;
  const API = (document.querySelector('meta[name="ledgerline-api"]')?.content || '').replace(/\/$/, '');
  const HISTORY_KEY = 'ledgerline:history';
  const MAX_BYTES = 3 * 1024 * 1024;

  const state = {
    live: false,
    source: null, // { kind: 'sample'|'upload', sample?, file?, previewUrl }
    doc: null,
    busy: false,
    history: loadHistory(),
  };

  // ---------------------------------------------------------------- helpers
  function loadHistory() {
    try {
      const h = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
      return Array.isArray(h) ? h : [];
    } catch {
      return [];
    }
  }
  const saveHistory = () => localStorage.setItem(HISTORY_KEY, JSON.stringify(state.history));
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const clone = o => JSON.parse(JSON.stringify(o));

  function getPath(obj, path) {
    return path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
  }
  function setPath(obj, path, value) {
    const keys = path.split('.');
    let o = obj;
    for (const k of keys.slice(0, -1)) o = o[k] ?? (o[k] = {});
    o[keys[keys.length - 1]] = value;
  }
  /** "1.234,50", "1,234.50", "£1234.5" → 1234.5; empty → null */
  function parseNumber(s) {
    let t = String(s).replace(/[^\d.,\-]/g, '');
    if (!t) return null;
    if (t.includes(',') && t.includes('.')) t = t.lastIndexOf(',') > t.lastIndexOf('.') ? t.replace(/\./g, '').replace(',', '.') : t.replace(/,/g, '');
    else if (t.includes(',')) t = /,\d{1,2}$/.test(t) ? t.replace(',', '.') : t.replace(/,/g, '');
    const n = Number(t);
    return Number.isFinite(n) ? n : null;
  }
  const show = (el, on) => (el.hidden = !on);
  function money(n, currency) {
    if (typeof n !== 'number') return '—';
    try {
      return new Intl.NumberFormat(undefined, { style: 'currency', currency: currency || 'USD' }).format(n);
    } catch {
      return n.toFixed(2);
    }
  }
  let toastTimer;
  function toast(text) {
    const el = $('#toast');
    el.textContent = text;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  // ---------------------------------------------------------------- mode
  async function detectLive() {
    try {
      const res = await fetch(`${API}/api/extract`, { headers: { Accept: 'application/json' } });
      if (!res.ok) return false;
      const body = await res.json();
      return body.live === true;
    } catch {
      return false;
    }
  }
  function renderMode() {
    const badge = $('#mode');
    badge.textContent = state.live ? 'Live · Claude' : 'Demo mode';
    badge.classList.toggle('live', state.live);
    $('#drop-note').textContent = state.live
      ? 'PDF, PNG or JPEG, up to 3 MB. Sent to Claude for reading, not stored.'
      : 'Your own files need live mode, which runs on a server with an API key. The samples work right now.';
    $('#privacy').textContent = state.live
      ? 'Live mode: the document is sent to the server function and to Claude to be read. It is not stored.'
      : 'Demo mode uses pre-read sample results. Nothing leaves your browser.';
  }

  // ---------------------------------------------------------------- choosing a document
  function renderSamples() {
    const wrap = $('#samples');
    wrap.innerHTML = '';
    for (const s of SAMPLES) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'sample';
      b.setAttribute('role', 'listitem');
      b.setAttribute('aria-pressed', String(state.source?.sample?.id === s.id));
      const img = document.createElement('img');
      img.src = s.file;
      img.alt = '';
      const text = document.createElement('div');
      const title = document.createElement('b');
      title.textContent = s.label;
      const note = document.createElement('span');
      note.textContent = s.note;
      text.append(title, note);
      b.append(img, text);
      b.addEventListener('click', () => choose({ kind: 'sample', sample: s, previewUrl: s.file, name: s.label }));
      wrap.append(b);
    }
  }

  function choose(source) {
    if (state.busy) return;
    if (state.source?.kind === 'upload' && state.source.previewUrl?.startsWith('blob:')) URL.revokeObjectURL(state.source.previewUrl);
    state.source = source;
    renderSamples();
    show($('#preview'), true);
    const isPdf = source.file?.type === 'application/pdf';
    show($('#preview-img'), !isPdf);
    show($('#preview-pdf'), isPdf);
    if (!isPdf) $('#preview-img').src = source.previewUrl;
    $('#preview-img').alt = source.name;
    $('#preview-cap').textContent = source.name;
    $('#extract').disabled = false;
    show($('#error'), false);
  }

  function pickFile(file) {
    if (!file) return;
    if (!/^(application\/pdf|image\/(png|jpeg|webp))$/.test(file.type)) return fail('Please choose a PDF, PNG, JPEG or WebP file.');
    if (file.size > MAX_BYTES) return fail('That file is larger than 3 MB.');
    if (!state.live) return fail('Reading your own files needs live mode. Try one of the samples: they show exactly what live mode returns.');
    choose({ kind: 'upload', file, name: file.name, previewUrl: URL.createObjectURL(file) });
  }

  // ---------------------------------------------------------------- extraction
  function fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result).split(',')[1]);
      r.onerror = () => reject(r.error);
      r.readAsDataURL(file);
    });
  }
  /** Samples are SVG; Claude reads images, so draw the SVG onto a canvas and send a PNG. */
  function svgToPngBase64(url) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const scale = 2;
        const c = document.createElement('canvas');
        c.width = img.naturalWidth * scale;
        c.height = img.naturalHeight * scale;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/png').split(',')[1]);
      };
      img.onerror = reject;
      img.src = url;
    });
  }

  async function progress(run) {
    const items = [...document.querySelectorAll('#progress li')];
    items.forEach(li => li.classList.remove('active', 'done'));
    show($('#progress'), true);
    let i = 0;
    items[0].classList.add('active');
    const timer = setInterval(() => {
      if (i < items.length - 2) {
        items[i].classList.replace('active', 'done');
        items[++i].classList.add('active');
      }
    }, 900);
    try {
      return await run();
    } finally {
      clearInterval(timer);
      items.forEach(li => li.classList.remove('active'));
      items.forEach(li => li.classList.add('done'));
    }
  }

  async function extract() {
    if (!state.source || state.busy) return;
    state.busy = true;
    $('#extract').disabled = true;
    show($('#empty'), false);
    show($('#form'), false);
    show($('#error'), false);
    try {
      const doc = await progress(async () => {
        if (!state.live) {
          await sleep(2600);
          return clone(state.source.sample.result);
        }
        const file = state.source.kind === 'sample'
          ? { name: `${state.source.sample.id}.png`, media_type: 'image/png', data: await svgToPngBase64(state.source.sample.file) }
          : { name: state.source.file.name, media_type: state.source.file.type, data: await fileToBase64(state.source.file) };
        const res = await fetch(`${API}/api/extract`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ file }) });
        const body = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(body.error || `The server returned ${res.status}.`);
        return body.result;
      });
      await sleep(350);
      show($('#progress'), false);
      state.doc = normalise(doc);
      renderDoc();
    } catch (err) {
      show($('#progress'), false);
      fail(err.message || 'Something went wrong. Please try again.');
      show($('#empty'), true);
    } finally {
      state.busy = false;
      $('#extract').disabled = !state.source;
    }
  }

  function normalise(doc) {
    const d = doc && typeof doc === 'object' ? doc : {};
    d.supplier = d.supplier || {};
    d.customer = d.customer || {};
    d.line_items = Array.isArray(d.line_items) ? d.line_items : [];
    return d;
  }

  function fail(message) {
    const el = $('#error');
    el.textContent = message;
    show(el, true);
  }

  // ---------------------------------------------------------------- review form
  function renderDoc() {
    const d = state.doc;
    show($('#form'), true);
    const meta = $('#doc-meta');
    meta.innerHTML = '';
    for (const text of [d.document_type, d.language && `Language: ${d.language}`, d.notes && `Note: ${d.notes}`].filter(Boolean)) {
      const span = document.createElement('span');
      span.textContent = text;
      meta.append(span);
    }
    for (const input of document.querySelectorAll('#form [data-path]')) {
      const v = getPath(d, input.dataset.path);
      const isMoney = input.hasAttribute('data-num') && input.dataset.path !== 'tax_rate';
      input.value = v == null ? '' : isMoney && typeof v === 'number' ? v.toFixed(2) : String(v);
    }
    renderLines();
    renderChecks();
  }

  function renderLines() {
    const body = $('#lines');
    body.innerHTML = '';
    state.doc.line_items.forEach((l, i) => {
      const tr = document.createElement('tr');
      tr.dataset.index = String(i);
      const cells = [
        ['description', l.description, false],
        ['quantity', l.quantity, true],
        ['unit_price', l.unit_price, true],
        ['amount', l.amount, true],
      ];
      for (const [key, value, numeric] of cells) {
        const td = document.createElement('td');
        if (numeric) td.className = 'n';
        const input = document.createElement('input');
        input.value = value == null ? '' : (key === 'unit_price' || key === 'amount') && typeof value === 'number' ? value.toFixed(2) : String(value);
        input.setAttribute('aria-label', `Line ${i + 1} ${key.replace('_', ' ')}`);
        if (numeric) {
          input.className = 'num';
          input.inputMode = 'decimal';
        }
        input.addEventListener('input', () => {
          state.doc.line_items[i][key] = numeric ? parseNumber(input.value) : input.value;
          renderChecks();
        });
        td.append(input);
        tr.append(td);
      }
      const td = document.createElement('td');
      const rm = document.createElement('button');
      rm.type = 'button';
      rm.className = 'rm';
      rm.textContent = '×';
      rm.setAttribute('aria-label', `Remove line ${i + 1}`);
      rm.addEventListener('click', () => {
        state.doc.line_items.splice(i, 1);
        renderLines();
        renderChecks();
      });
      td.append(rm);
      tr.append(td);
      body.append(tr);
    });
  }

  function renderChecks() {
    const checks = runChecks(state.doc, state.history);
    const list = $('#checks');
    list.innerHTML = '';
    for (const c of checks) {
      const li = document.createElement('li');
      li.className = c.level;
      li.textContent = c.text;
      list.append(li);
    }
    const badFields = new Set(checks.filter(c => c.level !== 'ok').map(c => c.field));
    for (const input of document.querySelectorAll('#form [data-path]')) input.classList.toggle('bad', badFields.has(input.dataset.path));
    for (const tr of document.querySelectorAll('#lines tr')) tr.classList.toggle('bad', badFields.has(`line_items.${tr.dataset.index}`));
    return checks;
  }

  // ---------------------------------------------------------------- actions
  function approve() {
    if (!state.doc) return;
    const checks = renderChecks();
    const level = checks.some(c => c.level === 'error') ? 'error' : checks.some(c => c.level === 'warn') ? 'warn' : 'ok';
    if (level === 'error' && !confirm('Some checks failed. Save it anyway, marked for review?')) return;
    state.history.unshift({ ...clone(state.doc), approved_at: new Date().toISOString(), check_level: level });
    state.history = state.history.slice(0, 50);
    saveHistory();
    renderHistory();
    renderChecks();
    toast(level === 'ok' ? 'Saved. In a real setup this goes to your accounts.' : 'Saved and marked for review.');
  }

  function download(name, text, type) {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const fileName = d => `${(d.supplier?.name || 'document').replace(/[^\w-]+/g, '-')}-${(d.invoice_number || 'unnumbered').replace(/[^\w-]+/g, '-')}`.toLowerCase();

  function renderHistory() {
    const body = $('#history');
    body.innerHTML = '';
    for (const h of state.history) {
      const tr = document.createElement('tr');
      const cells = [h.supplier?.name || '—', h.invoice_number || '—', h.issue_date || '—', money(h.total, h.currency)];
      cells.forEach((text, i) => {
        const td = document.createElement('td');
        if (i === 3) td.className = 'n';
        td.textContent = text;
        tr.append(td);
      });
      const td = document.createElement('td');
      const pill = document.createElement('span');
      pill.className = `pill ${h.check_level}`;
      pill.textContent = h.check_level === 'ok' ? 'Passed' : h.check_level === 'warn' ? 'Warning' : 'Review';
      td.append(pill);
      tr.append(td);
      body.append(tr);
    }
    show($('#history-empty'), !state.history.length);
  }

  // ---------------------------------------------------------------- wiring
  $('#extract').addEventListener('click', extract);
  $('#file').addEventListener('change', e => pickFile(e.target.files[0]));
  const drop = $('#drop');
  drop.addEventListener('dragover', e => {
    e.preventDefault();
    drop.classList.add('over');
  });
  drop.addEventListener('dragleave', () => drop.classList.remove('over'));
  drop.addEventListener('drop', e => {
    e.preventDefault();
    drop.classList.remove('over');
    pickFile(e.dataTransfer.files[0]);
  });
  for (const input of document.querySelectorAll('#form [data-path]')) {
    input.addEventListener('input', () => {
      if (!state.doc) return;
      setPath(state.doc, input.dataset.path, input.hasAttribute('data-num') ? parseNumber(input.value) : input.value.trim() || null);
      renderChecks();
    });
  }
  $('#add-line').addEventListener('click', () => {
    if (!state.doc) return;
    state.doc.line_items.push({ description: '', quantity: 1, unit_price: null, amount: null });
    renderLines();
    renderChecks();
  });
  $('#approve').addEventListener('click', approve);
  $('#csv').addEventListener('click', () => state.doc && download(`${fileName(state.doc)}.csv`, toCSV(state.doc), 'text/csv;charset=utf-8'));
  $('#json').addEventListener('click', async () => {
    if (!state.doc) return;
    const text = JSON.stringify(state.doc, null, 2);
    try {
      await navigator.clipboard.writeText(text);
      toast('JSON copied.');
    } catch {
      download(`${fileName(state.doc)}.json`, text, 'application/json');
    }
  });
  $('#clear').addEventListener('click', () => {
    state.history = [];
    saveHistory();
    renderHistory();
    if (state.doc) renderChecks();
  });
  $('#form').addEventListener('submit', e => e.preventDefault());

  renderSamples();
  renderHistory();
  renderMode();
  detectLive().then(live => {
    state.live = live;
    renderMode();
  });
})();
