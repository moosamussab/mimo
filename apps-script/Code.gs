/**
 * Money Tracker — Google Sheets backend
 *
 * Paste this into your Google Sheet: Extensions → Apps Script → replace everything → Save.
 * Then run `setup` once (it creates the "Entries" tab and your secret key),
 * and deploy as a Web app (Execute as: Me, Who has access: Anyone).
 *
 * The app sends a secret key with every request; without it nothing can be read or written.
 */

const SHEET_NAME = 'Entries';
const HEADERS = ['ID', 'Date', 'Type', 'Amount (MVR)', 'Category', 'Description', 'Created', 'Updated'];

/** Run once from the editor. Creates the sheet and prints your secret key in the Execution log. */
function setup() {
  const sh = getSheet_();
  const props = PropertiesService.getScriptProperties();
  let key = props.getProperty('KEY');
  if (!key) {
    key = Utilities.getUuid().replace(/-/g, '').slice(0, 24);
    props.setProperty('KEY', key);
  }
  Logger.log('Sheet ready: ' + sh.getName());
  Logger.log('Your secret key: ' + key);
}

/** Run only if you want a brand-new key (the app will need the new one). */
function resetKey() {
  PropertiesService.getScriptProperties().deleteProperty('KEY');
  setup();
}

function doGet() {
  return json_({ ok: true, message: 'Money Tracker backend is running.' });
}

function doPost(e) {
  let body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ ok: false, error: 'bad_request' });
  }

  const key = PropertiesService.getScriptProperties().getProperty('KEY');
  if (!key || !body || body.key !== key) return json_({ ok: false, error: 'bad_key' });

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return json_({ ok: false, error: 'busy' });
  try {
    const sh = getSheet_();
    if (Array.isArray(body.ops) && body.ops.length) applyOps_(sh, body.ops.slice(0, 500));
    SpreadsheetApp.flush();
    return json_({ ok: true, rows: readRows_(sh), sheetUrl: SpreadsheetApp.getActiveSpreadsheet().getUrl() });
  } catch (err) {
    return json_({ ok: false, error: 'server_error', detail: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/* ---------- helpers ---------- */

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.getRange('B:B').setNumberFormat('@');          // dates kept as text: yyyy-mm-dd
    sh.getRange('D:D').setNumberFormat('#,##0.00');
    sh.getRange('G:H').setNumberFormat('yyyy-mm-dd hh:mm');
    sh.hideColumns(1);                                 // ID column (used by the app)
  }
  return sh;
}

function applyOps_(sh, ops) {
  const last = sh.getLastRow();
  const ids = last > 1 ? sh.getRange(2, 1, last - 1, 1).getValues().map(r => String(r[0])) : [];
  const rowOf = {};
  ids.forEach((id, i) => { if (id) rowOf[id] = i + 2; });
  const toDelete = [];

  ops.forEach(op => {
    if (!op || typeof op.id !== 'string' || !/^[A-Za-z0-9_-]{1,40}$/.test(op.id)) return;
    if (op.t === 'del') {
      if (rowOf[op.id]) { toDelete.push(rowOf[op.id]); delete rowOf[op.id]; }
      return;
    }
    if (op.t !== 'set') return;
    const row = toRow_(op.id, op.data);
    if (!row) return;
    if (rowOf[op.id]) {
      sh.getRange(rowOf[op.id], 1, 1, HEADERS.length).setValues([row]);
    } else {
      sh.appendRow(row);
      rowOf[op.id] = sh.getLastRow();
    }
  });

  toDelete.sort((a, b) => b - a).forEach(r => sh.deleteRow(r));
}

function toRow_(id, d) {
  if (!d) return null;
  const amount = Math.round(Number(d.amount) * 100) / 100;
  const date = String(d.date || '');
  if (!(amount > 0) || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  return [
    id,
    date,
    d.kind === 'in' ? 'Earning' : 'Spending',
    amount,
    safeText_(d.category || 'Other', 40),
    safeText_(d.desc || '', 200),
    new Date(Number(d.createdAt) || Date.now()),
    new Date(Number(d.updatedAt) || Date.now()),
  ];
}

// Stops text like "=SUM(...)" being treated as a formula
function safeText_(v, max) {
  const s = String(v).slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function readRows_(sh) {
  const last = sh.getLastRow();
  if (last < 2) return [];
  const tz = SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone();
  const values = sh.getRange(2, 1, last - 1, HEADERS.length).getValues();
  const out = [];

  values.forEach((r, i) => {
    let [id, date, type, amount, category, desc, created, updated] = r;

    if (date instanceof Date) date = Utilities.formatDate(date, tz, 'yyyy-MM-dd');
    else date = String(date).trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;   // skip rows without a usable date

    amount = Number(amount);
    if (!(amount > 0)) return;

    // Rows typed straight into the sheet get an ID so the app can edit them
    if (!id) {
      id = 's' + Utilities.getUuid().replace(/-/g, '').slice(0, 12);
      sh.getRange(i + 2, 1).setValue(id);
    }

    out.push({
      id: String(id),
      date: date,
      kind: /^earn/i.test(String(type)) ? 'in' : 'out',
      amount: amount,
      category: String(category || 'Other'),
      desc: String(desc || ''),
      createdAt: created instanceof Date ? created.getTime() : 0,
      updatedAt: updated instanceof Date ? updated.getTime() : 0,
    });
  });
  return out;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
