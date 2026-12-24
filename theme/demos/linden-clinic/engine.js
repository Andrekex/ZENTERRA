// Mira's demo engine: safety rules, intent detection and knowledge-base search.
// Runs entirely in the browser, so the demo works without a server or API key.
// In live mode the same safety rules and booking flow run first; Claude writes the answers.
(() => {
  const KB = globalThis.CLINIC_KB;

  const STOP = new Set(('a an the is are am was were be been do does did you your yours we our us i me my mine it its of to in on at for with and or ' +
    'can could would will shall should may might have has had there this that these those what which whom how if any some about from by as ' +
    'please tell know want need like get got give also just so than then them they their here s t m re ve ll d not no yes hi hello hey ' +
    'offer offers provide accept accepts take takes').split(' '));

  // Patient wording → knowledge-base wording
  const SYN = {
    cost: 'price', costs: 'price', pricing: 'price', prices: 'price', charge: 'price', charges: 'price', expensive: 'price', rate: 'price', rates: 'price',
    open: 'hours', opening: 'hours', closing: 'hours', close: 'hours',
    dont: 'without', uninsured: 'without',
    located: 'location', address: 'location', directions: 'location',
    dentist: 'dental', teeth: 'dental', tooth: 'dental',
    kid: 'child', kids: 'child', children: 'child', baby: 'child', son: 'child', daughter: 'child', pediatrician: 'pediatric', paediatric: 'pediatric',
    physical: 'check-up', checkup: 'check-up', exam: 'check-up',
    skin: 'dermatology', dermatologist: 'dermatology', mole: 'dermatology', acne: 'dermatology',
    insured: 'insurance', coverage: 'insurance', covered: 'insurance', cover: 'insurance', plan: 'insurance',
    video: 'telehealth', online: 'telehealth', virtual: 'telehealth',
    doctors: 'doctor', physician: 'doctor', gp: 'doctor',
    refills: 'refill', medication: 'prescription', meds: 'prescription',
    cancellation: 'cancel', rescheduling: 'reschedule',
    bloodwork: 'blood', labs: 'lab',
    vaccine: 'vaccination', vaccines: 'vaccination', shot: 'vaccination', shots: 'vaccination',
    car: 'parking', park: 'parking',
    espanol: 'spanish', 'español': 'spanish',
    wheelchair: 'accessible', accessibility: 'accessible',
    walkin: 'walk-in', 'walk-ins': 'walk-in', walkins: 'walk-in',
    fasting: 'fast', eat: 'fast',
    pay: 'payment', paying: 'payment',
  };

  const stem = w => (w.length > 4 ? w.replace(/(ies)$/, 'y').replace(/(ing|ed|es|s)$/, '') : w);
  function tokens(text) {
    return text.toLowerCase().normalize('NFKD').replace(/[’']/g, '').replace(/[^a-z0-9ñ\- ]+/g, ' ').split(/\s+/)
      .filter(w => w && !STOP.has(w))
      .map(w => stem(SYN[w] || w));
  }

  // --- Index
  const index = KB.passages.map((p, i) => ({ i, p, k: new Set(tokens(p.k)), t: new Set(tokens(p.text.replace(/\*\*/g, ''))) }));
  const df = new Map();
  for (const e of index) for (const w of new Set([...e.k, ...e.t])) df.set(w, (df.get(w) || 0) + 1);
  const idf = w => Math.log(1 + index.length / (df.get(w) || index.length));

  /** Rank passages for a query. Returns [{ passage, doc, score }] best first. */
  function search(query, limit = 3) {
    const q = [...new Set(tokens(query))];
    const scored = index.map(e => {
      let score = 0;
      for (const w of q) score += idf(w) * (e.k.has(w) ? 2.2 : e.t.has(w) ? 1 : 0);
      return { passage: e.p, doc: KB.docs.find(d => d.id === e.p.doc), score };
    }).filter(r => r.score > 0).sort((a, b) => b.score - a.score);
    return scored.slice(0, limit);
  }
  const CONFIDENT = 3.5; // below this we'd rather hand off than guess

  // --- Rules that run before anything else
  const EMERGENCY = /\b(chest pain|heart attack|can(no|')?t breathe|cannot breathe|(trouble|difficulty|struggling) breathing|not breathing|stroke|face (is )?droop|unconscious|passed out|seizure|overdos|suicid|kill myself|end my life|hurt myself|severe bleeding|bleeding (heavily|a lot|badly)|won'?t stop bleeding|anaphyla|allergic reaction.*(throat|breath)|choking|coughing (up )?blood)/i;
  const MEDICAL = /\b(symptoms?|pain|painful|hurts?|hurting|aches?|aching|fever|rash|cough(ing)?|dizzy|dizziness|nausea|vomit(ing)?|bleed(ing)?|swollen|swelling|infect(ed|ion)|diagnos\w*|headache|migraine|sore throat|itch(y|ing)?|lump|what (should|can|do) i take|should i take|medicine for|which (medicine|medication|cream|pill)|what (cream|medicine|medication|pill)|dos(e|age)|antibiotics?|ibuprofen|paracetamol|tylenol|is (it|this) (normal|serious)|do i have)\b/i;
  const BOOK = /\b(book|booking|appointment|appt|schedule|see (a|the|my) (doctor|dentist|dermatologist|pediatrician)|make a visit|sign me up)\b/i;
  const CHANGE = /\b(cancel|reschedul\w*|move|change|postpone)\b.*\b(appointment|booking|visit|appt|slot)\b|\b(appointment|booking|visit)\b.*\b(cancel|reschedul\w*|postpone)\b/i;
  const HUMAN = /\b(human|real person|a person|someone|somebody|receptionist|operator|agent|representative|staff member|speak (to|with)|talk (to|with)|call me back|complain|complaint)\b/i;
  const GREETING = /^\s*(hi|hello|hey|good (morning|afternoon|evening)|hola|yo)[\s!.,]*$|^\s*((can|could) you )?help( me)?[\s?!.]*$|what can you (do|help)|who are you\b/i;
  const THANKS = /^\s*(thanks?( you)?|thank you( so much)?|thx|ty|great|perfect|ok(ay)?|cool|got it|cheers)[\s!.,]*$/i;
  const POLICY_Q = /\b(policy|fee|how (do|can) i|what happens|charged?)\b/i;

  /** Decide what kind of message this is. Order matters: safety first. */
  function classify(text) {
    if (EMERGENCY.test(text)) return 'emergency';
    if (GREETING.test(text)) return 'greeting';
    if (THANKS.test(text)) return 'thanks';
    if (CHANGE.test(text)) return 'change';
    if (BOOK.test(text) && !POLICY_Q.test(text)) return 'booking';
    if (MEDICAL.test(text)) {
      // "How much is a dermatology consult for a rash?" is still a clinic question.
      const top = search(text, 1)[0];
      if (!/\b(price|cost|much|insurance|cover|hours|open)\b/i.test(text) || !top) return 'medical';
    }
    if (HUMAN.test(text) && !/\b(doctor|dentist|pediatrician|dermatologist)s?\b.*\?/i.test(text)) return 'human';
    return 'question';
  }

  const INTENT_LABEL = {
    emergency: 'Possible emergency', greeting: 'Greeting', thanks: 'Small talk', change: 'Change an appointment',
    booking: 'Book an appointment', medical: 'Medical question', human: 'Wants a person', question: 'Clinic question', flow: 'Booking in progress',
  };

  // --- Clinic clock
  function clinicNow() {
    const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
      timeZone: KB.clinic.timezone, weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
    }).formatToParts(new Date()).map(p => [p.type, p.value]));
    return { day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday), hour: +parts.hour + +parts.minute / 60 };
  }
  const hourLabel = h => `${((h + 11) % 12) + 1}${h < 12 ? 'am' : 'pm'}`;
  function openStatus() {
    const { day, hour } = clinicNow();
    const today = KB.clinic.hours[day];
    if (today && hour >= today[0] && hour < today[1]) return `Right now we’re **open**, until ${hourLabel(today[1])}.`;
    if (today && hour < today[0]) return `We’re closed right now and open today at ${hourLabel(today[0])}.`;
    for (let i = 1; i <= 7; i++) {
      const d = (day + i) % 7, h = KB.clinic.hours[d];
      if (h) return `We’re closed right now and open again ${i === 1 ? 'tomorrow' : 'on ' + ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d]} at ${hourLabel(h[0])}.`;
    }
    return '';
  }

  // --- Appointment slots (deterministic, so the demo is stable within a day)
  function hash(str) { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  /** Next `count` days on which the clinic is open and a doctor for this service works. */
  function nextDays(service, count = 5) {
    const out = [];
    const d = new Date(); d.setHours(12, 0, 0, 0);
    for (let i = 1; out.length < count && i < 30; i++) {
      const day = new Date(d); day.setDate(d.getDate() + i);
      const wd = day.getDay();
      const doctorId = service.doctors.find(id => KB.doctors[id].days.includes(wd));
      if (KB.clinic.hours[wd] && doctorId) out.push({ date: day, iso: iso(day), doctorId, label: day.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) });
    }
    return out;
  }
  function slotsFor(day, service) {
    const [open, close] = KB.clinic.hours[day.date.getDay()];
    const all = [];
    for (let t = open + 1; t <= close - 1; t += 0.5) if (t < 12 || t >= 13) all.push(t);
    const picked = all.filter(t => hash(day.iso + service.id + t) % 3 === 0).slice(0, 6);
    return (picked.length >= 3 ? picked : all.slice(0, 4)).map(t => ({
      t, label: `${((Math.floor(t) + 11) % 12) + 1}:${t % 1 ? '30' : '00'} ${t < 12 ? 'AM' : 'PM'}`,
    }));
  }

  globalThis.MiraEngine = { KB, search, classify, CONFIDENT, INTENT_LABEL, openStatus, nextDays, slotsFor, hash };
})();
