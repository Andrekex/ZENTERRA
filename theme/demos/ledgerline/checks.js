// Ledgerline's checks: plain arithmetic and common sense, run in code on every
// extraction and after every manual edit. The model reads the document; the code
// decides whether the numbers add up. Works in the browser and in Node (tests).
(() => {
  const round2 = n => Math.round(n * 100) / 100;
  const isNum = n => typeof n === 'number' && Number.isFinite(n);
  const fmt = n => (isNum(n) ? n.toFixed(2) : '—');

  /**
   * @param {object} doc   extracted document (see SCHEMA in api/extract.js)
   * @param {object[]} history  previously approved documents, for the duplicate check
   * @returns {{ level: 'ok'|'warn'|'error', field: string, text: string }[]}
   */
  function runChecks(doc, history = []) {
    const out = [];
    const add = (level, field, text) => out.push({ level, field, text });
    if (!doc || typeof doc !== 'object') return [{ level: 'error', field: 'document', text: 'Nothing was extracted.' }];

    // Required fields
    const required = [
      ['supplier.name', doc.supplier?.name, 'Supplier name'],
      ['invoice_number', doc.invoice_number, 'Invoice number'],
      ['issue_date', doc.issue_date, 'Issue date'],
      ['currency', doc.currency, 'Currency'],
      ['total', doc.total, 'Total'],
    ];
    for (const [field, value, label] of required) {
      if (value === null || value === undefined || value === '') add('error', field, `${label} is missing.`);
    }

    // Line arithmetic
    const lines = Array.isArray(doc.line_items) ? doc.line_items : [];
    if (!lines.length) add('warn', 'line_items', 'No line items found. Check the document has an itemised table.');
    lines.forEach((l, i) => {
      if (!isNum(l.quantity) || !isNum(l.unit_price) || !isNum(l.amount)) {
        add('warn', `line_items.${i}`, `Line ${i + 1}: quantity, price or amount is missing.`);
        return;
      }
      const expected = round2(l.quantity * l.unit_price);
      if (Math.abs(expected - l.amount) > 0.01) {
        add('error', `line_items.${i}`, `Line ${i + 1} “${l.description || ''}”: ${l.quantity} × ${fmt(l.unit_price)} = ${fmt(expected)}, but the document says ${fmt(l.amount)}.`);
      }
    });

    // Subtotal, tax and total
    const sumLines = round2(lines.reduce((s, l) => s + (isNum(l.amount) ? l.amount : 0), 0));
    if (lines.length && isNum(doc.subtotal) && Math.abs(sumLines - doc.subtotal) > 0.01) {
      add('error', 'subtotal', `Line amounts add up to ${fmt(sumLines)}, but the subtotal says ${fmt(doc.subtotal)}.`);
    }
    if (isNum(doc.subtotal) && isNum(doc.tax_rate) && isNum(doc.tax_amount) && doc.tax_rate > 0) {
      const expectedTax = round2((doc.subtotal * doc.tax_rate) / 100);
      if (Math.abs(expectedTax - doc.tax_amount) > 0.02) {
        add('warn', 'tax_amount', `${doc.tax_rate}% of ${fmt(doc.subtotal)} is ${fmt(expectedTax)}, but the tax says ${fmt(doc.tax_amount)}.`);
      }
    }
    if (isNum(doc.subtotal) && isNum(doc.total)) {
      const expectedTotal = round2(doc.subtotal + (isNum(doc.tax_amount) ? doc.tax_amount : 0));
      if (Math.abs(expectedTotal - doc.total) > 0.01) {
        add('error', 'total', `Subtotal plus tax is ${fmt(expectedTotal)}, but the total says ${fmt(doc.total)}.`);
      }
    }

    // Dates
    const valid = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
    if (doc.issue_date && !valid(doc.issue_date)) add('warn', 'issue_date', 'Issue date is not a valid date (YYYY-MM-DD).');
    if (doc.due_date && !valid(doc.due_date)) add('warn', 'due_date', 'Due date is not a valid date (YYYY-MM-DD).');
    if (valid(doc.issue_date) && valid(doc.due_date) && doc.due_date < doc.issue_date) {
      add('error', 'due_date', 'The due date is before the issue date.');
    }

    // Duplicates
    const key = d => `${(d.supplier?.name || '').trim().toLowerCase()}|${(d.invoice_number || '').trim().toLowerCase()}`;
    if (doc.invoice_number && history.some(h => key(h) === key(doc))) {
      add('warn', 'invoice_number', `Possible duplicate: ${doc.supplier?.name} ${doc.invoice_number} is already in your records.`);
    }

    if (!out.some(c => c.level !== 'ok')) add('ok', 'document', 'All checks passed: lines, subtotal, tax and total add up.');
    return out;
  }

  /** One CSV row per line item, with the document fields repeated: what accounting imports expect. */
  function toCSV(doc) {
    const cols = ['supplier', 'supplier_tax_id', 'customer', 'invoice_number', 'issue_date', 'due_date', 'currency', 'line', 'description', 'quantity', 'unit_price', 'amount', 'subtotal', 'tax_rate', 'tax_amount', 'total'];
    const cell = v => {
      const s = v === null || v === undefined ? '' : String(v);
      // Neutralise spreadsheet formulas and quote when needed.
      const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
      return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
    };
    const lines = doc.line_items?.length ? doc.line_items : [{}];
    const rows = lines.map((l, i) => [
      doc.supplier?.name, doc.supplier?.tax_id, doc.customer?.name, doc.invoice_number, doc.issue_date, doc.due_date, doc.currency,
      i + 1, l.description, l.quantity, l.unit_price, l.amount, doc.subtotal, doc.tax_rate, doc.tax_amount, doc.total,
    ].map(cell).join(','));
    return [cols.join(','), ...rows].join('\n') + '\n';
  }

  const api = { runChecks, toCSV };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else globalThis.LedgerChecks = api;
})();
