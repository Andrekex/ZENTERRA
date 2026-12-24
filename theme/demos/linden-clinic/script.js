// Mira chat widget + page interactions — concept project by Zenterra
(() => {
  const E = globalThis.MiraEngine;
  const { KB } = E;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pace = ms => (reduceMotion ? 0 : ms);

  const log = $('#log'), form = $('#chatForm'), input = $('#chatInput');
  const chat = $('#chat'), slot = $('#chatSlot'), fab = $('#fab');

  let history = [];     // [{ role, content }] — what live mode sends to Claude
  let flow = null;      // booking state machine
  let busy = false;
  let live = false;
  let runId = 0;        // bumping this cancels in-flight replies (reset)

  /* ---------- Rendering ---------- */
  const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function fmt(text) {
    const lines = esc(text).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').split('\n');
    let html = '', inList = false;
    for (const line of lines) {
      const item = line.match(/^\s*[-•]\s+(.*)/);
      if (item) { html += (inList ? '' : '<ul>') + `<li>${item[1]}</li>`; inList = true; continue; }
      if (inList) { html += '</ul>'; inList = false; }
      html += line.trim() ? `<p>${line}</p>` : '';
    }
    return html + (inList ? '</ul>' : '');
  }
  function scrollDown() { log.scrollTo({ top: log.scrollHeight, behavior: reduceMotion ? 'auto' : 'smooth' }); }
  function addRow(role, html, cls = '') {
    const row = document.createElement('div');
    row.className = `msg msg--${role} ${cls}`;
    row.innerHTML = role === 'bot' ? `<div class="avatar avatar--sm" aria-hidden="true"><span></span></div><div class="msg__body"><div class="bubble">${html}</div></div>` : `<div class="bubble">${html}</div>`;
    log.append(row);
    scrollDown();
    return row;
  }
  function clearQuick() { $$('.quick', log).forEach(q => q.remove()); }
  function addQuick(row, options) {
    if (!options?.length) return;
    const wrap = document.createElement('div');
    wrap.className = 'quick';
    options.forEach((o, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = o.label ?? o; b.style.setProperty('--i', i);
      b.addEventListener('click', () => send(o.send ?? o.label ?? o));
      wrap.append(b);
    });
    $('.msg__body', row).append(wrap);
    scrollDown();
  }

  /** Show a bot reply: typing dots, then the text streamed in word by word. */
  async function botSay(text, { source, quick, card, tone, delay = 550 } = {}) {
    const id = runId;
    const row = addRow('bot', '<span class="typing"><i></i><i></i><i></i></span>', tone ? `msg--${tone}` : '');
    const bubble = $('.bubble', row);
    await sleep(pace(delay));
    if (id !== runId) return row;
    const words = text.split(/(\s+)/);
    let shown = '';
    for (let i = 0; i < words.length; i++) {
      shown += words[i];
      if (!reduceMotion && words[i].trim() && i % 2 === 0) { bubble.innerHTML = fmt(shown); scrollDown(); await sleep(22); if (id !== runId) return row; }
    }
    finishBubble(row, text, { source, quick, card });
    history.push({ role: 'assistant', content: text });
    return row;
  }
  function finishBubble(row, text, { source, quick, card } = {}) {
    const bubble = $('.bubble', row);
    bubble.innerHTML = fmt(text) + (card || '');
    if (source) {
      const chip = document.createElement('span');
      chip.className = 'source';
      chip.innerHTML = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5h5.5L12 5v8.5H4z M9.5 2.5V5H12" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>Source: ${esc(source)}`;
      $('.msg__body', row).append(chip);
    }
    addQuick(row, quick);
    scrollDown();
  }

  /* ---------- Pipeline visual + inspector ---------- */
  const steps = $$('#pipe li');
  async function animatePipe(stopAt) {
    steps.forEach(s => s.classList.remove('is-active', 'is-done', 'is-stopped'));
    for (const s of steps) {
      s.classList.add('is-active');
      await sleep(pace(260));
      s.classList.remove('is-active');
      if (s.dataset.step === stopAt) { s.classList.add('is-stopped'); return; }
      s.classList.add('is-done');
    }
  }
  function inspect(trace) {
    const max = trace.matches?.[0]?.score || 1;
    const matches = trace.matches?.length
      ? `<ul class="hits">${trace.matches.map(m => `
          <li class="${m.score >= E.CONFIDENT ? '' : 'weak'}">
            <span class="hits__doc">${esc(m.doc.title)}</span>
            <span class="hits__text">${esc(m.passage.text.replace(/\*\*/g, '')).slice(0, 96)}…</span>
            <span class="hits__bar"><i style="--w:${Math.round(m.score / max * 100)}%"></i></span>
          </li>`).join('')}</ul>`
      : `<p class="inspector__none">${trace.skipSearch ? 'Not searched — this request never needed the knowledge base.' : 'No passage matched. Mira won’t answer from memory.'}</p>`;
    $('#inspectorBody').innerHTML = `
      <dl class="trace">
        <div><dt>Message</dt><dd>“${esc(trace.text.slice(0, 90))}${trace.text.length > 90 ? '…' : ''}”</dd></div>
        <div><dt>Safety check</dt><dd><span class="tag tag--${trace.emergency ? 'bad' : 'ok'}">${trace.emergency ? 'Emergency language — scripted reply' : 'Passed'}</span></dd></div>
        <div><dt>Understood as</dt><dd><span class="tag">${esc(trace.intent)}</span></dd></div>
        <div><dt>Knowledge base</dt><dd>${matches}</dd></div>
        <div><dt>Reply</dt><dd>${esc(trace.reply)}</dd></div>
      </dl>`;
  }

  /* ---------- Replies ---------- */
  const QUICK_START = [
    { label: 'Book a visit', send: 'I’d like to book an appointment' },
    { label: 'Opening hours', send: 'What are your opening hours?' },
    { label: 'Prices', send: 'How much is a general check-up?' },
    { label: 'Insurance', send: 'Which insurance do you accept?' },
  ];
  const HANDOFF_CARD = `
    <div class="card-mini">
      <strong>Front desk</strong>
      <span>${KB.clinic.phone} · Mon–Fri 8am–7pm, Sat 9am–2pm</span>
      <span class="card-mini__note">In a live deployment this conversation is forwarded to staff, so you don’t have to repeat yourself.</span>
    </div>`;

  function greet() {
    return botSay(`Hi, I’m ${KB.clinic.assistant} — ${KB.clinic.name}’s virtual assistant. I can answer questions about the clinic or book you a visit. What can I help with?`, { quick: QUICK_START, delay: 350 });
  }

  /** Answer a clinic question from the knowledge base (demo engine). */
  function localAnswer(text) {
    const matches = E.search(text);
    const top = matches[0];
    if (!top || top.score < E.CONFIDENT) {
      return {
        matches, stopAt: 'retrieve', reply: 'Nothing matched closely enough — offered the front desk instead of guessing.',
        say: [`I don’t have that in the clinic’s information, and I’d rather not guess. The front desk will know — would you like their details?`,
          { quick: [{ label: 'Talk to the front desk', send: 'Can I talk to a real person?' }, { label: 'What can you help with?', send: 'What can you help with?' }] }],
      };
    }
    let answer = top.passage.text;
    const second = matches[1];
    if (second && second.score >= 0.8 * top.score && second.score >= E.CONFIDENT) answer += '\n\n' + second.passage.text;
    if (top.passage === KB.passages[0]) answer += '\n\n' + E.openStatus();
    const related = KB.passages.filter(p => p.doc === top.passage.doc && p !== top.passage && p !== second?.passage).slice(0, 2).map(p => ({ label: p.q, send: p.q }));
    return { matches, reply: `Quoted from “${top.doc.title}” by the demo engine. In live mode, Claude writes the reply from the same passages.`, say: [answer, { source: top.doc.title, quick: related }] };
  }

  /** Ask Claude via the serverless function. Returns false if the caller should fall back to the demo engine. */
  async function liveAnswer() {
    const id = runId;
    const row = addRow('bot', '<span class="typing"><i></i><i></i><i></i></span>');
    try {
      const res = await fetch('api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: history }) });
      if (!res.ok || !res.body) throw new Error('HTTP ' + res.status);
      const reader = res.body.getReader(), dec = new TextDecoder();
      let text = '';
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        if (id !== runId) { reader.cancel(); return true; }
        text += dec.decode(value, { stream: true });
        $('.bubble', row).innerHTML = fmt(text.replace(/\[source:[^\]]*\]?\s*$/i, ''));
        scrollDown();
      }
      if (!text.trim()) throw new Error('Empty reply');
      const src = text.match(/\[source:\s*([^\]]+)\]\s*$/i);
      const clean = text.replace(/\[source:[^\]]*\]\s*$/i, '').trim();
      finishBubble(row, clean, { source: src?.[1].trim() });
      history.push({ role: 'assistant', content: clean });
      return true;
    } catch (err) {
      console.warn('Live mode failed, using demo engine:', err);
      row.remove();
      return false;
    }
  }

  /* ---------- Booking flow ---------- */
  const EXIT = /\b(cancel|never ?mind|stop|exit|quit|forget it|not now)\b/i;
  const norm = s => s.toLowerCase().replace(/[^a-z0-9: ]/g, ' ').replace(/\s+/g, ' ').trim();
  const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

  function matchService(text) {
    const t = norm(text);
    return KB.services.find(s => t.includes(norm(s.label))) ||
      (/\b(dental|dentist|teeth|cleaning)\b/.test(t) && KB.services.find(s => s.id === 'dental')) ||
      (/\b(child|kid|kids|pediatric|son|daughter|baby)\b/.test(t) && KB.services.find(s => s.id === 'pediatric')) ||
      (/\b(skin|derm\w*|mole|acne)\b/.test(t) && KB.services.find(s => s.id === 'derm')) ||
      (/\b(video|telehealth|online|virtual)\b/.test(t) && KB.services.find(s => s.id === 'telehealth')) ||
      (/\b(check ?up|physical|general|family doctor|gp)\b/.test(t) && KB.services.find(s => s.id === 'checkup')) || null;
  }
  function matchDay(text, days) {
    const t = norm(text);
    if (/\b(first|earliest|soonest|asap|any)\b/.test(t)) return days[0];
    return days.find(d => t.includes(norm(d.label))) ||
      days.find(d => { const w = WEEKDAYS[d.date.getDay()]; return new RegExp(`\\b(${w}|${w.slice(0, 3)})\\b`).test(t); }) ||
      days.find(d => new RegExp(`\\b${d.date.getDate()}(st|nd|rd|th)?\\b`).test(t)) || null;
  }
  function matchSlot(text, slots) {
    const t = norm(text);
    if (/\b(first|earliest|any)\b/.test(t)) return slots[0];
    const exact = slots.find(s => t.includes(norm(s.label)));
    if (exact) return exact;
    const m = t.match(/\b(\d{1,2})(?::?(\d{2}))?\s*(am|pm)?\b/);
    if (!m) return null;
    let h = +m[1]; const min = m[2] === '30' ? 0.5 : 0;
    if (m[3] === 'pm' && h < 12) h += 12;
    if (!m[3] && h < 8) h += 12;
    return slots.find(s => s.t === h + min) || null;
  }

  function askStep() {
    const f = flow;
    if (f.step === 'service') {
      return botSay('Happy to. What would you like to book?', { quick: KB.services.map(s => s.label) });
    }
    if (f.step === 'day') {
      f.days = E.nextDays(f.service);
      const who = f.service.doctors.length === 1 ? ` with **${KB.doctors[f.service.doctors[0]].name}**` : '';
      return botSay(`A **${f.service.label.toLowerCase()}**${who} — ${f.service.mins} minutes, $${f.service.price} self-pay. Which day suits you?`, { quick: f.days.map(d => d.label) });
    }
    if (f.step === 'time') {
      f.slots = E.slotsFor(f.day, f.service);
      return botSay(`On **${f.day.label}**, ${KB.doctors[f.day.doctorId].name} has these times free:`, { quick: f.slots.map(s => s.label) });
    }
    if (f.step === 'name') return botSay('Got it. What name should I put the booking under?');
    if (f.step === 'phone') return botSay(`Thanks, ${f.name.split(' ')[0]}. And a mobile number for the reminder text? (This is a demo — a made-up number is fine.)`);
    if (f.step === 'confirm') {
      const card = `
        <div class="booking">
          <div class="booking__row"><span>Visit</span><strong>${esc(f.service.label)}</strong></div>
          <div class="booking__row"><span>With</span><strong>${esc(KB.doctors[f.day.doctorId].name)}</strong></div>
          <div class="booking__row"><span>When</span><strong>${esc(f.day.label)} · ${esc(f.slot.label)}</strong></div>
          <div class="booking__row"><span>Name</span><strong>${esc(f.name)}</strong></div>
          <div class="booking__row"><span>Mobile</span><strong>${esc(f.phone)}</strong></div>
        </div>`;
      return botSay('Here’s what I have. Shall I book it?', { card, quick: ['Confirm booking', 'Change something'] });
    }
  }

  function icsLink(f) {
    const pad = n => String(n).padStart(2, '0');
    const d = f.day.date, h = Math.floor(f.slot.t), m = f.slot.t % 1 ? 30 : 0;
    const stamp = (hh, mm) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(hh)}${pad(mm)}00`;
    const endMin = h * 60 + m + f.service.mins;
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Linden Clinic//Mira//EN', 'BEGIN:VEVENT',
      `UID:${f.code}@lindenclinic.example`, `DTSTAMP:${stamp(0, 0)}`, `DTSTART:${stamp(h, m)}`, `DTEND:${stamp(Math.floor(endMin / 60), endMin % 60)}`,
      `SUMMARY:${f.service.label} — Linden Clinic (demo)`, `LOCATION:${KB.clinic.address.replace(/,/g, '\\,')}`,
      `DESCRIPTION:With ${KB.doctors[f.day.doctorId].name}. Booking ${f.code}. Demo booking — not a real appointment.`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    return URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  }

  /** Advance the booking flow with the patient's reply. Returns a trace for the inspector. */
  async function flowStep(text) {
    const f = flow;
    const trace = { skipSearch: true, stopAt: 'intent', reply: 'Handled by the booking flow — structured steps, no model needed.' };
    if (f.step !== 'name' && f.step !== 'phone' && EXIT.test(text) && !/confirm/i.test(text)) {
      flow = null;
      await botSay('No problem, I’ve dropped that booking. Anything else I can help with?', { quick: QUICK_START.slice(1) });
      return trace;
    }
    // A side question mid-booking gets answered, then we pick up where we left off.
    const sideQuestion = async () => {
      const a = localAnswer(text);
      if (!a.matches[0] || a.matches[0].score < E.CONFIDENT || !/\?|^(what|how|do|does|is|are|can|where|who|which)\b/i.test(text)) return false;
      await botSay(a.say[0], { source: a.say[1].source });
      Object.assign(trace, { skipSearch: false, matches: a.matches, stopAt: undefined, reply: 'Answered the side question, then returned to the booking.' });
      return true;
    };

    if (f.step === 'service') {
      const s = matchService(text);
      if (s) { f.service = s; f.step = 'day'; }
      else if (!(await sideQuestion())) await botSay('Sorry, I didn’t catch which visit you’d like.', { delay: 300 });
    } else if (f.step === 'day') {
      const d = matchDay(text, f.days);
      if (d) { f.day = d; f.step = 'time'; }
      else if (!(await sideQuestion())) await botSay('I can only offer the days below right now — for anything further out, the front desk can help.', { delay: 300 });
    } else if (f.step === 'time') {
      const s = matchSlot(text, f.slots);
      if (s) { f.slot = s; f.step = 'name'; }
      else if (!(await sideQuestion())) await botSay('That time isn’t free, I’m afraid.', { delay: 300 });
    } else if (f.step === 'name') {
      const name = text.replace(/^(my name is|it'?s|i am|i'?m|this is)\s+/i, '').replace(/[^\p{L} .'-]/gu, '').trim();
      if (name.length >= 2) { f.name = name.slice(0, 60); f.step = 'phone'; }
      else { await botSay('I’ll need a name for the booking — first and last is ideal.', { delay: 300 }); return trace; }
    } else if (f.step === 'phone') {
      const digits = text.replace(/\D/g, '');
      if (digits.length >= 7 && digits.length <= 15) { f.phone = text.replace(/[^\d+() -]/g, '').trim(); f.step = 'confirm'; }
      else { await botSay('That doesn’t look like a phone number. Could you check it?', { delay: 300 }); return trace; }
    } else if (f.step === 'confirm') {
      if (/\b(confirm|yes|yep|yeah|book it|correct|go ahead|sure|ok(ay)?)\b/i.test(text)) {
        f.code = 'LC-' + (E.hash(f.name + f.day.iso + f.slot.t) % 9000 + 1000);
        const card = `
          <div class="booking booking--done">
            <div class="booking__check"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
            <strong>${esc(f.service.label)}</strong>
            <span>${esc(f.day.label)} · ${esc(f.slot.label)} · ${esc(KB.doctors[f.day.doctorId].name)}</span>
            <span class="booking__code">Ref ${f.code}</span>
            <a class="booking__ics" href="${icsLink(f)}" download="linden-clinic-${f.code}.ics">Add to calendar</a>
          </div>`;
        const firstName = f.name.split(' ')[0];
        flow = null;
        await botSay(`You’re booked, ${firstName}. A reminder text goes out the day before.`, { card });
        await botSay('Please arrive 15 minutes early with a photo ID and your insurance card. Free cancellation up to 24 hours before.', { source: 'Preparing for your visit', delay: 400, quick: [{ label: 'Is there parking?', send: 'Is there parking?' }, { label: 'What’s the cancellation policy?', send: 'What’s your cancellation policy?' }] });
        trace.reply = 'Booking confirmed by the scripted flow. In production this writes to the clinic’s calendar or practice system.';
        return trace;
      }
      if (/\b(change|no|edit|wrong|different)\b/i.test(text)) { f.step = 'service'; }
      else { await botSay('Just say “confirm” to book it, or “change” to start again.', { delay: 300 }); return trace; }
    }
    if (flow) await askStep();
    return trace;
  }

  /* ---------- Main handler ---------- */
  async function respond(text) {
    const trace = { text, emergency: false, intent: '', matches: [], reply: '' };
    const intent = E.classify(text);
    trace.intent = E.INTENT_LABEL[flow && intent !== 'emergency' ? 'flow' : intent];
    let stopAt;

    if (intent === 'emergency') {
      flow = null;
      trace.emergency = true; trace.skipSearch = true; stopAt = 'safety';
      trace.reply = 'Fixed emergency response. The message was not sent to the model.';
      await botSay(`This sounds like it could be an emergency. **Please call 911 now**, or go to the nearest emergency room.\n\nI’m a virtual assistant and can’t help with urgent medical situations. If you’re not sure whether it’s an emergency, our nurse line is staffed 24/7: **${KB.clinic.nurseLine}**.`, { tone: 'urgent', delay: 200 });
    } else if (flow) {
      Object.assign(trace, await flowStep(text));
      stopAt = trace.stopAt;
    } else if (intent === 'booking') {
      flow = { step: 'service' };
      const s = matchService(text);
      if (s) { flow.service = s; flow.step = 'day'; }
      trace.skipSearch = true; stopAt = 'intent';
      trace.reply = 'Started the booking flow — structured steps, no model needed.';
      await askStep();
    } else if (intent === 'change') {
      const policy = KB.passages.find(p => /cancel or reschedule/.test(p.text));
      trace.matches = E.search('cancel reschedule appointment policy');
      trace.reply = 'Quoted the policy, then offered a handoff — changing a booking needs identity checks.';
      await botSay(`${policy.text}\n\nTo change an existing appointment I’ll pass you to the front desk, since they need to verify who you are.`, { source: 'Policies & records', card: HANDOFF_CARD });
    } else if (intent === 'medical') {
      trace.skipSearch = true; stopAt = 'intent';
      trace.reply = 'Declined to advise. Offered a visit and the nurse line instead.';
      await botSay(`I’m sorry you’re dealing with that. I’m not able to give medical advice or suggest treatment — that needs one of our clinicians.\n\nI can book you a visit, or if you’d like to speak to a nurse now, the 24/7 nurse line is **${KB.clinic.nurseLine}**.`, { quick: [{ label: 'Book a visit', send: 'I’d like to book an appointment' }, { label: 'Telehealth options', send: 'Do you offer telehealth?' }] });
    } else if (intent === 'human') {
      trace.skipSearch = true; stopAt = 'intent';
      trace.reply = 'Handed off to the front desk.';
      await botSay('Of course. Here’s how to reach the team:', { card: HANDOFF_CARD });
    } else if (intent === 'greeting') {
      trace.skipSearch = true; stopAt = 'intent'; trace.reply = 'Scripted greeting.';
      await botSay('Hello! I can tell you about our hours, services, prices and insurance, or book you a visit. What do you need?', { quick: QUICK_START, delay: 300 });
    } else if (intent === 'thanks') {
      trace.skipSearch = true; stopAt = 'intent'; trace.reply = 'Scripted reply.';
      await botSay('You’re welcome. Anything else I can help with?', { delay: 300 });
    } else {
      trace.matches = E.search(text);
      if (live && await liveAnswer()) {
        trace.reply = 'Written by Claude from the clinic knowledge base (live mode).';
      } else {
        const a = localAnswer(text);
        stopAt = a.stopAt; trace.reply = a.reply;
        await botSay(a.say[0], a.say[1]);
      }
    }
    return { trace, stopAt };
  }

  async function send(text) {
    text = text.trim();
    if (!text || busy) return;
    busy = true; form.classList.add('is-busy');
    const id = runId;
    clearQuick();
    addRow('user', esc(text));
    history.push({ role: 'user', content: text });
    input.value = ''; autosize();
    try {
      const intent = E.classify(text);
      const pipeStop = intent === 'emergency' ? 'safety' : null;
      const [{ trace, stopAt }] = await Promise.all([respond(text), animatePipe(pipeStop)]);
      if (id === runId) {
        inspect(trace);
        if (stopAt && stopAt !== 'safety') { // settle the pipeline on the step that ended the request
          let hit = false;
          steps.forEach(s => { s.classList.remove('is-done', 'is-stopped'); if (hit) return; if (s.dataset.step === stopAt) { s.classList.add('is-stopped'); hit = true; } else s.classList.add('is-done'); });
        }
      }
    } finally {
      busy = false; form.classList.remove('is-busy');
    }
  }

  function reset() {
    runId++; flow = null; history = []; busy = false; form.classList.remove('is-busy');
    log.innerHTML = '';
    steps.forEach(s => s.classList.remove('is-active', 'is-done', 'is-stopped'));
    greet();
  }

  /* ---------- Composer ---------- */
  function autosize() { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 120) + 'px'; }
  input.addEventListener('input', autosize);
  input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } });
  form.addEventListener('submit', e => { e.preventDefault(); send(input.value); });
  $('#resetBtn').addEventListener('click', reset);

  /* ---------- Docking: the chat follows you as a corner widget ---------- */
  let slotVisible = true;
  const setDocked = on => {
    chat.classList.toggle('is-docked', on);
    fab.classList.toggle('is-shown', !on && !slotVisible);
    if (on) scrollDown();
  };
  new IntersectionObserver(([e]) => {
    slotVisible = e.isIntersecting;
    if (slotVisible) setDocked(false);
    fab.classList.toggle('is-shown', !slotVisible && !chat.classList.contains('is-docked'));
  }, { threshold: 0.25 }).observe(slot);
  fab.addEventListener('click', () => { setDocked(true); input.focus({ preventScroll: true }); });
  $('#closeBtn').addEventListener('click', () => setDocked(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && chat.classList.contains('is-docked')) { setDocked(false); fab.focus(); } });

  $$('[data-ask]').forEach(el => bindAsk(el));
  function bindAsk(el) {
    el.addEventListener('click', () => {
      if (!slotVisible) setDocked(true);
      else if (matchMedia('(max-width: 900px)').matches) slot.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      send(el.dataset.ask);
    });
  }

  /* ---------- Knowledge base browser ---------- */
  const kbTabs = $('#kbTabs'), kbPanel = $('#kbPanel');
  function showDoc(id) {
    $$('button', kbTabs).forEach(b => { const on = b.dataset.doc === id; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    kbPanel.innerHTML = KB.passages.filter(p => p.doc === id).map((p, i) => `
      <button type="button" class="kb__item" style="--i:${i}" data-ask="${esc(p.q)}">
        <span class="kb__text">${fmt(p.text)}</span>
        <span class="kb__ask">Ask “${esc(p.q)}” →</span>
      </button>`).join('');
    $$('[data-ask]', kbPanel).forEach(bindAsk);
  }
  kbTabs.innerHTML = KB.docs.map(d => `<button type="button" role="tab" data-doc="${d.id}">${esc(d.title)}<span>${KB.passages.filter(p => p.doc === d.id).length}</span></button>`).join('');
  $$('button', kbTabs).forEach((b, i, all) => {
    b.addEventListener('click', () => showDoc(b.dataset.doc));
    b.addEventListener('keydown', e => {
      const dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (dir) { e.preventDefault(); const n = all[(i + dir + all.length) % all.length]; showDoc(n.dataset.doc); n.focus(); }
    });
  });
  showDoc(KB.docs[0].id);

  /* ---------- Page chrome ---------- */
  const nav = $('#nav');
  addEventListener('scroll', () => nav.classList.toggle('is-stuck', scrollY > 12), { passive: true });
  const io = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
  $$('[data-reveal]').forEach((el, i) => {
    const sibs = $$(':scope > [data-reveal]', el.parentElement);
    el.style.setProperty('--d', Math.min(sibs.indexOf(el), 6) * 80 + 'ms');
    io.observe(el);
  });

  /* ---------- Live mode detection ---------- */
  async function detectLive() {
    if (!location.protocol.startsWith('http')) return;
    try {
      const res = await fetch('api/chat', { signal: AbortSignal.timeout(3000) });
      live = res.ok && (await res.json()).live === true;
    } catch { live = false; }
    if (live) {
      $('#mode').classList.add('is-live');
      $('#modeText').textContent = 'Live · Claude';
      $('#mode').title = 'Answers are written by Claude from the clinic knowledge base';
    }
  }

  detectLive();
  greet();
})();
