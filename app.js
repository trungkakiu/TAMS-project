/* Luyện thi kỹ sư phần mềm - ứng dụng tĩnh, không cần build. */
{
'use strict';

// ---------------------------------------------------------------- hằng số
const KEY = 'lts.v1';
const EXAM_DATE = new Date(2026, 11, 22, 8, 0, 0, 0);
const SEC_PER_Q = 50;
const ALA_URLS = [
  'https://cdnjs.cloudflare.com/ajax/libs/alasql/4.4.0/alasql.min.js',
  'https://cdn.jsdelivr.net/npm/alasql@4.4.0/dist/alasql.min.js'
];
const MOD_LIST = ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7'];
const MOD_NAME = {
  M1: 'CSDL & SQL', M2: 'OOP, Patterns & DSA', M3: 'Web, API, Ngôn ngữ & Security',
  M4: 'Mạng, Linux, Git & Quy trình', M5: 'IQ & Logic', M6: 'Hệ sinh thái VNPT', M7: 'Tiếng Anh chuyên ngành IT'
};
const MOD_W = { M1: 25, M2: 15, M3: 15, M4: 15, M5: 15, M6: 10, M7: 5 };
const LV = { E: 'Dễ', M: 'Vừa', H: 'Khó' };
const LETTERS = 'ABCD';

const TESTS = [
  { code: 'Quiz 1A', name: 'Diagnostic · rải đều 7 module', min: 15, quota: [{ m: 'M1', n: 4 }, { m: 'M2', sub: 'OOP', n: 2 }, { m: 'M2', sub: 'DSA', n: 1 }, { m: 'M3', n: 3 }, { m: 'M4', n: 3 }, { m: 'M5', n: 3 }, { m: 'M6', n: 2 }, { m: 'M7', n: 2 }] },
  { code: 'Quiz 1B', name: 'Chuyên sâu CSDL & SQL', min: 18, quota: [{ m: 'M1', n: 20 }] },
  { code: 'Quiz 2A', name: 'OOP & DSA + Web, API, Bảo mật', min: 20, quota: [{ m: 'M2', sub: 'OOP', n: 6 }, { m: 'M2', sub: 'DSA', n: 6 }, { m: 'M3', n: 13 }] },
  { code: 'Quiz 2B', name: 'Mạng & Linux + IQ + VNPT + Tiếng Anh IT', min: 20, quota: [{ m: 'M4', n: 9 }, { m: 'M5', n: 7 }, { m: 'M6', n: 5 }, { m: 'M7', n: 4 }] },
  { code: 'Mock', name: 'Thi thử 60 câu · 3 lượt', min: 50, kind: 'mock', parts: [17, 17, 16],
    quota: [{ m: 'M1', n: 15 }, { m: 'M2', sub: 'OOP', n: 5 }, { m: 'M2', sub: 'DSA', n: 4 }, { m: 'M3', n: 9 }, { m: 'M4', n: 9 }, { m: 'M5', n: 9 }, { m: 'M6', n: 6 }, { m: 'M7', n: 3 }] },
  { code: 'Patch', name: 'Vá chủ đề dưới 70%', min: 15, n: 20, kind: 'patch' }
];
TESTS.forEach(t => { if (t.quota) t.n = t.quota.reduce((s, q) => s + q.n, 0); });
const ORDER = TESTS.map(t => t.code);

// Kế hoạch 3 ngày: mỗi ngày 2-3 buổi (buổi 3 tuỳ chọn). act = nút nhảy tới việc cần làm; test/view/mock = tự tick.
const ACT_WEAK = { t: 'study', pre: { weak: true } };
const PLAN = [
  { date: '19/12', day: 19, title: 'Ngày 1 · Chẩn đoán & SQL', sessions: [
    { id: 'd19b1', title: 'Buổi 1 · Chẩn đoán', goal: 'Biết mình đang ở đâu: làm Quiz 1A rồi sửa ngay các chỗ sai.', steps: [
      { id: 'd19b1a', min: 15, label: 'Làm Quiz 1A (20 câu)', act: { t: 'test', code: 'Quiz 1A' }, test: 'Quiz 1A' },
      { id: 'd19b1b', min: 20, label: 'Xem câu sai và giải thích', act: { t: 'result', code: 'Quiz 1A' }, view: 'Quiz 1A' },
      { id: 'd19b1c', min: 20, label: 'Ôn nhanh "Điểm yếu"', act: ACT_WEAK }] },
    { id: 'd19b2', title: 'Buổi 2 · SQL', goal: 'M1 chiếm 25% đề: làm Quiz 1B rồi tập viết SQL thật.', steps: [
      { id: 'd19b2a', min: 18, label: 'Làm Quiz 1B (20 câu SQL)', act: { t: 'test', code: 'Quiz 1B' }, test: 'Quiz 1B' },
      { id: 'd19b2b', min: 25, label: 'Xem câu sai và giải thích', act: { t: 'result', code: 'Quiz 1B' }, view: 'Quiz 1B' },
      { id: 'd19b2c', min: 30, label: 'Phòng code SQL (sql-03, sql-07, sql-08, sql-15)', act: { t: 'practice', code: 'Quiz 1B' } }] },
    { id: 'd19b3', title: 'Buổi 3 · Tuỳ chọn', opt: true, goal: 'Khởi động nhẹ cho IQ và từ vựng tiếng Anh IT.', steps: [
      { id: 'd19b3a', min: 20, label: 'Ôn nhanh M5 IQ & Logic', act: { t: 'study', pre: { mods: ['M5'] } } },
      { id: 'd19b3b', min: 20, label: 'Ôn nhanh M7 từ vựng', act: { t: 'study', pre: { mods: ['M7'], tags: ['M7|Thuật ngữ'] } } }] }] },
  { date: '20/12', day: 20, title: 'Ngày 2 · Lập trình, Web & Hạ tầng', sessions: [
    { id: 'd20b1', title: 'Buổi 1 · OOP, DSA, Web', goal: 'M2 + M3 = 30% đề: làm Quiz 2A rồi vá chỗ hổng.', steps: [
      { id: 'd20b1a', min: 20, label: 'Làm Quiz 2A (25 câu)', act: { t: 'test', code: 'Quiz 2A' }, test: 'Quiz 2A' },
      { id: 'd20b1b', min: 25, label: 'Xem câu sai và giải thích', act: { t: 'result', code: 'Quiz 2A' }, view: 'Quiz 2A' },
      { id: 'd20b1c', min: 25, label: 'Ôn nhanh M2 + M3', act: { t: 'study', pre: { mods: ['M2:OOP', 'M2:DSA', 'M3'] } } }] },
    { id: 'd20b2', title: 'Buổi 2 · Mạng, IQ, VNPT, Tiếng Anh', goal: 'Phủ các module còn lại: Quiz 2B rồi ôn nhanh M4 + M6 + M7.', steps: [
      { id: 'd20b2a', min: 20, label: 'Làm Quiz 2B (25 câu)', act: { t: 'test', code: 'Quiz 2B' }, test: 'Quiz 2B' },
      { id: 'd20b2b', min: 25, label: 'Xem câu sai và giải thích', act: { t: 'result', code: 'Quiz 2B' }, view: 'Quiz 2B' },
      { id: 'd20b2c', min: 25, label: 'Ôn nhanh M4 + M6 + M7', act: { t: 'study', pre: { mods: ['M4', 'M6', 'M7'] } } }] },
    { id: 'd20b3', title: 'Buổi 3 · Tuỳ chọn', opt: true, goal: 'Luyện phỏng vấn bằng thẻ ôn và tay code JS.', steps: [
      { id: 'd20b3a', min: 20, label: 'Phỏng vấn "Thẻ ôn"', act: { t: 'iv', mode: 'flash' } },
      { id: 'd20b3b', min: 20, label: 'Phòng code JS', act: { t: 'labjs' } }] }] },
  { date: '21/12', day: 21, title: 'Ngày 3 · Thi thử & chốt', foot: 'Tối nay ngủ sớm, 8:00 sáng mai thi.', sessions: [
    { id: 'd21b1', title: 'Buổi 1 · Mock lượt 1-2', goal: 'Quen nhịp thi thật: hai lượt đầu, giữa chừng nghỉ 5 phút.', steps: [
      { id: 'd21b1a', min: 17, label: 'Mock lượt 1 (20 câu)', act: { t: 'mock', part: 0 }, mock: 0 },
      { id: 'd21b1b', min: 5, label: 'Nghỉ 5 phút', rest: true },
      { id: 'd21b1c', min: 17, label: 'Mock lượt 2 (20 câu)', act: { t: 'mock', part: 1 }, mock: 1 },
      { id: 'd21b1d', min: 20, label: 'Ôn nhanh nhẹ (điểm yếu)', act: { t: 'study', pre: { weak: true, n: 10 } } }] },
    { id: 'd21b2', title: 'Buổi 2 · Mock lượt 3 & kết quả', goal: 'Nộp đủ 3 lượt rồi mới xem điểm; sửa các câu sai.', steps: [
      { id: 'd21b2a', min: 16, label: 'Mock lượt 3 (20 câu)', act: { t: 'mock', part: 2 }, mock: 2 },
      { id: 'd21b2b', min: 15, label: 'Xem kết quả 60 câu + WEAK_SPOT_SUMMARY', act: { t: 'result', code: 'Mock' }, view: 'Mock' },
      { id: 'd21b2c', min: 30, label: 'Ôn các câu đã sai', act: { t: 'study', pre: { only: 'wrong' } } }] },
    { id: 'd21b3', title: 'Buổi 3 · Tuỳ chọn', opt: true, goal: 'Vá lần cuối, rồi đọc checklist ngày thi.', steps: [
      { id: 'd21b3a', min: 15, label: 'Làm Patch (20 câu)', act: { t: 'test', code: 'Patch' }, test: 'Patch' },
      { id: 'd21b3b', min: 20, label: 'Ôn nhanh tag yếu', act: ACT_WEAK },
      { id: 'd21b3c', min: 10, label: 'Đọc checklist ngày thi', act: { t: 'ivcheck' } }] }] }
];
const PLAN_STEPS = PLAN.flatMap(d => d.sessions.flatMap(s => s.steps));
const testByCode = code => TESTS.find(t => t.code === code);
const slugOf = code => code.toLowerCase().replace(/\s+/g, '');
const testBySlug = sl => TESTS.find(t => slugOf(t.code) === sl);

// ---------------------------------------------------------------- tiện ích
const $ = (s, r) => (r || document).querySelector(s);
const app = $('#app');

function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  if (attrs) {
    for (const k in attrs) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k === 'value') el.value = v;
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : String(v));
    }
  }
  for (const c of kids.flat(Infinity)) {
    if (c == null || c === false) continue;
    el.append(c.nodeType ? c : document.createTextNode(String(c)));
  }
  return el;
}
const pct = (c, n) => (n ? Math.round(100 * c / n) : 0);
const fmtTime = sec => {
  sec = Math.max(0, Math.round(sec));
  return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
};
const tagKey = (m, t) => m + '|' + t;
const tagLabel = (m, t) => m + ' - ' + t;
const fmtDate = ts => {
  const d = new Date(ts), p = n => String(n).padStart(2, '0');
  return `${p(d.getDate())}/${p(d.getMonth() + 1)} ${p(d.getHours())}:${p(d.getMinutes())}`;
};
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function put(el, ...kids) { el.append(...kids.flat(Infinity).filter(c => c != null && c !== false)); }
function codeBlock(code) { return h('pre', { class: 'code' }, h('code', null, code)); }

// ---------------------------------------------------------------- lưu trữ
const freshStudy = () => ({ tags: {}, wrong: {}, fixed: {}, today: { d: '', n: 0 }, cur: null, last: null, setup: null });
const freshIv = () => ({ hist: [], last: {}, check: {}, setup: null, cur: null, res: null });
const freshStore = () => ({ v: 1, attempts: [], seen: {}, cur: null, drafts: {}, done: {}, plan: {}, mock: null, study: freshStudy(), interview: freshIv() });
let store = freshStore();
let memOnly = false;
const ui = { openCheck: false, studyNote: '', resultId: null, auto: false, sort: { k: 'pct', dir: 1 }, sampleMods: [], bankErr: null, studyPre: null, ivSample: false };

function loadStore(data) {
  let s = null;
  if (data && data.store) s = data.store;
  else {
    try { const raw = localStorage.getItem(KEY); if (raw) s = JSON.parse(raw); }
    catch (e) { memOnly = true; }
  }
  if (s && typeof s === 'object') store = Object.assign(freshStore(), s);
  if (data && data.ui) Object.assign(ui, data.ui);
  ensureStudy();
  ensureIv();
}
const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
function ensureStudy() {
  const s = isObj(store.study) ? store.study : {};
  const f = freshStudy();
  for (const k of ['tags', 'wrong', 'fixed', 'today']) if (!isObj(s[k])) s[k] = f[k];
  for (const k of ['cur', 'last']) if (!(isObj(s[k]) && Array.isArray(s[k].items))) s[k] = null;
  if (!isObj(s.setup)) s.setup = null;
  store.study = s;
  if (!isObj(store.seen)) store.seen = {};
  if (!Array.isArray(store.attempts)) store.attempts = [];
  if (!isObj(store.plan)) store.plan = {};
  const mk = store.mock;
  if (!(isObj(mk) && Array.isArray(mk.parts) && mk.parts.length === 3 && mk.parts.every(p => isObj(p) && Array.isArray(p.qs) && p.qs.length))) store.mock = null;
}
function ensureIv() {
  const s = isObj(store.interview) ? store.interview : {};
  s.hist = (Array.isArray(s.hist) ? s.hist : []).filter(isObj).slice(-20);
  for (const k of ['last', 'check']) if (!isObj(s[k])) s[k] = {};
  for (const k of ['cur', 'res']) if (!(isObj(s[k]) && Array.isArray(s[k].items))) s[k] = null;
  if (!isObj(s.setup)) s.setup = null;
  store.interview = s;
}
const isDone = id => !!(store.done && store.done[id]);
function markDone(id) {
  if (!store.done) store.done = {};
  if (!store.done[id]) { store.done[id] = Date.now(); save(); }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(store)); }
  catch (e) { memOnly = true; }
}

// ---------------------------------------------------------------- ngân hàng câu hỏi
let BANK = [];
const BYID = new Map();

function validQ(q) {
  return q && typeof q.id === 'string' && /^M[1-7]$/.test(q.m) && typeof q.tag === 'string' &&
    typeof q.q === 'string' && Array.isArray(q.opts) && q.opts.length === 4 &&
    Number.isInteger(q.a) && q.a >= 0 && q.a <= 3;
}
async function fetchJson(url) {
  const r = await fetch(url, { cache: 'no-cache' });
  if (!r.ok) throw new Error(url + ' ' + r.status);
  return r.json();
}
async function loadBank() {
  const missing = [];
  const add = list => {
    for (const q of list) {
      if (!validQ(q) || BYID.has(q.id)) continue;
      if (!['E', 'M', 'H'].includes(q.d)) q.d = 'M';
      BYID.set(q.id, q);
      BANK.push(q);
    }
  };
  for (const m of MOD_LIST) {
    try {
      const arr = await fetchJson('data/' + m.toLowerCase() + '.json');
      if (!Array.isArray(arr)) throw new Error('not array');
      const before = BANK.length;
      add(arr.filter(q => q && q.m === m));
      if (BANK.length === before) missing.push(m);
    } catch (e) { missing.push(m); }
  }
  ui.sampleMods = [];
  if (missing.includes('M7')) {
    try {
      const dev = await fetchJson('data/_dev_m7.json');
      add(dev.filter(q => q && q.m === 'M7'));
    } catch (e) { /* không có dữ liệu mẫu M7 */ }
  }
  if (missing.length) {
    try {
      const sample = await fetchJson('data/_dev_sample.json');
      add(sample.filter(q => q && missing.includes(q.m)));
      ui.sampleMods = missing.filter(m => BANK.some(q => q.m === m));
    } catch (e) { /* không có dữ liệu mẫu */ }
  }
  if (!BANK.length) ui.bankErr = 'Không tải được ngân hàng câu hỏi (data/m1.json … data/m7.json).';
}

// phiếu ôn tập + bài tập thêm (tuỳ chọn; có file thử _dev_* khi file thật không tải được)
let REVIEW = null;
async function loadFirst(urls, ok) {
  for (const u of urls) {
    try { const d = await fetchJson(u); if (ok(d)) return d; } catch (e) { /* thử file kế */ }
  }
  return null;
}
async function loadReview() {
  const d = await loadFirst(['data/review.json', 'data/_dev_review.json'], x => x && typeof x === 'object' && !Array.isArray(x) && (x.tags || x.tests));
  if (d) REVIEW = { tags: d.tags && typeof d.tags === 'object' ? d.tags : {}, tests: d.tests && typeof d.tests === 'object' ? d.tests : {} };
}
async function loadExtraJs() {
  const d = await loadFirst(['data/labs_extra.json', 'data/_dev_labs_extra.json'], x => x && Array.isArray(x.js));
  return d ? d.js.filter(e => e && typeof e.id === 'string' && typeof e.title === 'string' && typeof e.fn === 'string' && typeof e.starter === 'string' && Array.isArray(e.tests)) : [];
}

// ---------------------------------------------------------------- thống kê
function tagStats(attempts) {
  const m = new Map();
  for (const a of attempts) for (const q of a.qs) {
    const k = tagKey(q.m, q.tag);
    let e = m.get(k);
    if (!e) { e = { key: k, m: q.m, tag: q.tag, n: 0, c: 0 }; m.set(k, e); }
    e.n++; if (q.ok) e.c++;
  }
  return m;
}
const weakFrom = (stats, minN) => [...stats.values()].filter(e => e.n >= minN && e.c / e.n < 0.7).sort((a, b) => a.c / a.n - b.c / b.n);
// thống kê tích luỹ theo chủ đề: các bài thi + Ôn nhanh (không đụng tới danh sách bài thi)
function cumStats() {
  const m = tagStats(store.attempts);
  const t = store.study.tags;
  for (const k in t) {
    const e = t[k], i = k.indexOf('|');
    if (!isObj(e) || !(e.n > 0) || i < 1) continue;
    let r = m.get(k);
    if (!r) { r = { key: k, m: k.slice(0, i), tag: k.slice(i + 1), n: 0, c: 0 }; m.set(k, r); }
    r.n += e.n; r.c += Math.min(e.c || 0, e.n);
  }
  return m;
}
const weakTags = () => weakFrom(cumStats(), 2);
function modStats(a) {
  const o = {};
  for (const q of a.qs) { const e = o[q.m] || (o[q.m] = { n: 0, c: 0 }); e.n++; if (q.ok) e.c++; }
  return o;
}
function testSummary(code) {
  const list = store.attempts.filter(a => a.code === code);
  let best = null;
  for (const a of list) { const p = pct(a.correct, a.total); if (best === null || p > best) best = p; }
  return { n: list.length, best };
}
function barClass(p) { return p < 60 ? 'bad' : p < 70 ? 'warn' : p >= 80 ? 'good' : ''; }
function barRow(label, c, n) {
  const p = pct(c, n);
  return h('div', { class: 'bar-row' },
    h('span', { class: 'lbl' }, label),
    h('div', { class: 'bar-track', role: 'img', 'aria-label': label + ': ' + p + '%' }, h('div', { class: 'bar-fill ' + barClass(p), style: 'width:' + p + '%' })),
    h('span', { class: 'bar-val' }, `${c}/${n} · ${p}%`));
}

// ---------------------------------------------------------------- hộp thoại
let dlgPrev = null, dlgKey = null;
function closeDialog() {
  const root = $('#dlg-root');
  if (root.firstChild) root.replaceChildren();
  if (dlgKey) { document.removeEventListener('keydown', dlgKey, true); dlgKey = null; }
  if (dlgPrev && dlgPrev.focus) { try { dlgPrev.focus(); } catch (e) { /* bỏ qua */ } }
  dlgPrev = null;
}
function showDialog(o) {
  const had = !!$('#dlg-root').firstChild;
  const prev = had ? dlgPrev : document.activeElement;
  closeDialog();
  dlgPrev = prev;
  const btns = (o.actions || [{ label: 'Đóng' }]).map(a => h('button', {
    class: 'btn ' + (a.cls || 'ghost'), type: 'button',
    onclick: () => { closeDialog(); if (a.onClick) a.onClick(); }
  }, a.label));
  const dlg = h('div', { class: 'dlg', id: 'dlg', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'dlg-title' },
    h('h3', { id: 'dlg-title' }, o.title),
    h('div', { class: 'dlg-body' }, o.body),
    h('div', { class: 'actions' }, btns));
  $('#dlg-root').append(h('div', { class: 'dlg-back' }, dlg));
  dlgKey = e => {
    if (e.key === 'Escape') { e.stopPropagation(); closeDialog(); return; }
    if (e.key === 'Tab') {
      const f = [...dlg.querySelectorAll('button')];
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      else if (!dlg.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    }
  };
  document.addEventListener('keydown', dlgKey, true);
  (btns[btns.length - 1] || dlg).focus();
}
const dialogOpen = () => !!$('#dlg-root').firstChild;

// ---------------------------------------------------------------- dựng đề
function pickFrom(pool, n, o) {
  o = o || {};
  const rank = o.rank || (() => 0);
  const arr = shuffle(pool.slice());
  arr.sort((a, b) => (rank(a) - rank(b)) || ((store.seen[a.id] || 0) - (store.seen[b.id] || 0)));
  if (!o.mix) return arr.slice(0, n);
  const tE = Math.round(n * 0.3), tH = Math.round(n * 0.2), tM = n - tE - tH;
  const B = { E: [], M: [], H: [] };
  arr.forEach(q => B[q.d].push(q));
  const chosen = new Set();
  const take = (list, k) => { for (const q of list) { if (k <= 0) break; if (!chosen.has(q)) { chosen.add(q); k--; } } };
  take(B.E, tE); take(B.M, tM); take(B.H, tH);
  if (n - chosen.size > 0) take(arr, n - chosen.size);
  return arr.filter(q => chosen.has(q));
}
function wrongIdSet() {
  const last = new Map();
  for (const a of store.attempts) for (const q of a.qs) if (!q.ok) last.set(q.id, Math.max(last.get(q.id) || 0, a.ts || 0));
  const S = store.study;
  for (const id in S.wrong) last.set(id, Math.max(last.get(id) || 0, Number(S.wrong[id]) || 1));
  const s = new Set();
  for (const [id, ts] of last) if (!(Number(S.fixed[id]) > ts)) s.add(id);   // đã ôn đúng sau lần sai cuối thì bỏ khỏi tập sai
  return s;
}
function patchWeakList() {
  const m = new Map();
  const add = e => { if (!m.has(e.key)) m.set(e.key, e); };
  weakFrom(cumStats(), 2).forEach(add);
  const mocks = store.attempts.filter(a => a.code === 'Mock');
  if (mocks.length) weakFrom(tagStats([mocks[mocks.length - 1]]), 1).forEach(add);
  if (!m.size) weakFrom(cumStats(), 1).forEach(add);
  return [...m.values()];
}
const patchReady = () => patchWeakList().some(e => BANK.some(q => tagKey(q.m, q.tag) === e.key));
const PATCH_NONE = 'Chưa có chủ đề nào dưới 70%. Hãy làm một bài Quiz trước (ví dụ Quiz 1A), rồi quay lại Patch để vá đúng chỗ yếu.';
function pickQuota(test) {
  const warn = [], picks = [], used = new Set();
  for (const qt of test.quota) {
    const pool = BANK.filter(q => q.m === qt.m && (!qt.sub || q.sub === qt.sub) && !used.has(q.id));
    const got = pickFrom(pool, qt.n, { mix: true });
    got.forEach(q => used.add(q.id));
    picks.push(...got);
    if (got.length < qt.n) warn.push(`${qt.m}${qt.sub ? ' ' + qt.sub : ''}: chỉ có ${got.length}/${qt.n} câu.`);
  }
  return { picks, warn };
}
function buildTest(test) {
  const warn = [];
  let picks = [];
  if (test.kind === 'patch') {
    const list = patchWeakList();
    const tags = new Set(list.map(e => e.key));
    const wrongNow = wrongIdSet();
    const pool = BANK.filter(q => tags.has(tagKey(q.m, q.tag)));
    if (!pool.length) return { error: PATCH_NONE };
    picks = pickFrom(pool, test.n, { mix: true, rank: q => (!store.seen[q.id] ? 0 : wrongNow.has(q.id) ? 1 : 2) });
    if (picks.length < test.n) warn.push(`Chỉ có ${picks.length}/${test.n} câu thuộc các chủ đề yếu trong ngân hàng.`);
  } else {
    const r = pickQuota(test);
    picks = r.picks; warn.push(...r.warn);
  }
  if (!picks.length) return { error: 'Chưa có câu hỏi phù hợp trong ngân hàng.' };
  return { qs: shuffle(picks), warn };
}
// Mock: chọn đủ 60 câu một lần, chia 3 lượt, mỗi module rải đều qua các lượt rồi xáo trong lượt
function buildMock(test) {
  const r = pickQuota(test);
  if (r.picks.length < 3) return { error: 'Chưa đủ câu hỏi trong ngân hàng để dựng Mock.' };
  const parts = [[], [], []];
  for (const m of MOD_LIST) shuffle(r.picks.filter(q => q.m === m)).forEach((q, k) => parts[k % 3].push(q));
  parts.forEach(shuffle);
  return { parts, warn: r.warn };
}
const NO_SHUFFLE = /(tất cả|không (câu|đáp án|phương án) nào|cả hai|cả [ABCD]\b|\b[ABCD]\s*(và|,|&)\s*[ABCD]\b)/i;
function makePerm(q) {
  const p = [0, 1, 2, 3];
  return q.opts.some(o => NO_SHUFFLE.test(String(o))) ? p : shuffle(p);
}
function createAttempt(test, r) {
  const now = Date.now();
  store.cur = {
    code: test.code, name: test.name, startedAt: now, endAt: now + test.min * 60000, limitSec: test.min * 60,
    idx: 0, warn: r.warn, qs: r.qs.map(q => ({ id: q.id, perm: makePerm(q), ans: null, flag: false }))
  };
  r.qs.forEach(q => { store.seen[q.id] = now; });
  scratch.clear();
  save();
}
function planMark(pred) {
  let ch = false;
  for (const st of PLAN_STEPS) if (pred(st) && !store.plan[st.id]) { store.plan[st.id] = Date.now(); ch = true; }
  return ch;
}
function dropCur() {
  const c = store.cur;
  if (c && c.mock && store.mock && store.mock.parts[c.mock.part] && store.mock.parts[c.mock.part].st === 1) store.mock.parts[c.mock.part].st = 0;
  store.cur = null;
}
function startTest(code) {
  const test = testByCode(code);
  if (!test) return;
  if (test.kind === 'mock') { openMock(); return; }
  const go2 = () => {
    const r = buildTest(test);
    if (r.error) { showDialog({ title: 'Chưa thể tạo bài ' + code, body: r.error, actions: [{ label: 'Đã hiểu', cls: 'accent' }] }); return; }
    dropCur();
    createAttempt(test, r);
    ui.auto = false;
    go('#exam');
  };
  if (store.cur) {
    showDialog({
      title: 'Bỏ bài đang làm dở?',
      body: `Bạn đang làm dở ${store.cur.code}${store.cur.mock ? ' (lượt Mock đang chạy sẽ phải làm lại từ đầu, lượt đã nộp vẫn giữ)' : ''}. Bắt đầu ${code} sẽ huỷ bài đó (không tính điểm).`,
      actions: [{ label: 'Giữ bài cũ' }, { label: 'Bỏ và bắt đầu ' + code, cls: 'danger', onClick: go2 }]
    });
  } else go2();
}
function openMock() {
  if (store.mock) { go('#mock'); return; }
  const r = buildMock(testByCode('Mock'));
  if (r.error) { showDialog({ title: 'Chưa thể tạo Mock', body: r.error, actions: [{ label: 'Đã hiểu', cls: 'accent' }] }); return; }
  const now = Date.now(), t = testByCode('Mock');
  store.mock = {
    id: String(now), createdAt: now, warn: r.warn,
    parts: r.parts.map((qs, i) => ({ min: t.parts[i], st: 0, startedAt: 0, endAt: 0, doneAt: 0, used: 0, qs: qs.map(q => ({ id: q.id, perm: makePerm(q), ans: null, flag: false })) }))
  };
  r.parts.forEach(qs => qs.forEach(q => { store.seen[q.id] = now; }));
  save();
  go('#mock');
}
const mockCurIdx = () => (store.mock ? store.mock.parts.findIndex(p => p.st < 2) : -1);
function startMockPart(i) {
  const M = store.mock;
  if (!M || i !== mockCurIdx()) return;
  const p = M.parts[i];
  const go2 = () => {
    const now = Date.now();
    if (!(store.cur && store.cur.mock && store.cur.mock.part === i)) {
      dropCur();
      p.st = 1; p.startedAt = now; p.endAt = now + p.min * 60000;
      const base = M.parts.slice(0, i).reduce((s, x) => s + x.qs.length, 0), total = M.parts.reduce((s, x) => s + x.qs.length, 0);
      store.cur = {
        code: 'Mock', name: `Mock · Lượt ${i + 1}/3`, startedAt: p.startedAt, endAt: p.endAt, limitSec: p.min * 60, idx: 0, warn: [],
        mock: { id: M.id, part: i, base, total }, qs: p.qs.map(x => ({ id: x.id, perm: x.perm.slice(), ans: null, flag: false }))
      };
      scratch.clear();
    }
    ui.auto = false;
    save();
    go('#exam');
  };
  if (store.cur && !(store.cur.mock && store.cur.mock.part === i)) {
    showDialog({ title: 'Bỏ bài đang làm dở?', body: `Bạn đang làm dở ${store.cur.code}. Bắt đầu lượt ${i + 1} sẽ huỷ bài đó (không tính điểm).`,
      actions: [{ label: 'Giữ bài cũ' }, { label: 'Bỏ và bắt đầu lượt ' + (i + 1), cls: 'danger', onClick: go2 }] });
  } else go2();
}
function gradeQs(list) {
  const qs = [];
  let correct = 0;
  for (const x of list) {
    const q = BYID.get(x.id);
    if (!q) continue;
    const picked = x.ans == null ? -1 : x.perm[x.ans];
    const ok = picked === q.a;
    if (ok) correct++;
    qs.push({ id: q.id, m: q.m, tag: q.tag, d: q.d, sub: q.sub || null, perm: x.perm, ans: x.ans, ok });
  }
  return { qs, correct };
}
function pushAttempt(att) {
  store.attempts.push(att);
  if (store.attempts.length > 300) store.attempts.shift();
}
function submitMockPart(c, auto) {
  const M = store.mock, i = c.mock.part, now = Date.now();
  store.cur = null;
  closeDialog();
  if (!M || !M.parts[i]) { save(); go('#home'); return; }
  const p = M.parts[i];
  p.qs = c.qs.map(x => ({ id: x.id, perm: x.perm, ans: x.ans, flag: !!x.flag }));
  p.st = 2; p.doneAt = now; p.auto = !!auto;
  p.used = Math.min(c.limitSec, Math.round((now - c.startedAt) / 1000));
  planMark(st => st.mock === i);
  ui.auto = !!auto;
  if (M.parts.every(x => x.st === 2)) {
    const all = M.parts.flatMap(x => x.qs), g = gradeQs(all);
    const att = { id: M.id, code: 'Mock', name: 'Thi thử 60 câu · 3 lượt', ts: now, limitSec: M.parts.reduce((s, x) => s + x.min * 60, 0),
      used: M.parts.reduce((s, x) => s + x.used, 0), total: g.qs.length, correct: g.correct, qs: g.qs, parts: M.parts.map(x => x.qs.length) };
    pushAttempt(att);
    store.mock = null;
    save();
    ui.resultId = att.id;
    go('#result');
  } else { save(); go('#mock'); }
}
function submitCurrent(auto) {
  const c = store.cur;
  if (!c) return;
  if (c.mock) { submitMockPart(c, auto); return; }
  const now = Date.now();
  const g = gradeQs(c.qs);
  const att = {
    id: String(c.startedAt), code: c.code, name: c.name, ts: now, limitSec: c.limitSec,
    used: Math.min(c.limitSec, Math.round((now - c.startedAt) / 1000)), total: g.qs.length, correct: g.correct, qs: g.qs
  };
  pushAttempt(att);
  store.cur = null;
  planMark(st => st.test === c.code);
  save();
  ui.resultId = att.id;
  ui.auto = !!auto;
  closeDialog();
  go('#result');
}

// ---------------------------------------------------------------- điều hướng
let routeName = '';
let examKeyFn = null;
let labTimer = null;
function go(hash) {
  if (location.hash === hash) route(); else location.hash = hash;
}
function cleanupRoute() {
  if (examKeyFn) { document.removeEventListener('keydown', examKeyFn); examKeyFn = null; }
  closeDialog();
  tickFns = [];
}
let tickFns = [];
function route() {
  const raw = (location.hash || '#home').slice(1);
  const sub = /^(review|practice)-([a-z0-9]+)$/.exec(raw);
  const IVR = { interview: 'interview', 'interview-run': 'interviewrun', 'interview-result': 'interviewresult' };
  const name = sub ? sub[1] : IVR[raw] || (raw === 'study-result' ? 'studyresult' : ['home', 'stats', 'lab', 'exam', 'result', 'study', 'mock'].includes(raw) ? raw : 'home');
  const arg = sub ? sub[2] : null;
  routeName = name;
  cleanupRoute();
  const tabName = sub || name === 'mock' ? 'home' : name === 'studyresult' ? 'study' : name.slice(0, 9) === 'interview' ? 'interview' : name;
  document.querySelectorAll('#main-nav a').forEach(a => {
    if (a.dataset.tab === tabName) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  const navEl = $('#main-nav'), curTab = navEl && navEl.querySelector('[aria-current]');
  if (curTab && (curTab.offsetLeft < navEl.scrollLeft || curTab.offsetLeft + curTab.offsetWidth > navEl.scrollLeft + navEl.clientWidth)) navEl.scrollLeft = Math.max(0, curTab.offsetLeft - 16);
  app.replaceChildren();
  ({ home: viewHome, stats: viewStats, lab: viewLab, exam: viewExam, result: viewResult, mock: viewMock, study: viewStudy, studyresult: viewStudyResult, interview: viewInterview, interviewrun: viewIvRun, interviewresult: viewIvResult,
    review: () => viewReview(arg), practice: () => viewPractice(arg) })[name]();
  window.scrollTo(0, 0);
}
function globalTick() {
  const c = store.cur;
  if (c && Date.now() >= c.endAt) { submitCurrent(true); return; }
  tickFns.forEach(f => f());
}

// ---------------------------------------------------------------- trang chủ
function weakBlock(title) {
  const weak = weakTags();
  const box = h('section', { class: 'panel', id: 'weak-log' }, h('h3', null, title || 'Weak-spot Log (chủ đề dưới 70%)'));
  if (!weak.length) {
    box.append(h('p', { class: 'muted' }, store.attempts.length || Object.keys(store.study.tags).length
      ? 'Chưa có chủ đề nào dưới 70% (tính khi một chủ đề có ít nhất 2 câu đã làm, gồm cả Ôn nhanh; câu bỏ trống trong bài thi tính là sai).'
      : 'Chưa có dữ liệu. Làm một bài hoặc Ôn nhanh để bắt đầu theo dõi điểm yếu.'));
  } else {
    box.append(h('div', { class: 'bars' }, weak.map(e => barRow(tagLabel(e.m, e.tag), e.c, e.n))));
  }
  return box;
}
function viewHome() {
  if (ui.bankErr) app.append(h('div', { class: 'notice' }, ui.bankErr));
  if (ui.sampleMods.length) app.append(h('div', { class: 'notice info', id: 'sample-note' }, 'Đang dùng dữ liệu mẫu (không phải nội dung thật) cho module: ' + ui.sampleMods.join(', ') + '.'));
  if (store.study.cur) {
    const sc = store.study.cur, dn = sc.items.filter(x => x.ans != null).length;
    app.append(h('div', { class: 'notice', id: 'study-resume-note' },
      h('div', null, `Bạn đang Ôn nhanh dở (${dn}/${sc.items.length} câu).`),
      h('div', { class: 'row', style: 'margin-top:8px' }, h('button', { class: 'btn accent', id: 'btn-study-resume', type: 'button', onclick: () => go('#study') }, 'Tiếp tục Ôn nhanh'))));
  }
  if (ivCur()) {
    const ic = ivCur(), dn = ic.items.filter(x => x.rating != null).length;
    app.append(h('div', { class: 'notice', id: 'iv-resume-note' },
      h('div', null, `Bạn đang phỏng vấn thử dở (${dn}/${ic.items.length} câu đã tự chấm).`),
      h('div', { class: 'row', style: 'margin-top:8px' }, h('button', { class: 'btn accent', id: 'btn-iv-resume', type: 'button', onclick: () => go('#interview-run') }, 'Tiếp tục phỏng vấn'))));
  }
  if (store.cur) {
    const c = store.cur;
    const left = h('b', { id: 'resume-left' }, fmtTime((c.endAt - Date.now()) / 1000));
    tickFns.push(() => { left.textContent = fmtTime((c.endAt - Date.now()) / 1000); });
    app.append(h('div', { class: 'notice', id: 'resume-note' },
      h('div', null, `Bạn đang làm dở ${c.code} (còn `, left, '). '),
      h('div', { class: 'row', style: 'margin-top:8px' }, h('button', { class: 'btn accent', id: 'btn-resume', onclick: () => go('#exam') }, 'Tiếp tục làm bài'))));
  }

  if (store.mock) {
    const mi = mockCurIdx(), run = !!(store.cur && store.cur.mock);
    app.append(h('div', { class: 'notice', id: 'mock-note' },
      h('div', null, `Mock 60 câu: Lượt ${mi + 1}/3 ${run ? 'đang làm' : 'đang chờ'} (${mi} lượt đã nộp, chưa hiện điểm).`),
      h('div', { class: 'row', style: 'margin-top:8px' }, h('a', { class: 'btn accent', id: 'btn-mock-resume', href: '#mock' }, run ? 'Tiếp tục lượt ' + (mi + 1) : 'Mở Mock'))));
  }

  // đếm ngược + thống kê
  const cd = { d: h('b', null, '0'), h: h('b', null, '0'), m: h('b', null, '0'), s: h('b', null, '0') };
  const cdBox = h('div', { class: 'count-box', id: 'countdown', role: 'timer' },
    h('div', { class: 'count-cell' }, cd.d, h('span', null, 'ngày')),
    h('div', { class: 'count-cell' }, cd.h, h('span', null, 'giờ')),
    h('div', { class: 'count-cell' }, cd.m, h('span', null, 'phút')),
    h('div', { class: 'count-cell' }, cd.s, h('span', null, 'giây')));
  const cdNote = h('p', { class: 'muted small', id: 'cd-note', style: 'margin-top:8px' }, 'đến 8:00 ngày 22/12/2026');
  const updCd = () => {
    const diff = EXAM_DATE - Date.now();
    if (diff <= 0) {
      const sameDay = new Date().toDateString() === EXAM_DATE.toDateString();
      cdBox.style.display = 'none';
      cdNote.textContent = sameDay ? 'Đã đến giờ thi (8:00 ngày 22/12/2026). Chúc bạn làm bài thật tốt!' : 'Ngày thi 22/12/2026 đã qua.';
      return;
    }
    const t = Math.floor(diff / 1000);
    cd.d.textContent = Math.floor(t / 86400);
    cd.h.textContent = Math.floor(t % 86400 / 3600);
    cd.m.textContent = Math.floor(t % 3600 / 60);
    cd.s.textContent = t % 60;
  };
  updCd(); tickFns.push(updCd);

  const at = store.attempts;
  const totQ = at.reduce((s, a) => s + a.total, 0), totC = at.reduce((s, a) => s + a.correct, 0);
  const totT = at.reduce((s, a) => s + a.used, 0);
  const stat = (v, l, id) => h('div', { class: 'stat' }, h('b', { id }, v), h('span', null, l));
  app.append(h('div', { class: 'hero' },
    h('section', { class: 'panel' }, h('h2', null, 'Đếm ngược đến kỳ thi'), cdBox, cdNote,
      h('p', { class: 'small muted' }, 'Mục tiêu: đạt từ 80% với nhịp khoảng 50 giây mỗi câu. Còn 3 ngày (19–21/12): học theo buổi 60–90 phút, 7 module, Mock chia 3 lượt, Ôn nhanh có đáp án tức thì, phỏng vấn thử Dev và WEAK_SPOT_SUMMARY để mang sang phiên chat mới.')),
    h('section', { class: 'panel' }, h('h2', null, 'Tổng quan'),
      h('div', { class: 'stat-grid' },
        stat(String(at.length), 'bài đã làm', 'st-attempts'),
        stat(at.length ? pct(totC, totQ) + '%' : '—', 'tỷ lệ đúng', 'st-acc'),
        stat(totQ ? Math.round(totT / totQ) + ' giây' : '—', 'trung bình mỗi câu', 'st-pace'),
        stat(String(Object.keys(store.seen).length), 'câu đã gặp', 'st-seen')),
      h('p', { class: 'small muted', id: 'st-study-today', style: 'margin:10px 0 0' }, `Ôn nhanh: ${studyToday()} câu hôm nay`))));

  app.append(weightsPanel());
  app.append(h('h2', { id: 'plan-title' }, 'Kế hoạch 3 ngày · mỗi buổi 60–90 phút'));
  const doneN = PLAN_STEPS.filter(x => store.plan[x.id]).length;
  app.append(h('p', { class: 'small muted day-line', id: 'plan-sum' }, `Học theo từng buổi, nghỉ giữa các buổi cũng được: tiến độ được nhớ. Đã xong ${doneN}/${PLAN_STEPS.length} bước.`));
  const now = new Date();
  const dayNow = now.getFullYear() === 2026 && now.getMonth() === 11 ? now.getDate() : -1;
  for (const d of PLAN) {
    app.append(h('section', { class: 'day', id: 'day-' + d.day },
      h('h3', null, `${d.date} · ${d.title}`, d.day === dayNow ? h('span', { class: 'today' }, 'Hôm nay') : null),
      h('div', { class: 'cards sessions' }, d.sessions.map(sessionCard)),
      d.foot ? h('p', { class: 'day-foot', id: 'foot-' + d.day }, d.foot) : null));
  }
  app.append(studyHomePanel(), ivHomePanel());
  app.append(h('h2', { id: 'tests-title' }, 'Bài thi & ôn tập'));
  const pracStat = h('p', { class: 'small muted day-line', id: 'prac-all' }, 'Mỗi bài thi có phiếu Ôn tập và bài Thực hành đi kèm. ');
  app.append(pracStat, h('div', { class: 'cards' }, TESTS.map(testCard)));
  fillPracStat(pracStat);
  app.append(weakBlock());
}
function weightsPanel() {
  return h('section', { class: 'panel weights', id: 'weights' },
    h('h3', null, 'Tỷ trọng đề thi'),
    h('div', { class: 'wbar', role: 'img', 'aria-label': 'Tỷ trọng: ' + MOD_LIST.map(m => m + ' ' + MOD_W[m] + '%').join(', ') },
      MOD_LIST.map((m, i) => h('i', { style: 'flex:' + MOD_W[m] + ';opacity:' + (1 - i * 0.11).toFixed(2), title: m + ' ' + MOD_W[m] + '%' }))),
    h('ul', { class: 'wlegend' }, MOD_LIST.map(m => h('li', { id: 'w-' + m }, h('b', null, m + ' ' + MOD_W[m] + '%'), ' ' + MOD_NAME[m]))));
}
function quotaLine(t) {
  const mm = {};
  for (const q of t.quota || []) mm[q.m] = (mm[q.m] || 0) + q.n;
  return MOD_LIST.filter(m => mm[m]).map(m => m + ' ' + mm[m]).join(' · ');
}
function testCard(t) {
  const s = testSummary(t.code);
  const M = t.kind === 'mock' ? store.mock : null;
  const mi = M ? mockCurIdx() : -1;
  let desc = t.name;
  if (t.kind === 'patch') desc = patchReady() ? 'Tối đa 20 câu từ các chủ đề dưới 70% (bài thi, Ôn nhanh, Mock gần nhất)' : 'Chưa có chủ đề nào dưới 70%: làm một bài Quiz trước';
  const id = 'start-' + t.code.toLowerCase().replace(/\s+/g, '-');
  return h('article', { class: 'card', id: 'card-' + slugOf(t.code) },
    h('h4', null, t.code),
    h('div', null, desc),
    h('div', { class: 'meta' }, `${t.n} câu · ${t.min} phút${t.parts ? ' · 3 lượt (' + t.parts.join(' + ') + ' phút)' : ''}`),
    t.quota ? h('div', { class: 'meta quota-line' }, quotaLine(t)) : null,
    M ? h('div', { class: 'pill warn', id: 'mock-pending' }, `Lượt ${mi + 1}/3 ${store.cur && store.cur.mock ? 'đang làm' : 'đang chờ'}`) : null,
    h('div', { class: 'score' }, h('span', null, 'Điểm cao nhất'),
      s.best === null ? h('span', { class: 'muted' }, 'chưa làm') : h('span', { class: 'pill ' + (s.best >= 80 ? 'good' : s.best < 60 ? 'bad' : s.best < 70 ? 'warn' : '') }, s.best + '%')),
    h('div', { class: 'score' }, h('span', null, 'Số lần làm'), h('b', null, String(s.n))),
    h('div', { class: 'card-actions' },
      h('button', { class: 'btn', id, onclick: () => startTest(t.code) }, M ? 'Tiếp tục Mock' : s.n ? 'Làm lại' : 'Bắt đầu'),
      h('a', { class: 'btn ghost', id: 'review-' + slugOf(t.code), href: '#review-' + slugOf(t.code) }, 'Ôn tập'),
      h('a', { class: 'btn ghost', id: 'practice-' + slugOf(t.code), href: '#practice-' + slugOf(t.code) }, 'Thực hành')));
}
function recLabIds(codes) {
  const ids = [];
  for (const c of codes) {
    const r = REVIEW && REVIEW.tests[c];
    if (r && Array.isArray(r.labs)) for (const id of r.labs) if (typeof id === 'string' && !ids.includes(id)) ids.push(id);
  }
  return ids;
}
function fillPracStat(el) {
  const ids = recLabIds(TESTS.map(t => t.code));
  if (!ids.length) return;
  ensureLabs().then(() => {
    if (!el.isConnected) return;
    const ok = ids.filter(findLab);
    el.append(`Thực hành: ${ok.filter(isDone).length}/${ok.length} bài đã đạt.`);
  }).catch(() => { /* bỏ qua */ });
}

// ---------------------------------------------------------------- kế hoạch theo buổi
function lastAttempt(code) { for (let i = store.attempts.length - 1; i >= 0; i--) if (store.attempts[i].code === code) return store.attempts[i]; return null; }
function planRun(a) {
  switch (a.t) {
    case 'test': startTest(a.code); break;
    case 'mock': openMock(); break;
    case 'result': {
      const at = lastAttempt(a.code);
      if (at) { ui.resultId = at.id; ui.auto = false; go('#result'); }
      else showDialog({ title: 'Chưa có kết quả ' + a.code, body: a.code === 'Mock' ? 'Cần nộp đủ 3 lượt Mock thì mới có kết quả 60 câu.' : 'Anh chưa làm bài ' + a.code + ' nên chưa có câu sai để xem. Hãy làm bài trước.', actions: [{ label: 'Đã hiểu', cls: 'accent' }] });
      break;
    }
    case 'study': openStudyWith(a.pre); break;
    case 'practice': go('#practice-' + slugOf(a.code)); break;
    case 'labjs': lab.tab = 'js'; go('#lab'); break;
    case 'iv': store.interview.setup = Object.assign({}, store.interview.setup, { mode: a.mode }); save(); go('#interview'); break;
    case 'ivcheck': ui.openCheck = true; go('#interview'); break;
    default: break;
  }
}
const PLAN_BTN = { test: 'Làm bài', mock: 'Mở Mock', result: 'Xem', study: 'Ôn nhanh', practice: 'Thực hành', labjs: 'Mở', iv: 'Mở thẻ ôn', ivcheck: 'Đọc' };
function sessionCard(se) {
  const stat = h('div', { class: 'small sess-stat', id: 'sess-stat-' + se.id, role: 'status' });
  const card = h('article', { class: 'card sess', id: 'sess-' + se.id });
  const total = se.steps.reduce((x, st) => x + st.min, 0);
  const upd = () => {
    const left = se.steps.filter(x => !store.plan[x.id]);
    const mins = left.reduce((x, st) => x + st.min, 0);
    stat.textContent = left.length ? `${se.steps.length - left.length}/${se.steps.length} bước · ~${mins} phút còn lại` : `${se.steps.length}/${se.steps.length} bước · đã xong buổi này`;
    card.classList.toggle('done', !left.length);
  };
  const list = h('ul', { class: 'steps' }, se.steps.map(st => {
    const cb = h('input', { type: 'checkbox', id: 'plan-' + st.id, onchange: () => {
      if (cb.checked) store.plan[st.id] = Date.now(); else delete store.plan[st.id];
      save(); upd();
    } });
    cb.checked = !!store.plan[st.id];
    const lbl = st.act && st.act.t === 'mock' ? `${st.label}` : st.label;
    return h('li', { class: 'step' },
      h('label', { class: 'perm-cb step-lbl', for: cb.id }, cb, h('span', null, lbl, h('span', { class: 'muted small' }, ` · ${st.min} phút`))),
      st.act ? h('button', { class: 'btn ghost sm', type: 'button', id: 'go-' + st.id, onclick: () => planRun(st.act) }, PLAN_BTN[st.act.t] || 'Mở') : null);
  }));
  put(card,
    h('div', { class: 'row' }, h('h4', { class: 'grow' }, se.title), se.opt ? h('span', { class: 'pill warn' }, 'Tuỳ chọn') : null),
    h('div', { class: 'meta' }, `~${total} phút`),
    h('div', { class: 'small' }, se.goal),
    list, stat);
  upd();
  return card;
}

// ---------------------------------------------------------------- màn thi
function viewExam() {
  const c = store.cur;
  if (!c) { go('#home'); return; }
  c.qs = c.qs.filter(x => BYID.has(x.id));
  if (!c.qs.length) { store.cur = null; save(); go('#home'); return; }
  if (Date.now() >= c.endAt) { submitCurrent(true); return; }
  const N = c.qs.length;
  const base = c.mock ? c.mock.base : 0, TOT = c.mock ? c.mock.total : N;
  const answered = () => c.qs.filter(x => x.ans != null).length;

  const elTimer = h('div', { class: 'timer', id: 'exam-timer', role: 'timer', 'aria-label': 'Thời gian còn lại' }, '--:--');
  const elProgText = h('span', { id: 'exam-prog-text' });
  const elProgBar = h('i', { id: 'exam-prog-bar' });
  const elTimeBar = h('i', { id: 'exam-time-bar' });
  const elPace = h('span', { id: 'exam-pace' });
  const card = h('section', { class: 'panel', id: 'exam-card' });
  const navGrid = h('div', { class: 'nav-grid', id: 'exam-nav' });
  const quickIn = h('input', { type: 'text', id: 'quick-input', placeholder: c.mock ? `${base + 1}A ${base + 2}C ${base + 3}D ...` : '1A 2C 3D ...', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false' });
  const quickMsg = h('p', { class: 'small muted', id: 'quick-msg', role: 'status' });

  put(app,
    h('div', { class: 'exam-bar' },
      h('div', null, h('div', { class: 'exam-title', id: 'exam-code' }, c.mock ? c.name : `${c.code} · ${c.name}`), h('div', { class: 'small muted' }, c.mock ? `Câu ${base + 1}–${base + N} trong ${TOT} câu · ${Math.round(c.limitSec / 60)} phút · chưa hiện điểm đến khi nộp đủ 3 lượt` : `${N} câu · ${Math.round(c.limitSec / 60)} phút`)),
      elTimer,
      h('button', { class: 'btn accent', id: 'btn-submit', onclick: confirmSubmit }, c.mock ? 'Nộp lượt' : 'Nộp bài')),
    c.warn && c.warn.length ? h('div', { class: 'notice info' }, 'Lưu ý: ngân hàng câu hỏi chưa đủ số câu cho bài này. ' + c.warn.join(' ')) : null,
    h('div', { class: 'exam-meta' },
      h('div', null, elProgText, h('div', { class: 'meter', style: 'margin-top:4px' }, elProgBar)),
      h('div', null, elPace, h('div', { class: 'meter time', style: 'margin-top:4px' }, elTimeBar))),
    h('div', { class: 'exam-grid' },
      card,
      h('aside', { class: 'panel' },
        h('h3', null, 'Bảng câu hỏi'), navGrid,
        h('div', { class: 'legend' }, h('span', null, h('i', { class: 'a' }), 'Đã trả lời'), h('span', null, h('i', { class: 'f' }), 'Đánh dấu')),
        h('div', { class: 'quick' },
          h('label', { for: 'quick-input' }, c.mock ? `Nộp nhanh bằng chuỗi (câu ${base + 1}–${base + N})` : 'Nộp nhanh bằng chuỗi'),
          h('div', { class: 'row' }, h('div', { class: 'grow' }, quickIn), h('button', { class: 'btn ghost', id: 'quick-apply', type: 'button', onclick: applyQuick }, 'Điền')),
          quickMsg))));

  function renderCard() {
    const x = c.qs[c.idx], q = BYID.get(x.id);
    card.replaceChildren();
    put(card,
      h('div', { class: 'q-head' },
        h('span', { class: 'q-no', id: 'q-no' }, `Câu ${base + c.idx + 1} / ${TOT}`),
        h('button', { class: 'btn ghost sm', id: 'btn-flag', type: 'button', 'aria-pressed': x.flag ? 'true' : 'false', onclick: toggleFlag }, x.flag ? 'Bỏ đánh dấu (F)' : 'Đánh dấu xem lại (F)')),
      h('div', { class: 'q-text', id: 'q-text' }, q.q),
      q.code ? codeBlock(q.code) : null,
      q.code ? codePanel(q, q.id) : null,
      h('div', { class: 'opts', role: 'group', 'aria-label': 'Các lựa chọn' },
        x.perm.map((orig, di) => h('button', { class: 'opt', type: 'button', id: 'opt-' + LETTERS[di], 'aria-pressed': x.ans === di ? 'true' : 'false', onclick: () => choose(di) },
          h('span', { class: 'ltr', 'aria-hidden': 'true' }, LETTERS[di]), h('span', null, q.opts[orig])))),
      h('div', { class: 'q-nav' },
        h('button', { class: 'btn ghost', id: 'btn-prev', type: 'button', disabled: c.idx === 0, onclick: () => nav(c.idx - 1) }, 'Câu trước'),
        h('button', { class: 'btn', id: 'btn-next', type: 'button', disabled: c.idx === N - 1, onclick: () => nav(c.idx + 1) }, 'Câu sau')));
  }
  function renderNav() {
    navGrid.replaceChildren(...c.qs.map((x, i) => h('button', {
      class: 'nav-btn' + (x.ans != null ? ' answered' : '') + (x.flag ? ' flagged' : '') + (i === c.idx ? ' current' : ''),
      type: 'button', id: 'nav-' + (base + i + 1), 'aria-label': `Câu ${base + i + 1}${x.ans != null ? ', đã trả lời' : ''}${x.flag ? ', đã đánh dấu' : ''}`,
      'aria-current': i === c.idx ? 'true' : null, onclick: () => nav(i)
    }, String(base + i + 1))));
  }
  function renderStatus() {
    const a = answered();
    elProgText.textContent = `Đã trả lời ${a}/${N} câu`;
    elProgBar.style.width = pct(a, N) + '%';
    tick();
  }
  function tick() {
    const rem = Math.ceil((c.endAt - Date.now()) / 1000);
    elTimer.textContent = fmtTime(rem);
    elTimer.classList.toggle('warn', rem <= 120);
    const elapsed = Math.max(0, c.limitSec - rem), a = answered();
    const expected = Math.floor(elapsed / SEC_PER_Q);
    const avg = a ? Math.round(elapsed / a) : null;
    elPace.textContent = `Nhịp: ${avg == null ? '—' : avg} giây/câu (mục tiêu ${SEC_PER_Q} giây/câu) · theo nhịp mục tiêu nên xong ${Math.min(N, expected)} câu`;
    elPace.style.color = a < expected - 1 ? 'var(--accent-ink)' : '';
    elTimeBar.style.width = Math.min(100, pct(elapsed, c.limitSec)) + '%';
  }
  function refreshOpts() {
    const x = c.qs[c.idx];
    card.querySelectorAll('.opt').forEach((b, di) => b.setAttribute('aria-pressed', x.ans === di ? 'true' : 'false'));
  }
  function choose(di) {
    const x = c.qs[c.idx];
    x.ans = x.ans === di ? null : di;
    save(); refreshOpts(); renderNav(); renderStatus();
  }
  function toggleFlag() {
    const x = c.qs[c.idx];
    x.flag = !x.flag;
    save();
    const b = $('#btn-flag');
    b.setAttribute('aria-pressed', x.flag ? 'true' : 'false');
    b.textContent = x.flag ? 'Bỏ đánh dấu (F)' : 'Đánh dấu xem lại (F)';
    renderNav();
  }
  function nav(i) {
    if (i < 0 || i >= N) return;
    c.idx = i; save(); renderCard(); renderNav();
    card.scrollIntoView({ block: 'nearest' });
  }
  function applyQuick() {
    const re = /(\d+)\s*[:.\-)]?\s*([A-Da-d])/g;
    let m, k = 0;
    const txt = quickIn.value;
    while ((m = re.exec(txt))) {
      const n = parseInt(m[1], 10) - base;
      if (n >= 1 && n <= N) { c.qs[n - 1].ans = LETTERS.indexOf(m[2].toUpperCase()); k++; }
    }
    save(); renderCard(); renderNav(); renderStatus();
    quickMsg.textContent = k ? `Đã điền ${k} câu.` : `Không nhận ra đáp án nào. Dùng dạng: ${base + 1}A ${base + 2}C ${base + 3}D`;
  }
  function confirmSubmit() {
    const a = answered(), un = N - a, fl = c.qs.filter(x => x.flag).length;
    showDialog({
      title: c.mock ? `Nộp lượt ${c.mock.part + 1}/3?` : 'Nộp bài?',
      body: h('div', null,
        c.mock ? h('p', { class: 'muted' }, 'Nộp xong không sửa được lượt này. Điểm và đáp án đúng chỉ hiện sau khi nộp đủ 3 lượt.') : null,
        h('p', null, `Bạn đã trả lời ${a}/${N} câu.`),
        un ? h('p', { class: 'ko', id: 'dlg-unanswered' }, `Còn ${un} câu chưa trả lời (tính là sai).`) : h('p', { class: 'ok' }, 'Bạn đã trả lời tất cả các câu.'),
        fl ? h('p', null, `Có ${fl} câu đang đánh dấu xem lại.`) : null),
      actions: [{ label: 'Làm tiếp' }, { label: c.mock ? 'Nộp lượt' : 'Nộp bài', cls: 'accent', onClick: () => submitCurrent(false) }]
    });
  }

  examKeyFn = e => {
    if (dialogOpen() || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
    const k = e.key;
    let di = -1;
    if (/^[1-4]$/.test(k)) di = parseInt(k, 10) - 1;
    else if (/^[a-dA-D]$/.test(k)) di = LETTERS.indexOf(k.toUpperCase());
    if (di >= 0) { e.preventDefault(); choose(di); }
    else if (k === 'ArrowLeft') { e.preventDefault(); nav(c.idx - 1); }
    else if (k === 'ArrowRight') { e.preventDefault(); nav(c.idx + 1); }
    else if (k === 'f' || k === 'F') { e.preventDefault(); toggleFlag(); }
  };
  document.addEventListener('keydown', examKeyFn);
  tickFns.push(tick);
  renderCard(); renderNav(); renderStatus();
}

// ---------------------------------------------------------------- Mock 3 lượt
function viewMock() {
  const M = store.mock;
  if (!M) { go('#home'); return; }
  const cur = mockCurIdx();
  const running = !!(store.cur && store.cur.mock && store.cur.mock.part === cur);
  if (running && Date.now() >= store.cur.endAt) { submitCurrent(true); return; }
  if (!running && M.parts[cur].st === 1) { M.parts[cur].st = 0; save(); }
  const total = M.parts.reduce((x, p) => x + p.qs.length, 0);
  const done = M.parts.filter(p => p.st === 2).length;
  put(app,
    h('div', { class: 'row', style: 'margin-bottom:8px' }, h('a', { class: 'btn ghost sm', href: '#home' }, '← Kế hoạch')),
    h('h2', { id: 'mock-title' }, `Mock · ${total} câu · 3 lượt`),
    ui.auto && done ? h('div', { class: 'notice', id: 'auto-note' }, 'Hết giờ: lượt vừa rồi đã được nộp tự động.') : null,
    h('section', { class: 'panel', id: 'mock-rules' },
      h('ul', { class: 'mock-rules' },
        h('li', null, 'Mỗi lượt 20 câu có đồng hồ riêng; hết giờ lượt tự nộp.'),
        h('li', null, 'Lượt đã nộp bị khoá, không sửa được.'),
        h('li', null, 'Chưa hiện điểm hay đúng/sai cho đến khi nộp đủ 3 lượt, rồi mới có kết quả chung 60 câu.'),
        h('li', null, 'Lượt kế chỉ mở khi anh bấm bắt đầu. Có thể đóng trang và quay lại sau vài giờ hoặc vài ngày: tiến độ được nhớ.'))),
    M.warn && M.warn.length ? h('div', { class: 'notice info' }, 'Lưu ý: ngân hàng câu hỏi chưa đủ câu. ' + M.warn.join(' ')) : null);
  let base = 0;
  M.parts.forEach((p, i) => {
    const N = p.qs.length, lo = base + 1, hi = base + N;
    base += N;
    const isCur = i === cur;
    let status, action = null;
    if (p.st === 2) status = h('span', { class: 'pill good' }, 'Đã nộp · khoá');
    else if (isCur && running) {
      const left = h('b', null, fmtTime((store.cur.endAt - Date.now()) / 1000));
      tickFns.push(() => { left.textContent = fmtTime((store.cur ? store.cur.endAt - Date.now() : 0) / 1000); });
      status = h('span', { class: 'pill warn' }, 'Đang làm · còn ', left);
      action = h('button', { class: 'btn accent', id: 'mock-start-' + i, type: 'button', onclick: () => startMockPart(i) }, `Tiếp tục lượt ${i + 1}`);
    } else if (isCur) {
      status = h('span', { class: 'pill warn' }, 'Đang chờ');
      action = h('button', { class: 'btn accent', id: 'mock-start-' + i, type: 'button', onclick: () => startMockPart(i) }, `Bắt đầu lượt ${i + 1} (${p.min} phút)`);
    } else status = h('span', { class: 'pill' }, 'Chờ lượt trước');
    const ansN = p.qs.filter(x => x.ans != null).length;
    app.append(h('section', { class: 'panel mock-part', id: 'mock-part-' + i },
      h('div', { class: 'row' }, h('h3', { class: 'grow', style: 'margin:0' }, `Lượt ${i + 1}/3`), status),
      h('p', { class: 'small muted' }, `Câu ${lo}–${hi} · ${N} câu · ${p.min} phút${p.st === 2 ? ` · đã trả lời ${ansN}/${N} · dùng ${fmtTime(p.used)}` : ''}`),
      action));
  });
  app.append(h('div', { class: 'row', style: 'margin-top:12px' },
    h('button', { class: 'btn ghost', id: 'mock-drop', type: 'button', onclick: () => showDialog({
      title: 'Bỏ Mock này?',
      body: 'Toàn bộ các lượt của Mock đang dở (kể cả lượt đã nộp) sẽ bị huỷ và không tính điểm. Lần sau Mock sẽ chọn bộ câu mới.',
      actions: [{ label: 'Giữ lại' }, { label: 'Bỏ Mock', cls: 'danger', onClick: () => { if (store.cur && store.cur.mock) store.cur = null; store.mock = null; save(); go('#home'); } }]
    }) }, 'Bỏ Mock này')));
}

// ---------------------------------------------------------------- kết quả
function nextAfter(code) {
  const i = ORDER.indexOf(code);
  return i >= 0 && i < ORDER.length - 1 ? ORDER[i + 1] : null;
}
const nextPlanStep = () => PLAN_STEPS.find(st => st.act && !store.plan[st.id]) || null;
const chipIdsOfMod = m => CHIPS.filter(c => c.m === m).map(c => c.id);

// khối WEAK_SPOT_SUMMARY: tag dưới 70% (tích luỹ, tối thiểu 2 câu), có nút chép để dán sang phiên chat mới
function weakSpotText() {
  const weak = weakTags().slice(0, 5);
  const lines = ['WEAK_SPOT_SUMMARY'];
  if (!weak.length) lines.push('Chưa có tag nào dưới 70%');
  else weak.forEach(e => lines.push(`- ${e.m} · ${e.tag}: ${pct(e.c, e.n)}% (${e.c}/${e.n})`));
  let n = 0, c = 0;
  for (const e of cumStats().values()) { n += e.n; c += e.c; }
  const d = new Date(), p2 = x => String(x).padStart(2, '0');
  lines.push(`Tổng: ${n ? pct(c, n) + '% (' + c + '/' + n + ')' : 'chưa có dữ liệu'} · ${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()}`);
  return lines.join('\n');
}
function weakSpotBlock() {
  const text = weakSpotText();
  const pre = h('pre', { class: 'code weak-pre', id: 'weak-spot-text', tabindex: '0' }, text);
  const msg = h('span', { class: 'small muted', id: 'weak-spot-msg', role: 'status' });
  const selectAll = () => {
    try { const r = document.createRange(); r.selectNodeContents(pre); const sl = window.getSelection(); sl.removeAllRanges(); sl.addRange(r); } catch (e) { /* bỏ qua */ }
    msg.textContent = 'Chưa chép tự động được. Đã bôi đen khối chữ: bấm Ctrl+C.';
  };
  const copy = () => {
    try {
      navigator.clipboard.writeText(text).then(() => { msg.textContent = 'Đã chép.'; }, selectAll);
    } catch (e) { selectAll(); }
  };
  return h('section', { class: 'panel', id: 'weak-spot' },
    h('h3', null, 'WEAK_SPOT_SUMMARY'),
    h('p', { class: 'small muted' }, 'Chép khối này để dán lại khi mở phiên chat mới.'),
    pre,
    h('div', { class: 'row' }, h('button', { class: 'btn ghost', id: 'weak-spot-copy', type: 'button', onclick: copy }, 'Copy'), msg));
}
function viewResult() {
  const a = store.attempts.find(x => x.id === ui.resultId) || store.attempts[store.attempts.length - 1];
  if (!a) {
    app.append(h('section', { class: 'panel' }, h('h2', null, 'Chưa có kết quả'), h('p', null, 'Bạn chưa nộp bài nào.'), h('a', { class: 'btn', href: '#home' }, 'Về kế hoạch')));
    return;
  }
  if (planMark(st => st.view === a.code)) save();
  const p = pct(a.correct, a.total);
  const avg = a.total ? Math.round(a.used / a.total) : 0;
  const ms = modStats(a);
  const stat = (v, l, id) => h('div', { class: 'stat' }, h('b', { id }, v), h('span', null, l));
  if (ui.auto && ui.resultId === a.id) app.append(h('div', { class: 'notice', id: 'auto-note' }, 'Hết giờ: bài đã được nộp tự động.'));
  app.append(h('section', { class: 'panel', id: 'result-sum' },
    h('h2', null, `Kết quả ${a.code} · ${a.name}`),
    a.parts ? h('p', { class: 'small muted' }, `Kết quả chung của ${a.total} câu qua ${a.parts.length} lượt (${a.parts.join(' + ')} câu).`) : null,
    h('div', { class: 'score-big', id: 'res-score' }, `${a.correct}/${a.total}`, h('small', { id: 'res-pct' }, ` · ${p}%`)),
    h('p', { class: 'muted' }, p >= 80 ? 'Đạt mục tiêu 80%.' : `Còn thiếu ${80 - p}% để đạt mục tiêu 80%.`),
    h('div', { class: 'stat-grid' },
      stat(fmtTime(a.used), `thời gian dùng / ${fmtTime(a.limitSec)}`, 'res-time'),
      stat(avg + ' giây', 'trung bình mỗi câu (mục tiêu 50)', 'res-avg'),
      stat(fmtDate(a.ts), 'thời điểm nộp', 'res-date'))));

  app.append(h('section', { class: 'panel', id: 'res-modules' }, h('h3', null, 'Tỷ lệ đúng theo module'),
    h('div', { class: 'bars' }, MOD_LIST.filter(m => ms[m]).map(m => barRow(`${m} · ${MOD_NAME[m]}`, ms[m].c, ms[m].n)))));
  const ts = [...tagStats([a]).values()].sort((x, y) => x.c / x.n - y.c / y.n || x.key.localeCompare(y.key));
  app.append(h('section', { class: 'panel', id: 'res-tags' }, h('h3', null, 'Tỷ lệ đúng theo chủ đề'),
    h('div', { class: 'bars' }, ts.map(e => barRow(tagLabel(e.m, e.tag), e.c, e.n)))));

  // bảng đáp án
  const rows = a.qs.map((q, i) => {
    const b = BYID.get(q.id);
    const mine = q.ans == null ? '—' : LETTERS[q.ans];
    const right = b ? LETTERS[q.perm.indexOf(b.a)] : '?';
    return h('tr', null, h('td', null, String(i + 1)), h('td', null, mine), h('td', null, right),
      h('td', { class: q.ok ? 'ok' : 'ko' }, q.ok ? '✓' : '✗'), h('td', null, `[${tagLabel(q.m, q.tag)}]`));
  });
  app.append(h('section', { class: 'panel', id: 'res-table' }, h('h3', null, 'Bảng đáp án'),
    h('div', { class: 'tbl-wrap' }, h('table', { class: 'ans-grid' },
      h('thead', null, h('tr', null, h('th', null, 'Câu'), h('th', null, 'Bạn chọn'), h('th', null, 'Đúng'), h('th', null, 'KQ'), h('th', null, 'Chủ đề'))),
      h('tbody', null, rows)))));

  // chi tiết câu sai
  const wrong = a.qs.map((q, i) => ({ q, i })).filter(o => !o.q.ok);
  const sec = h('section', { id: 'res-review' }, h('h3', null, `Giải thích chi tiết các câu sai hoặc bỏ trống (${wrong.length})`));
  if (!wrong.length) sec.append(h('p', { class: 'ok' }, 'Không có câu nào sai. Rất tốt!'));
  for (const { q, i } of wrong) {
    const b = BYID.get(q.id);
    if (!b) continue;
    const opts = q.perm.map((orig, di) => {
      const isPick = q.ans === di, isRight = orig === b.a;
      const why = isPick && !isRight ? (b.why && b.why[orig]) : '';
      return h('div', { class: 'rv-opt' + (isPick ? ' pick' : '') + (isRight ? ' right' : '') },
        h('span', { class: 'rv-tag' }, LETTERS[di] + '.'), b.opts[orig],
        isPick ? h('span', { class: 'rv-tag ko', style: 'margin-left:8px' }, '(Bạn chọn)') : null,
        isRight ? h('span', { class: 'rv-tag ok', style: 'margin-left:8px' }, '(Đáp án đúng)') : null,
        why ? h('span', { class: 'why' }, why) : null);
    });
    sec.append(h('article', { class: 'review' },
      h('h4', null, `Câu ${i + 1} · [${tagLabel(q.m, q.tag)}] · ${LV[q.d] || ''}${q.ans == null ? ' · bạn chưa trả lời' : ''}`),
      h('div', { class: 'q-text' }, b.q), b.code ? codeBlock(b.code) : null, b.code ? codePanel(b, 'rv:' + b.id) : null, opts,
      h('div', { class: 'exp' }, h('b', null, 'Giải thích: '), b.exp || '')));
  }
  app.append(sec);
  app.append(weakBlock('Weak-spot Log cập nhật (dưới 70%, tích luỹ mọi bài)'));
  app.append(weakSpotBlock());

  // bước tiếp: theo kế hoạch; module dưới 60% thì gợi ý Ôn nhanh module đó
  const low = MOD_LIST.filter(m => ms[m] && pct(ms[m].c, ms[m].n) < 60);
  const box = h('section', { class: 'panel', id: 'res-next' }, h('h3', null, 'Gợi ý bước tiếp theo'));
  if (low.length) box.append(h('p', { id: 'res-low' }, `Module dưới 60%: ${low.join(', ')}. Nên Ôn nhanh ngay module đó trước khi làm bài tiếp.`));
  const acts = h('div', { class: 'row' });
  low.forEach(m => acts.append(h('button', { class: 'btn accent', id: 'btn-study-' + m, type: 'button', onclick: () => openStudyWith({ mods: chipIdsOfMod(m) }) }, `Ôn nhanh ${m}`)));
  const ps = nextPlanStep(), nxt = nextAfter(a.code);
  if (ps) {
    box.append(h('p', { id: 'res-plan' }, 'Bước kế tiếp trong kế hoạch: ', h('b', null, ps.label), ` (${ps.min} phút).`));
    acts.append(h('button', { class: low.length ? 'btn ghost' : 'btn', id: 'btn-next-test', type: 'button', onclick: () => planRun(ps.act) }, 'Làm bước này'));
  } else if (nxt) acts.append(h('button', { class: low.length ? 'btn ghost' : 'btn', id: 'btn-next-test', type: 'button', onclick: () => startTest(nxt) }, 'Bài tiếp theo: ' + nxt));
  else box.append(h('p', null, 'Bạn đã đi hết kế hoạch. Xem lại Weak-spot Log và luyện thêm ở Phòng code.'));
  acts.append(h('a', { class: 'btn ghost', href: '#home' }, 'Về kế hoạch'));
  box.append(acts);
  app.append(box);
}

// ---------------------------------------------------------------- lịch sử
function viewStats() {
  const list = store.attempts.slice().reverse();
  app.append(h('h2', null, 'Lịch sử làm bài'));
  if (memOnly) app.append(h('div', { class: 'notice info' }, 'Trình duyệt này không cho lưu dữ liệu: kết quả chỉ giữ trong phiên hiện tại.'));
  const hist = h('section', { class: 'panel', id: 'hist-list' });
  if (!list.length) hist.append(h('p', { class: 'muted' }, 'Chưa có bài nào. Hãy bắt đầu ở mục Kế hoạch.'));
  for (const a of list) {
    const ms = modStats(a), p = pct(a.correct, a.total);
    hist.append(h('div', { class: 'row', style: 'padding:10px 0;border-bottom:1px solid var(--line)' },
      h('div', { class: 'grow' },
        h('div', null, h('b', null, a.code), ' ', h('span', { class: 'muted small' }, fmtDate(a.ts) + ' · ' + fmtTime(a.used))),
        h('div', { class: 'row small', style: 'margin-top:4px' }, MOD_LIST.filter(m => ms[m]).map(m => h('span', { class: 'pill ' + barClass(pct(ms[m].c, ms[m].n)) }, `${m} ${pct(ms[m].c, ms[m].n)}%`)))),
      h('span', { class: 'pill ' + barClass(p) }, `${a.correct}/${a.total} · ${p}%`),
      h('button', { class: 'btn ghost sm', onclick: () => { ui.resultId = a.id; ui.auto = false; go('#result'); } }, 'Xem')));
  }
  app.append(hist);

  const tbl = h('section', { class: 'panel', id: 'tag-table' }, h('h3', null, 'Tỷ lệ đúng tích luỹ theo chủ đề'));
  const renderTags = () => {
    const rows = [...cumStats().values()].map(e => ({ ...e, p: e.c / e.n }));
    const k = ui.sort.k, dir = ui.sort.dir;
    rows.sort((x, y) => {
      const r = k === 'tag' ? tagLabel(x.m, x.tag).localeCompare(tagLabel(y.m, y.tag)) : k === 'n' ? x.n - y.n : x.p - y.p;
      return r * dir || x.key.localeCompare(y.key);
    });
    const th = (key, label, cls) => h('th', { class: cls || '', 'aria-sort': ui.sort.k === key ? (dir === 1 ? 'ascending' : 'descending') : 'none' },
      h('button', { type: 'button', onclick: () => { ui.sort = { k: key, dir: ui.sort.k === key ? -ui.sort.dir : 1 }; renderTags(); } }, label + (ui.sort.k === key ? (dir === 1 ? ' ▲' : ' ▼') : '')));
    const body = h('div', { class: 'tbl-wrap' }, rows.length ? h('table', null,
      h('thead', null, h('tr', null, th('tag', 'Chủ đề'), th('n', 'Đúng/Tổng', 'num'), th('pct', 'Tỷ lệ', 'num'))),
      h('tbody', null, rows.map(e => h('tr', null, h('td', null, tagLabel(e.m, e.tag)), h('td', { class: 'num' }, `${e.c}/${e.n}`),
        h('td', { class: 'num' }, h('span', { class: 'pill ' + barClass(Math.round(e.p * 100)) }, Math.round(e.p * 100) + '%')))))) : h('p', { class: 'muted' }, 'Chưa có dữ liệu.'));
    holder.replaceChildren(body);
  };
  const holder = h('div', { id: 'tag-holder' });
  tbl.append(h('p', { class: 'small muted' }, 'Bấm tiêu đề cột để sắp xếp. Số liệu gồm cả các câu làm ở chế độ Ôn nhanh.'), holder);
  renderTags();
  app.append(tbl);
  app.append(weakSpotBlock());

  app.append(h('section', { class: 'panel' }, h('h3', null, 'Dữ liệu'),
    h('p', { class: 'small muted' }, 'Xoá toàn bộ lịch sử, danh sách câu đã gặp, bài làm dở và bài code đã lưu trên trình duyệt này.'),
    h('button', { class: 'btn danger', id: 'btn-clear', onclick: () => showDialog({
      title: 'Xoá dữ liệu?',
      body: 'Toàn bộ lịch sử và thống kê sẽ bị xoá và không thể khôi phục.',
      actions: [{ label: 'Giữ lại' }, { label: 'Xoá hết', cls: 'danger', onClick: () => { store = freshStore(); save(); ui.resultId = null; route(); } }]
    }) }, 'Xoá dữ liệu')));
}

// ---------------------------------------------------------------- phòng code
let labs = null, labsErr = null, labsP = null;
const lab = { tab: 'js', jsId: 'free', sqlId: 'free', jsOut: null, sqlOut: null };
let alaState = 'idle', alaP = null;

function loadScript(src) {
  return new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = src; s.async = true;
    s.onload = () => res();
    s.onerror = () => { s.remove(); rej(new Error('load ' + src)); };
    document.head.appendChild(s);
  });
}
function ensureAla() {
  if (window.alasql) { alaState = 'ready'; return Promise.resolve(); }
  if (!alaP) {
    alaState = 'loading';
    alaP = ALA_URLS.reduce((p, u) => p.catch(() => loadScript(u)), Promise.reject())
      .then(() => { alaState = 'ready'; })
      .catch(e => { alaState = 'error'; alaP = null; throw e; });
  }
  return alaP;
}
function ensureLabs() {
  if (labs) return Promise.resolve();
  if (!labsP) {
    labsP = fetchJson('data/labs.json').then(async d => {
      const have = new Set(d.js.map(x => x.id));
      for (const e of await loadExtraJs()) if (!have.has(e.id)) { d.js.push(e); have.add(e.id); }
      labs = d;
    }).catch(e => { labsErr = e; labsP = null; throw e; });
  }
  return labsP;
}

// Hàm chạy code người dùng: được chuyển thành chuỗi để chạy trong Worker, nên KHÔNG được dùng biến ngoài.
function execJob(d) {
  var out = [];
  function fmt(v) {
    if (typeof v === 'string') return v;
    if (typeof v === 'function') return v.toString();
    if (typeof v === 'number' || typeof v === 'boolean' || typeof v === 'undefined' || v === null || typeof v === 'bigint' || typeof v === 'symbol') return String(v);
    if (v instanceof Error) return v.stack || String(v);
    try { var s = JSON.stringify(v); return s === undefined ? String(v) : s; } catch (e) { return String(v); }
  }
  function push(t, args) { out.push({ t: t, s: Array.prototype.map.call(args, fmt).join(' ') }); }
  var con = {
    log: function () { push('log', arguments); }, info: function () { push('log', arguments); },
    debug: function () { push('log', arguments); }, table: function () { push('log', arguments); },
    warn: function () { push('err', arguments); }, error: function () { push('err', arguments); }
  };
  var res = { out: out, error: null, tests: null };
  try {
    if (d.mode === 'run') {
      new Function('console', d.code)(con);
    } else {
      var f = new Function('console', d.code + '\n;return (typeof ' + d.fn + ' === "function") ? ' + d.fn + ' : undefined;')(con);
      if (typeof f !== 'function') { res.error = 'Không tìm thấy hàm ' + d.fn + '. Hãy khai báo function ' + d.fn + '(...).'; return res; }
      res.tests = d.tests.map(function (t) {
        var r = {};
        try {
          var got = f.apply(null, JSON.parse(JSON.stringify(t.args)));
          var a = JSON.stringify(got);
          r.pass = a === JSON.stringify(t.expect);
          r.got = a === undefined ? 'undefined' : a;
        } catch (e) { r.pass = false; r.got = 'Lỗi: ' + ((e && e.message) || e); }
        return r;
      });
    }
  } catch (e) { res.error = ((e && e.name) ? e.name + ': ' : '') + ((e && e.message) || String(e)); }
  return res;
}
function runJob(job) {
  return new Promise(resolve => {
    let w, url, done = false;
    const fin = r => { if (done) return; done = true; clearTimeout(timer); try { w && w.terminate(); } catch (e) { /* bỏ qua */ } if (url) URL.revokeObjectURL(url); resolve(r); };
    const src = execJob.toString() + ';self.onmessage=function(e){self.postMessage(execJob(e.data));};';
    const fallback = () => { const r = execJob(job); r.fallback = true; fin(r); };
    const timer = setTimeout(() => fin({ out: [], error: 'Quá 3 giây: chương trình đã bị dừng (có thể có vòng lặp vô hạn).', tests: null, timeout: true }), 3000);
    try {
      url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
      w = new Worker(url);
    } catch (e) { fallback(); return; }
    w.onmessage = e => fin(e.data);
    w.onerror = ev => { if (ev && ev.preventDefault) ev.preventDefault(); fallback(); };
    try { w.postMessage(job); } catch (e) { fallback(); }
  });
}

function splitSql(sql) {
  sql = sql.replace(/^\s*--.*$/gm, '');
  const out = [];
  let cur = '', q = null;
  for (const ch of sql) {
    if (q) { cur += ch; if (ch === q) q = null; }
    else if (ch === "'" || ch === '"' || ch === '`') { q = ch; cur += ch; }
    else if (ch === ';') { if (cur.trim()) out.push(cur); cur = ''; }
    else cur += ch;
  }
  if (cur.trim()) out.push(cur);
  return out;
}
let dbCounter = 0;
function execSql(sql) {
  const name = 'lab' + (++dbCounter);
  const db = new alasql.Database(name);
  try {
    for (const st of splitSql(labs.sql.schema)) db.exec(st);
    let last;
    for (const st of splitSql(sql)) last = db.exec(st);
    return last;
  } finally { try { delete alasql.databases[name]; } catch (e) { /* bỏ qua */ } }
}
const colsOf = rows => { const c = []; for (const r of rows) for (const k of Object.keys(r)) if (!c.includes(k)) c.push(k); return c; };
function normCell(v) {
  if (v === null || v === undefined || (typeof v === 'number' && isNaN(v))) return '\u2205';
  if (typeof v === 'number') return String(Math.round(v * 1e6) / 1e6);
  return String(v);
}
function compareRows(user, ref, ordered) {
  const cu = colsOf(user), cr = colsOf(ref);
  if (user.length !== ref.length) return `Số dòng khác nhau: kết quả của bạn có ${user.length} dòng, kết quả mong đợi có ${ref.length} dòng.`;
  if (user.length && cu.length !== cr.length) return `Số cột khác nhau: bạn trả về ${cu.length} cột, mong đợi ${cr.length} cột.`;
  const ku = user.map(r => cu.map(c => normCell(r[c])).join('\u0001'));
  const kr = ref.map(r => cr.map(c => normCell(r[c])).join('\u0001'));
  if (!ordered) { ku.sort(); kr.sort(); }
  for (let i = 0; i < ku.length; i++) if (ku[i] !== kr[i]) return ordered ? 'Giá trị hoặc thứ tự dòng chưa khớp (bài này yêu cầu đúng thứ tự).' : 'Có dòng/giá trị chưa khớp với kết quả mong đợi.';
  return null;
}
function sqlRows(res) { return Array.isArray(res) && res.every(r => r && typeof r === 'object') ? res : null; }
function sqlTable(rows) {
  if (!rows.length) return h('p', { class: 'muted small' }, '0 dòng.');
  const cols = colsOf(rows), shown = rows.slice(0, 200);
  return h('div', null,
    h('div', { class: 'tbl-wrap' }, h('table', { class: 'sql-table' },
      h('thead', null, h('tr', null, cols.map(c => h('th', null, c)))),
      h('tbody', null, shown.map(r => h('tr', null, cols.map(c => {
        const v = r[c];
        return h('td', null, v === null || v === undefined ? h('span', { class: 'nullv' }, 'NULL') : typeof v === 'object' ? JSON.stringify(v) : String(v));
      })))))),
    h('p', { class: 'small muted' }, `${rows.length} dòng${rows.length > 200 ? ' (hiển thị 200 dòng đầu)' : ''}.`));
}

function viewLab() {
  const panel = h('div', { id: 'lab-panel' });
  const tabs = h('div', { class: 'seg', role: 'tablist' },
    ['js', 'sql', 'tools'].map(t => h('button', { id: 'labtab-' + t, role: 'tab', type: 'button', 'aria-selected': lab.tab === t ? 'true' : 'false', onclick: () => { lab.tab = t; tabs.querySelectorAll('button').forEach(b => b.setAttribute('aria-selected', b.id === 'labtab-' + t ? 'true' : 'false')); renderLab(); } }, t === 'js' ? 'JavaScript' : t === 'sql' ? 'SQL' : 'Công cụ')));
  app.append(h('h2', null, 'Phòng code'),
    h('div', { class: 'notice info' }, 'C#, PHP và Java không chạy được trong trình duyệt ở đây; các ngôn ngữ đó được luyện qua câu hỏi đọc code trong bài thi. Hãy tập đọc kỹ từng dòng.'),
    tabs, panel);
  const renderLab = () => {
    panel.replaceChildren();
    if (lab.tab === 'tools') { renderTools(panel); return; }
    if (!labs) {
      panel.append(h('p', { class: 'muted', id: 'labs-loading' }, labsErr ? 'Không tải được data/labs.json.' : 'Đang tải bài tập…'));
      return;
    }
    (lab.tab === 'js' ? renderJsLab : renderSqlLab)(panel);
  };
  renderLab();
  ensureLabs().then(() => { if (routeName === 'lab') renderLab(); }).catch(() => { if (routeName === 'lab') renderLab(); });
  ensureAla().then(() => { if (routeName === 'lab' && lab.tab === 'sql') { const s = $('#sql-status'); if (s) { s.textContent = 'AlaSQL đã sẵn sàng.'; } } }).catch(() => { const s = $('#sql-status'); if (s) s.textContent = 'Không tải được AlaSQL (cần kết nối tới cdnjs.cloudflare.com hoặc cdn.jsdelivr.net).'; });
}

function renderJsLab(panel) {
  const ex = labs.js;
  const sel = h('select', { id: 'js-ex', 'aria-label': 'Chọn bài tập JavaScript' },
    h('option', { value: 'free' }, 'Sân chơi tự do'),
    ex.map(e => h('option', { value: e.id }, labLabel(e))));
  sel.value = ex.some(e => e.id === lab.jsId) || lab.jsId === 'free' ? lab.jsId : 'free';
  const desc = h('div', { id: 'js-desc' });
  const code = h('textarea', { id: 'js-code', class: 'editor', rows: '12', spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', 'aria-label': 'Trình soạn thảo JavaScript' });
  const out = h('pre', { class: 'out', id: 'js-out', 'aria-live': 'polite' }, 'Kết quả sẽ hiện ở đây.');
  const tests = h('ul', { class: 'test-list', id: 'js-tests' });
  const hintBox = h('div', { id: 'js-hintbox' });
  const solBox = h('div', { id: 'js-solbox' });
  const btnRun = h('button', { class: 'btn', id: 'js-run', type: 'button' }, 'Chạy');
  const btnGrade = h('button', { class: 'btn accent', id: 'js-grade', type: 'button' }, 'Chấm');
  const btnHint = h('button', { class: 'btn ghost', id: 'js-hint', type: 'button' }, 'Gợi ý');
  const btnSol = h('button', { class: 'btn ghost', id: 'js-sol', type: 'button' }, 'Xem lời giải');
  const btnReset = h('button', { class: 'btn ghost', id: 'js-reset', type: 'button' }, 'Đặt lại');
  const FREE = '// Sân chơi: thử code JavaScript tại đây\nconst arr = [3, 1, 2];\nconsole.log(arr.sort((a, b) => a - b));\n';
  const cur = () => ex.find(e => e.id === sel.value);
  let tabEsc = false;

  const load = () => {
    const e = cur();
    lab.jsId = sel.value;
    hintBox.replaceChildren(); solBox.replaceChildren(); tests.replaceChildren();
    out.textContent = 'Kết quả sẽ hiện ở đây.';
    desc.replaceChildren(e
      ? h('div', null, h('h3', null, e.title, ' ', h('span', { class: 'pill' }, LV[e.level] || e.level), e.mod ? [' ', h('span', { class: 'pill mod' }, e.mod)] : null, ' ', h('span', { class: 'pill good done-pill', hidden: !isDone(e.id) }, 'Đã đạt')), h('p', null, e.desc), h('p', { class: 'small muted' }, `Hàm cần viết: ${e.fn}. Có ${e.tests.length} test; so sánh kết quả bằng JSON.stringify.`))
      : h('p', { class: 'muted' }, 'Viết bất kỳ đoạn JavaScript nào và bấm Chạy. Dùng console.log để in kết quả. Không hỗ trợ setTimeout/setInterval (chương trình bị dừng sau 3 giây).'));
    code.value = store.drafts[sel.value] != null ? store.drafts[sel.value] : (e ? e.starter : FREE);
    btnGrade.disabled = !e; btnHint.disabled = !e; btnSol.disabled = !e;
  };
  let saveT = null;
  code.addEventListener('input', () => { store.drafts[sel.value] = code.value; clearTimeout(saveT); saveT = setTimeout(save, 400); });
  code.addEventListener('keydown', ev => {
    if (ev.key === 'Escape') { tabEsc = true; return; }
    if (ev.key === 'Tab' && !ev.shiftKey && !tabEsc) {
      ev.preventDefault();
      const s = code.selectionStart, e2 = code.selectionEnd;
      code.setRangeText('  ', s, e2, 'end');
      code.dispatchEvent(new Event('input'));
    } else if (ev.key !== 'Shift' && ev.key !== 'Tab') tabEsc = false;
    else if (ev.key === 'Tab') tabEsc = false;
  });
  sel.addEventListener('change', load);
  const showOut = r => {
    out.replaceChildren();
    if (r.fallback) out.append(h('div', { class: 'err' }, 'Cảnh báo: trình duyệt chặn Web Worker nên code chạy trực tiếp, không có giới hạn 3 giây.\n'));
    r.out.forEach(l => out.append(h('div', { class: l.t === 'err' ? 'err' : '' }, l.s)));
    if (r.error) out.append(h('div', { class: 'err' }, r.error));
    if (!r.out.length && !r.error) out.append('(không có đầu ra; dùng console.log để in giá trị)');
  };
  btnRun.addEventListener('click', async () => {
    btnRun.disabled = true; out.textContent = 'Đang chạy…';
    const r = await runJob({ mode: 'run', code: code.value });
    btnRun.disabled = false; showOut(r); tests.replaceChildren();
  });
  btnGrade.addEventListener('click', async () => {
    const e = cur(); if (!e) return;
    btnGrade.disabled = true; out.textContent = 'Đang chấm…';
    const r = await runJob({ mode: 'test', code: code.value, fn: e.fn, tests: e.tests });
    btnGrade.disabled = false; showOut(r);
    tests.replaceChildren();
    if (r.tests) {
      let ok = 0;
      r.tests.forEach((t, i) => {
        if (t.pass) ok++;
        const tt = e.tests[i];
        tests.append(h('li', { class: t.pass ? 'pass' : 'fail' },
          h('b', { class: t.pass ? 'ok' : 'ko' }, t.pass ? 'ĐẠT ' : 'SAI '), `${e.fn}(${tt.args.map(a => JSON.stringify(a)).join(', ')})`,
          t.pass ? null : h('div', null, `mong đợi: ${JSON.stringify(tt.expect)} · nhận được: ${t.got}`)));
      });
      tests.prepend(h('li', { id: 'js-summary', class: ok === r.tests.length ? 'pass' : 'fail' }, `Đạt ${ok}/${r.tests.length} test.`));
      if (ok === r.tests.length) { markDone(e.id); const o = [...sel.options].find(x => x.value === e.id); if (o) o.textContent = labLabel(e); const dp = desc.querySelector('.done-pill'); if (dp) dp.hidden = false; }
    }
  });
  btnHint.addEventListener('click', () => { const e = cur(); if (e) hintBox.replaceChildren(h('div', { class: 'notice info' }, h('b', null, 'Gợi ý: '), e.hint)); });
  btnSol.addEventListener('click', () => {
    const e = cur(); if (!e) return;
    if (solBox.firstChild) { solBox.replaceChildren(); btnSol.textContent = 'Xem lời giải'; return; }
    solBox.replaceChildren(h('p', { class: 'small muted', style: 'margin-top:8px' }, 'Lời giải tham khảo:'), codeBlock(e.solution));
    btnSol.textContent = 'Ẩn lời giải';
  });
  btnReset.addEventListener('click', () => { delete store.drafts[sel.value]; save(); load(); });
  panel.append(h('section', { class: 'panel' },
    h('label', { for: 'js-ex', class: 'small muted' }, `Bài tập · đã đạt ${ex.filter(e => isDone(e.id)).length}/${ex.length}`), sel, h('div', { style: 'height:10px' }), desc,
    code, h('p', { class: 'small muted' }, 'Phím Tab chèn 2 dấu cách. Nhấn Esc rồi Tab để rời khỏi ô soạn thảo.'),
    h('div', { class: 'lab-actions' }, btnRun, btnGrade, btnHint, btnSol, btnReset),
    hintBox, solBox, h('h3', null, 'Đầu ra'), out, tests));
  load();
}

function renderSqlLab(panel) {
  const tasks = labs.sql.tasks;
  const status = h('p', { class: 'small muted', id: 'sql-status', role: 'status' },
    alaState === 'ready' ? 'AlaSQL đã sẵn sàng.' : alaState === 'error' ? 'Không tải được AlaSQL (cần kết nối tới cdnjs.cloudflare.com hoặc cdn.jsdelivr.net).' : 'Đang tải AlaSQL…');
  const sel = h('select', { id: 'sql-ex', 'aria-label': 'Chọn bài tập SQL' },
    h('option', { value: 'free' }, 'Truy vấn tự do'),
    tasks.map(t => h('option', { value: t.id }, labLabel(t))));
  sel.value = tasks.some(t => t.id === lab.sqlId) || lab.sqlId === 'free' ? lab.sqlId : 'free';
  const desc = h('div', { id: 'sql-desc' });
  const code = h('textarea', { id: 'sql-code', class: 'editor', rows: '8', spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', 'aria-label': 'Trình soạn thảo SQL' });
  const res = h('div', { id: 'sql-result' });
  const solBox = h('div', { id: 'sql-solbox' });
  const btnRun = h('button', { class: 'btn', id: 'sql-run', type: 'button' }, 'Chạy');
  const btnGrade = h('button', { class: 'btn accent', id: 'sql-grade', type: 'button' }, 'Chấm');
  const btnSol = h('button', { class: 'btn ghost', id: 'sql-sol', type: 'button' }, 'Xem lời giải');
  const btnReset = h('button', { class: 'btn ghost', id: 'sql-reset', type: 'button' }, 'Đặt lại');
  const cur = () => tasks.find(t => t.id === sel.value);
  const FREE = 'SELECT * FROM employees;';
  let tabEsc = false;

  const load = () => {
    const t = cur();
    lab.sqlId = sel.value;
    solBox.replaceChildren(); res.replaceChildren(); btnSol.textContent = 'Xem lời giải';
    desc.replaceChildren(t
      ? h('div', null, h('h3', null, t.title, ' ', h('span', { class: 'pill' }, LV[t.level] || t.level), t.mod ? [' ', h('span', { class: 'pill mod' }, t.mod)] : null, ' ', h('span', { class: 'pill good done-pill', hidden: !isDone(t.id) }, 'Đã đạt')), h('p', null, t.desc), h('p', { class: 'small muted' }, t.ordered ? 'Bài này yêu cầu đúng thứ tự dòng.' : 'Thứ tự dòng không quan trọng. Kết quả được so sánh theo giá trị, không so tên cột.'))
      : h('p', { class: 'muted' }, 'Viết truy vấn SELECT (hoặc nhiều câu lệnh cách nhau bởi dấu chấm phẩy) trên các bảng bên dưới. Mỗi lần chạy dùng cơ sở dữ liệu mới nên INSERT/UPDATE không được giữ lại.'));
    code.value = store.drafts[sel.value] != null ? store.drafts[sel.value] : (t ? '' : FREE);
    btnGrade.disabled = !t; btnSol.disabled = !t;
  };
  let saveT = null;
  code.addEventListener('input', () => { store.drafts[sel.value] = code.value; clearTimeout(saveT); saveT = setTimeout(save, 400); });
  code.addEventListener('keydown', ev => {
    if (ev.key === 'Escape') { tabEsc = true; return; }
    if (ev.key === 'Tab' && !ev.shiftKey && !tabEsc) {
      ev.preventDefault();
      code.setRangeText('  ', code.selectionStart, code.selectionEnd, 'end');
      code.dispatchEvent(new Event('input'));
    } else if (ev.key !== 'Shift') tabEsc = false;
  });
  sel.addEventListener('change', load);

  const withAla = async fn => {
    res.replaceChildren(h('p', { class: 'muted' }, 'Đang chạy…'));
    try { await ensureAla(); } catch (e) { res.replaceChildren(h('div', { class: 'notice' }, 'Không tải được AlaSQL từ CDN nên chưa chạy được SQL.')); return; }
    status.textContent = 'AlaSQL đã sẵn sàng.';
    try { fn(); } catch (e) { res.replaceChildren(h('div', { class: 'notice', id: 'sql-error' }, 'Lỗi SQL: ' + (e && e.message ? e.message : String(e)))); }
  };
  const describe = r => {
    const rows = sqlRows(r);
    if (rows) return sqlTable(rows);
    return h('p', { class: 'muted' }, typeof r === 'number' ? `Câu lệnh đã chạy, ${r} dòng bị ảnh hưởng.` : 'Câu lệnh đã chạy.');
  };
  btnRun.addEventListener('click', () => withAla(() => {
    const r = execSql(code.value);
    res.replaceChildren(h('h3', null, 'Kết quả của bạn'), describe(r));
  }));
  btnGrade.addEventListener('click', () => withAla(() => {
    const t = cur(); if (!t) return;
    let user;
    try { user = execSql(code.value); }
    catch (e) { res.replaceChildren(h('div', { class: 'notice', id: 'sql-error' }, 'Lỗi SQL: ' + (e && e.message ? e.message : String(e)))); return; }
    const ref = sqlRows(execSql(t.solution)) || [];
    const ur = sqlRows(user);
    const why = ur ? compareRows(ur, ref, !!t.ordered) : 'Câu lệnh cuối cùng phải là SELECT trả về bảng kết quả.';
    if (!why) { markDone(t.id); const o = [...sel.options].find(x => x.value === t.id); if (o) o.textContent = labLabel(t); const dp = desc.querySelector('.done-pill'); if (dp) dp.hidden = false; }
    res.replaceChildren(
      h('div', { class: 'notice ' + (why ? '' : 'info'), id: 'sql-verdict' }, h('b', { class: why ? 'ko' : 'ok' }, why ? 'Chưa đúng. ' : 'ĐÚNG. '), why || 'Kết quả khớp với truy vấn mẫu.'),
      h('div', { class: 'two' },
        h('div', { style: 'min-width:0' }, h('h3', null, 'Kết quả của bạn'), ur ? sqlTable(ur) : describe(user)),
        h('div', { style: 'min-width:0' }, h('h3', null, 'Kết quả mong đợi'), sqlTable(ref))));
  }));
  btnSol.addEventListener('click', () => {
    const t = cur(); if (!t) return;
    if (solBox.firstChild) { solBox.replaceChildren(); btnSol.textContent = 'Xem lời giải'; return; }
    solBox.replaceChildren(h('p', { class: 'small muted', style: 'margin-top:8px' }, 'Lời giải tham khảo:'), codeBlock(t.solution));
    btnSol.textContent = 'Ẩn lời giải';
  });
  btnReset.addEventListener('click', () => { delete store.drafts[sel.value]; save(); load(); });

  panel.append(h('section', { class: 'panel' },
    h('div', { class: 'notice info' }, 'AlaSQL gần với SQL chuẩn nhưng không giống hệt MySQL, SQL Server hay Oracle (ví dụ: không có hàm cửa sổ, cú pháp LIMIT/TOP/ROWNUM khác nhau). Dùng để luyện tư duy truy vấn, đừng dựa vào nó để kiểm tra cú pháp riêng của từng hệ.'),
    status,
    h('label', { for: 'sql-ex', class: 'small muted' }, `Bài tập · đã đạt ${tasks.filter(t => isDone(t.id)).length}/${tasks.length}`), sel, h('div', { style: 'height:10px' }), desc,
    h('details', null, h('summary', null, 'Xem cấu trúc và dữ liệu mẫu'), h('pre', { class: 'code' }, h('code', null, labs.sql.schema))),
    code,
    h('div', { class: 'lab-actions' }, btnRun, btnGrade, btnSol, btnReset),
    solBox, res));
  load();
}

// ---------------------------------------------------------------- bài tập: tra cứu, trạng thái
function labLabel(e) {
  const d = isDone(e.id);
  return `${d ? '✓ ' : ''}[${LV[e.level] || e.level}${e.mod ? ' · ' + e.mod : ''}] ${e.title}${d ? ' · Đã đạt' : ''}`;
}
function findLab(id) {
  if (!labs) return null;
  const j = labs.js.find(e => e.id === id);
  if (j) return { kind: 'js', item: j };
  const t = labs.sql.tasks.find(e => e.id === id);
  return t ? { kind: 'sql', item: t } : null;
}
function openLab(id) {
  const f = findLab(id);
  if (!f) return;
  lab.tab = f.kind;
  if (f.kind === 'js') lab.jsId = id; else lab.sqlId = id;
  go('#lab');
}
function labCard(f) {
  const e = f.item, done = isDone(e.id);
  return h('article', { class: 'card lab-card', id: 'labcard-' + e.id },
    h('div', { class: 'row' },
      h('span', { class: 'pill' }, LV[e.level] || e.level),
      h('span', { class: 'pill mod' }, f.kind === 'js' ? 'JavaScript' : 'SQL'),
      e.mod ? h('span', { class: 'pill mod' }, e.mod) : null,
      done ? h('span', { class: 'pill good' }, '✓ Đã đạt') : null),
    h('h4', null, e.title),
    h('div', { class: 'small muted lab-desc' }, e.desc),
    h('div', { class: 'card-actions' }, h('button', { class: 'btn' + (done ? ' ghost' : ''), type: 'button', id: 'open-' + e.id, onclick: () => openLab(e.id) }, done ? 'Làm lại' : 'Làm ngay')));
}

// ---------------------------------------------------------------- công cụ: chmod, subnet, JWT
function bitsToOctal(b) { return [0, 1, 2].map(i => (b[i * 3] ? 4 : 0) + (b[i * 3 + 1] ? 2 : 0) + (b[i * 3 + 2] ? 1 : 0)).join(''); }
function bitsToSym(b) { return b.map((v, i) => (v ? 'rwx'[i % 3] : '-')).join(''); }
function octalToBits(s) {
  if (!/^[0-7]{3}$/.test(s)) return null;
  const b = [];
  for (const ch of s) { const n = Number(ch); b.push(!!(n & 4), !!(n & 2), !!(n & 1)); }
  return b;
}
function symToBits(s) {
  if (!/^([r-][w-][x-]){3}$/.test(s)) return null;
  return [...s].map(c => c !== '-');
}
function parseIPv4(s) {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(s);
  if (!m) return null;
  let n = 0;
  for (let i = 1; i <= 4; i++) { const v = Number(m[i]); if (v > 255) return null; n = n * 256 + v; }
  return n;
}
const ipStr = n => [24, 16, 8, 0].map(sh => (n >>> sh) & 255).join('.');
function subnetCalc(text) {
  const m = /^\s*(\S+?)\s*\/\s*(\d{1,2})\s*$/.exec(text);
  if (!m) return { error: 'Nhập theo dạng địa chỉ/prefix, ví dụ 192.168.10.70/26.' };
  const ip = parseIPv4(m[1]), p = Number(m[2]);
  if (ip === null) return { error: 'Địa chỉ IPv4 không hợp lệ: bốn số 0–255 cách nhau bằng dấu chấm.' };
  if (p > 32) return { error: 'Prefix phải từ 0 đến 32.' };
  const mask = p === 0 ? 0 : (0xFFFFFFFF << (32 - p)) >>> 0;
  const wild = (~mask) >>> 0;
  const net = (ip & mask) >>> 0, bc = (net | wild) >>> 0;
  const hosts = p === 32 ? 1 : p === 31 ? 2 : Math.pow(2, 32 - p) - 2;
  const first = p >= 31 ? net : net + 1, last = p >= 31 ? bc : bc - 1;
  return { ip: ipStr(ip), prefix: p, network: ipStr(net), broadcast: ipStr(bc), first: ipStr(first), last: ipStr(last), hosts, mask: ipStr(mask), wildcard: ipStr(wild), total: Math.pow(2, 32 - p) };
}
function b64urlDecode(s) {
  s = s.replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  const bin = atob(s);
  const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}
function b64urlEncode(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  bytes.forEach(b => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function jwtDecode(raw) {
  const tok = String(raw).trim().replace(/^Bearer\s+/i, '').replace(/\s+/g, '');
  if (!tok) return { empty: true };
  const parts = tok.split('.');
  if (parts.length !== 3) return { error: 'JWT phải có đúng 3 phần cách nhau bởi dấu chấm (header.payload.signature).' };
  const out = { sig: parts[2] };
  for (const [k, i] of [['header', 0], ['payload', 1]]) {
    try { out[k] = JSON.parse(b64urlDecode(parts[i])); }
    catch (e) { return { error: `Không giải mã được phần ${k}: không phải base64url của JSON UTF-8.` }; }
  }
  return out;
}
function copyText(txt, btn) {
  const done = () => { const o = btn.textContent; btn.textContent = 'Đã chép'; setTimeout(() => { btn.textContent = o; }, 1200); };
  try { navigator.clipboard.writeText(txt).then(done, () => { /* bỏ qua */ }); } catch (e) { /* bỏ qua */ }
}

function chmodTool() {
  const bits = Array(9).fill(false);
  const boxes = [];
  const oct = h('input', { type: 'text', id: 'chmod-octal', inputmode: 'numeric', maxlength: '3', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Số bát phân (octal)' });
  const sym = h('input', { type: 'text', id: 'chmod-sym', maxlength: '9', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Chuỗi ký hiệu rwx', class: 'mono' });
  const cmd = h('pre', { class: 'code', id: 'chmod-cmd' });
  const meaning = h('p', { class: 'small muted', id: 'chmod-meaning' });
  const msg = h('p', { class: 'small ko', id: 'chmod-msg', role: 'status' });
  const WHO = ['Chủ sở hữu', 'Nhóm', 'Người khác'], WHAT = ['đọc', 'ghi', 'thực thi'];
  const render = src => {
    boxes.forEach((b, i) => { b.checked = bits[i]; });
    if (src !== 'oct') oct.value = bitsToOctal(bits);
    if (src !== 'sym') sym.value = bitsToSym(bits);
    cmd.replaceChildren(h('code', null, `chmod ${bitsToOctal(bits)} file\n# ls -l: -${bitsToSym(bits)}  file`));
    meaning.textContent = [0, 1, 2].map(g => WHO[g] + ': ' + (WHAT.filter((_, k) => bits[g * 3 + k]).join(', ') || 'không quyền')).join(' · ');
    msg.textContent = '';
  };
  const grid = h('div', { class: 'perm-grid' }, WHO.map((who, g) => h('fieldset', { class: 'perm-row' },
    h('legend', null, who),
    WHAT.map((w, k) => {
      const i = g * 3 + k;
      const cb = h('input', { type: 'checkbox', id: 'chmod-' + 'ugo'[g] + 'rwx'[k], onchange: () => { bits[i] = cb.checked; render(); } });
      boxes[i] = cb;
      return h('label', { class: 'perm-cb' }, cb, h('span', null, `${'rwx'[k]} · ${w}`));
    }))));
  oct.addEventListener('input', () => {
    const b = octalToBits(oct.value.trim());
    if (!b) { msg.textContent = oct.value.trim() ? 'Cần đúng 3 chữ số từ 0 đến 7 (ví dụ 755).' : ''; return; }
    b.forEach((v, i) => { bits[i] = v; }); render('oct');
  });
  sym.addEventListener('input', () => {
    const b = symToBits(sym.value.trim());
    if (!b) { msg.textContent = sym.value.trim() ? 'Cần đúng 9 ký tự r, w, x hoặc - (ví dụ rwxr-xr-x).' : ''; return; }
    b.forEach((v, i) => { bits[i] = v; }); render('sym');
  });
  [true, true, true, true, false, true, true, false, true].forEach((v, i) => { bits[i] = v; });
  const el = h('section', { class: 'panel tool', id: 'tool-chmod' },
    h('h3', null, 'Máy tính chmod'),
    h('p', { class: 'small muted' }, 'Tick quyền, hoặc nhập số bát phân hay chuỗi rwx: ba dạng luôn đồng bộ với nhau. Mẹo: r=4, w=2, x=1.'),
    grid,
    h('div', { class: 'two' },
      h('div', null, h('label', { for: 'chmod-octal', class: 'small muted' }, 'Số bát phân'), oct),
      h('div', null, h('label', { for: 'chmod-sym', class: 'small muted' }, 'Ký hiệu (9 ký tự)'), sym)),
    msg, cmd, meaning);
  render();
  return el;
}

function subnetTool() {
  const inp = h('input', { type: 'text', id: 'subnet-in', value: '192.168.10.70/26', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Địa chỉ IPv4 và prefix' });
  const box = h('div', { id: 'subnet-out', role: 'status' });
  const run = () => {
    const r = subnetCalc(inp.value);
    if (r.error) { box.replaceChildren(h('div', { class: 'notice', id: 'subnet-err' }, r.error)); return; }
    const row = (k, v, id) => h('tr', null, h('th', { scope: 'row' }, k), h('td', { class: 'mono', id }, String(v)));
    box.replaceChildren(h('div', { class: 'tbl-wrap' }, h('table', { class: 'kv' }, h('tbody', null,
      row('Địa chỉ', r.ip + '/' + r.prefix, 'sn-ip'),
      row('Network', r.network, 'sn-network'),
      row('Broadcast', r.broadcast, 'sn-broadcast'),
      row('Host đầu', r.first, 'sn-first'),
      row('Host cuối', r.last, 'sn-last'),
      row('Số host dùng được', r.hosts, 'sn-hosts'),
      row('Netmask', r.mask, 'sn-mask'),
      row('Wildcard', r.wildcard, 'sn-wild'),
      row('Tổng địa chỉ', r.total, 'sn-total')))));
  };
  inp.addEventListener('input', run);
  const el = h('section', { class: 'panel tool', id: 'tool-subnet' },
    h('h3', null, 'Máy tính Subnet / CIDR'),
    h('p', { class: 'small muted' }, 'Nhập IPv4 kèm prefix, ví dụ 192.168.10.70/26. Với /31 có 2 host (liên kết điểm-điểm), /32 có 1 host.'),
    h('label', { for: 'subnet-in', class: 'small muted' }, 'IPv4/prefix'), inp, h('div', { style: 'height:10px' }), box);
  run();
  return el;
}

function jwtTool() {
  const ta = h('textarea', { id: 'jwt-in', rows: '5', class: 'mono', spellcheck: 'false', autocomplete: 'off', placeholder: 'eyJhbGciOi...', 'aria-label': 'JWT cần giải mã' });
  const box = h('div', { id: 'jwt-out', role: 'status' });
  const sample = () => {
    const now = Math.floor(Date.now() / 1000);
    return [b64urlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' })),
      b64urlEncode(JSON.stringify({ sub: '1234567890', name: 'Nguyễn Văn A', role: 'admin', iat: now, exp: now + 3600 })),
      'c2lnbmF0dXJlLWRlbW8'].join('.');
  };
  const when = v => typeof v === 'number' ? new Date(v * 1000).toLocaleString('vi-VN') : null;
  const run = () => {
    const r = jwtDecode(ta.value);
    if (r.empty) { box.replaceChildren(); return; }
    if (r.error) { box.replaceChildren(h('div', { class: 'notice', id: 'jwt-err' }, r.error)); return; }
    const times = ['iat', 'nbf', 'exp'].filter(k => typeof r.payload[k] === 'number').map(k => {
      let extra = '';
      if (k === 'exp') extra = r.payload.exp * 1000 < Date.now() ? ' · ĐÃ HẾT HẠN' : ' · còn hiệu lực';
      return h('li', null, h('b', null, k), ': ', when(r.payload[k]) + extra);
    });
    box.replaceChildren(
      h('h4', null, 'Header'), h('pre', { class: 'code', id: 'jwt-header' }, h('code', null, JSON.stringify(r.header, null, 2))),
      h('h4', null, 'Payload'), h('pre', { class: 'code', id: 'jwt-payload' }, h('code', null, JSON.stringify(r.payload, null, 2))),
      times.length ? h('ul', { class: 'small', id: 'jwt-times' }, times) : null,
      h('div', { class: 'notice info', id: 'jwt-note' }, 'Chữ ký (signature) KHÔNG được xác minh ở đây: công cụ chỉ giải mã base64url. Đừng tin nội dung payload nếu chưa kiểm tra chữ ký ở phía server. Token không được gửi đi đâu cả.'));
  };
  ta.addEventListener('input', run);
  const el = h('section', { class: 'panel tool', id: 'tool-jwt' },
    h('h3', null, 'Giải mã JWT'),
    h('p', { class: 'small muted' }, 'Dán token để xem header và payload (chạy hoàn toàn trên trình duyệt, không gọi mạng).'),
    ta,
    h('div', { class: 'lab-actions' }, h('button', { class: 'btn ghost', type: 'button', id: 'jwt-sample', onclick: () => { ta.value = sample(); run(); } }, 'Dùng token mẫu'),
      h('button', { class: 'btn ghost', type: 'button', onclick: () => { ta.value = ''; run(); } }, 'Xoá')),
    box);
  return el;
}
const TOOLS = {
  chmod: { title: 'Máy tính chmod', desc: 'Đổi qua lại giữa quyền rwx, số bát phân và lệnh chmod.', build: chmodTool },
  subnet: { title: 'Máy tính Subnet / CIDR', desc: 'Từ IP/prefix ra network, broadcast, dải host, netmask, wildcard.', build: subnetTool },
  jwt: { title: 'Giải mã JWT', desc: 'Xem header, payload và thời hạn exp/iat của token.', build: jwtTool }
};
function renderTools(panel) {
  put(panel, h('p', { class: 'muted small' }, 'Ba công cụ nhỏ cho các câu hỏi về Linux, mạng và bảo mật. Tất cả chạy tại chỗ trên trình duyệt.'),
    Object.keys(TOOLS).map(k => TOOLS[k].build()));
}

// ---------------------------------------------------------------- ô viết nháp / chạy thử code trong câu hỏi
const scratch = new Map();
function codePanel(q, key) {
  const lang = String(q.lang || '').toLowerCase();
  const isJs = lang === 'js' || lang === 'javascript', isSql = lang === 'sql';
  const ed = h('textarea', { class: 'editor code-ed', rows: '8', spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', 'aria-label': 'Ô viết nháp code' });
  ed.value = scratch.has(key) ? scratch.get(key) : q.code;
  const out = h('pre', { class: 'out', 'aria-live': 'polite' }, 'Kết quả sẽ hiện ở đây.');
  let tabEsc = false;
  ed.addEventListener('input', () => scratch.set(key, ed.value));
  ed.addEventListener('keydown', ev => {
    if (ev.key === 'Escape') { tabEsc = true; return; }
    if (ev.key === 'Tab' && !ev.shiftKey && !tabEsc) {
      ev.preventDefault();
      ed.setRangeText('  ', ed.selectionStart, ed.selectionEnd, 'end');
      ed.dispatchEvent(new Event('input'));
    } else if (ev.key !== 'Shift') tabEsc = false;
  });
  const btnRun = h('button', { class: 'btn', type: 'button', 'data-role': 'code-run' }, 'Chạy');
  const btnReset = h('button', { class: 'btn ghost', type: 'button', onclick: () => { ed.value = q.code; scratch.delete(key); } }, 'Đặt lại code gốc');
  if (isJs) {
    btnRun.addEventListener('click', async () => {
      btnRun.disabled = true; out.textContent = 'Đang chạy…';
      const r = await runJob({ mode: 'run', code: ed.value });
      btnRun.disabled = false; out.replaceChildren();
      if (r.fallback) out.append(h('div', { class: 'err' }, 'Cảnh báo: trình duyệt chặn Web Worker nên code chạy trực tiếp.\n'));
      r.out.forEach(l => out.append(h('div', { class: l.t === 'err' ? 'err' : '' }, l.s)));
      if (r.error) out.append(h('div', { class: 'err' }, r.error));
      if (!r.out.length && !r.error) out.append('(không có đầu ra; dùng console.log để in giá trị)');
    });
  } else if (isSql) {
    btnRun.addEventListener('click', async () => {
      btnRun.disabled = true; out.textContent = 'Đang chạy…';
      try {
        await ensureLabs(); await ensureAla();
        const r = execSql(ed.value), rows = sqlRows(r);
        out.replaceChildren(rows ? sqlTable(rows) : typeof r === 'number' ? `Câu lệnh đã chạy, ${r} dòng bị ảnh hưởng.` : 'Câu lệnh đã chạy.');
      } catch (e) {
        out.replaceChildren(h('div', { class: 'err' }, 'Lỗi: ' + (e && e.message ? e.message : 'không tải được AlaSQL hoặc dữ liệu mẫu (cần kết nối CDN).')));
      }
      btnRun.disabled = false;
    });
  }
  const runnable = isJs || isSql;
  return h('details', { class: 'code-space' },
    h('summary', null, 'Chạy thử / viết nháp'),
    h('div', { class: 'code-space-in' },
      ed,
      h('p', { class: 'small muted' }, runnable
        ? (isSql ? 'Dữ liệu mẫu của Phòng code, có thể khác bảng trong đề. ' : '') + 'Phím Tab chèn 2 dấu cách; nhấn Esc rồi Tab để rời ô. Nội dung nháp được giữ khi chuyển câu.'
        : 'Ngôn ngữ này chưa chạy được trên trình duyệt — tự dò kết quả rồi chọn đáp án.'),
      h('div', { class: 'lab-actions' }, runnable ? btnRun : null, btnReset),
      runnable ? out : null));
}

// ---------------------------------------------------------------- ôn tập
function reviewKeysFor(t) {
  const subs = new Map();
  for (const q of BANK) {
    const k = tagKey(q.m, q.tag);
    if (!subs.has(k)) subs.set(k, new Set());
    if (q.sub) subs.get(k).add(q.sub);
  }
  const all = new Set([...subs.keys(), ...Object.keys(REVIEW ? REVIEW.tags : {})]);
  const quota = t.quota || MOD_LIST.map(m => ({ m }));
  return [...all].filter(k => {
    const m = k.split('|')[0], sb = subs.get(k);
    return quota.some(qt => qt.m === m && (!qt.sub || !sb || !sb.size || sb.has(qt.sub)));
  });
}
function reviewSection(k, e, weak) {
  const i = k.indexOf('|'), m = k.slice(0, i), tag = k.slice(i + 1);
  const pts = Array.isArray(e.points) ? e.points : [], traps = Array.isArray(e.traps) ? e.traps : [];
  const body = h('div', { class: 'rv-body' },
    pts.length ? h('ul', null, pts.map(p => h('li', null, String(p)))) : null,
    e.code ? codeBlock(String(e.code)) : null,
    traps.length ? h('div', { class: 'traps' }, h('b', null, 'Bẫy hay gặp'), h('ul', null, traps.map(p => h('li', null, String(p))))) : null,
    h('div', { class: 'row' }, h('button', { class: 'btn ghost sm', type: 'button', 'data-role': 'study-topic', onclick: () => openStudyTag(k) }, 'Ôn nhanh chủ đề này')));
  const det = h('details', { class: 'rv-sec', 'data-key': k },
    h('summary', null, h('span', { class: 'sec-title' }, `${m} · ${e.title || tag}`),
      weak ? h('span', { class: 'pill bad' }, `Điểm yếu của anh · ${pct(weak.c, weak.n)}%`) : null),
    body);
  det._text = [k, e.title, ...pts, e.code, ...traps].join(' ').toLowerCase();
  return det;
}
function viewReview(slug) {
  const t = testBySlug(slug);
  if (!t) { go('#home'); return; }
  const rv = REVIEW && REVIEW.tests[t.code];
  const weakMap = new Map(weakTags().map((e, i) => [e.key, { c: e.c, n: e.n, i }]));
  app.append(h('div', { class: 'row', style: 'margin-bottom:8px' }, h('a', { class: 'btn ghost sm', href: '#home' }, '← Kế hoạch'),
    h('a', { class: 'btn ghost sm', id: 'to-practice', href: '#practice-' + slugOf(t.code) }, 'Thực hành bài này')));
  app.append(h('h2', null, `Ôn tập · ${t.code}`), h('p', { class: 'muted' }, t.name));
  if (rv && rv.focus) app.append(h('div', { class: 'notice info', id: 'rv-focus' }, h('b', null, 'Trọng tâm: '), String(rv.focus)));
  const keys = reviewKeysFor(t).filter(k => REVIEW && REVIEW.tags[k]);
  keys.sort((a, b) => {
    const wa = weakMap.get(a), wb = weakMap.get(b);
    if (wa && wb) return wa.c / wa.n - wb.c / wb.n || a.localeCompare(b);
    if (wa) return -1; if (wb) return 1;
    return a.localeCompare(b);
  });
  if (!keys.length) {
    app.append(h('div', { class: 'panel' }, h('p', { class: 'muted', id: 'rv-empty' }, REVIEW ? 'Chưa có phiếu ôn tập cho bài này.' : 'Chưa tải được phiếu ôn tập (data/review.json).')));
  } else {
    const inp = h('input', { type: 'text', id: 'rv-search', placeholder: 'Tìm trong phiếu ôn tập…', autocomplete: 'off', 'aria-label': 'Tìm trong phiếu ôn tập' });
    const cnt = h('p', { class: 'small muted', id: 'rv-count', role: 'status' });
    const secs = keys.map((k, i) => { const d = reviewSection(k, REVIEW.tags[k], weakMap.get(k)); if (i === 0) d.open = true; return d; });
    const noHit = h('p', { class: 'muted', id: 'rv-nohit', hidden: true }, 'Không có phần nào khớp.');
    const filter = () => {
      const q = inp.value.trim().toLowerCase();
      let n = 0;
      secs.forEach((d, i) => {
        const hit = !q || d._text.includes(q);
        d.hidden = !hit;
        if (hit) n++;
        d.open = q ? hit : i === 0;
      });
      noHit.hidden = n > 0;
      cnt.textContent = `${n}/${secs.length} chủ đề`;
    };
    inp.addEventListener('input', filter);
    app.append(h('section', { class: 'panel' }, h('label', { for: 'rv-search', class: 'small muted' }, 'Tìm kiếm'), inp, cnt), h('div', { id: 'rv-list' }, secs), noHit);
    filter();
  }
  app.append(h('div', { class: 'row', style: 'margin-top:14px' },
    h('button', { class: 'btn accent', id: 'rv-start', type: 'button', onclick: () => startTest(t.code) }, 'Làm bài ngay')));
}

// ---------------------------------------------------------------- thực hành theo bài
function viewPractice(slug) {
  const t = testBySlug(slug);
  if (!t) { go('#home'); return; }
  const rv = REVIEW && REVIEW.tests[t.code];
  app.append(h('div', { class: 'row', style: 'margin-bottom:8px' }, h('a', { class: 'btn ghost sm', href: '#home' }, '← Kế hoạch'),
    h('a', { class: 'btn ghost sm', id: 'to-review', href: '#review-' + slugOf(t.code) }, 'Ôn tập bài này'),
    h('button', { class: 'btn sm', type: 'button', id: 'pr-start', onclick: () => startTest(t.code) }, 'Làm bài ngay')));
  app.append(h('h2', null, `Thực hành · ${t.code}`), h('p', { class: 'muted' }, t.name));
  const labIds = rv && Array.isArray(rv.labs) ? rv.labs : [];
  const toolIds = rv && Array.isArray(rv.tools) ? rv.tools.filter(k => TOOLS[k]) : [];
  const box = h('div', { id: 'practice-labs' });
  app.append(h('h3', null, 'Bài tập đề xuất'), box);
  if (!labIds.length) box.append(h('p', { class: 'muted' }, 'Chưa có bài tập gợi ý cho bài này. Bạn vẫn có thể luyện tự do ở Phòng code.'));
  else {
    box.append(h('p', { class: 'muted', id: 'practice-loading' }, 'Đang tải bài tập…'));
    ensureLabs().then(() => {
      if (routeName !== 'practice') return;
      const items = labIds.map(findLab).filter(Boolean);
      box.replaceChildren(items.length
        ? h('div', null, h('p', { class: 'small muted', id: 'practice-stat' }, `Đã đạt ${items.filter(f => isDone(f.item.id)).length}/${items.length} bài.`), h('div', { class: 'cards' }, items.map(labCard)))
        : h('p', { class: 'muted' }, 'Các bài gợi ý chưa có trong Phòng code.'));
    }).catch(() => { if (routeName === 'practice') box.replaceChildren(h('p', { class: 'muted' }, 'Không tải được data/labs.json.')); });
  }
  if (toolIds.length) {
    app.append(h('h3', null, 'Công cụ gợi ý'));
    toolIds.forEach(k => {
      app.append(h('details', { class: 'tool-card', id: 'tool-card-' + k },
        h('summary', null, h('span', { class: 'sec-title' }, TOOLS[k].title), h('span', { class: 'small muted' }, TOOLS[k].desc)),
        TOOLS[k].build()));
    });
  }
  app.append(h('div', { class: 'row', style: 'margin-top:14px' }, h('a', { class: 'btn ghost', href: '#lab', id: 'to-lab' }, 'Mở Phòng code')));
}

// ---------------------------------------------------------------- Ôn nhanh (chọn đáp án là thấy đúng/sai ngay)
const CHIPS = [
  { id: 'M1', m: 'M1', label: 'M1 · CSDL & SQL' },
  { id: 'M2:OOP', m: 'M2', label: 'M2 · OOP & Patterns' },
  { id: 'M2:DSA', m: 'M2', label: 'M2 · DSA & Big-O' },
  { id: 'M3', m: 'M3', label: 'M3 · Web, API, Security' },
  { id: 'M4', m: 'M4', label: 'M4 · Mạng, Linux, Git' },
  { id: 'M5', m: 'M5', label: 'M5 · IQ & Logic' },
  { id: 'M6', m: 'M6', label: 'M6 · Hệ sinh thái VNPT' },
  { id: 'M7', m: 'M7', label: 'M7 · Tiếng Anh IT' }
];
const chipOf = q => (q.m === 'M2' ? (q.sub === 'DSA' ? 'M2:DSA' : 'M2:OOP') : q.m);
const STUDY_N = [10, 20, 30, 0];
const STUDY_D = [['all', 'Tất cả'], ['E', 'Dễ'], ['M', 'Vừa'], ['H', 'Khó']];
const dayKey = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const studyToday = () => (store.study.today && store.study.today.d === dayKey() ? Number(store.study.today.n) || 0 : 0);

function studyHomePanel() {
  return h('section', { class: 'panel study-hero', id: 'study-home' },
    h('h2', null, 'Ôn nhanh · xem đáp án ngay'),
    h('p', { class: 'muted' }, 'Chọn đáp án là thấy đúng/sai và lời giải ngay, không bấm giờ. Chọn theo module, chủ đề, độ khó hoặc ôn lại câu sai. Không tính vào lịch sử bài thi.'),
    h('div', { class: 'row' },
      h('a', { class: 'btn accent', id: 'btn-study', href: '#study' }, store.study.cur ? 'Tiếp tục Ôn nhanh' : 'Bắt đầu ôn nhanh'),
      h('span', { class: 'small muted' }, `Hôm nay: ${studyToday()} câu`)));
}
function chipsForTag(k) {
  const set = new Set();
  for (const q of BANK) if (tagKey(q.m, q.tag) === k) set.add(chipOf(q));
  if (!set.size) CHIPS.filter(c => c.m === k.split('|')[0]).forEach(c => set.add(c.id));
  return [...set];
}
function openStudyWith(pre0) {
  const go2 = () => {
    store.study.cur = null;
    const pre = Object.assign({}, pre0);
    const allMods = CHIPS.map(c => c.id);
    let note = '';
    if (pre.weak) {
      const keys = weakTags().map(e => e.key).filter(k => BANK.some(q => tagKey(q.m, q.tag) === k));
      if (keys.length) {
        const mods = new Set(); keys.forEach(k => chipsForTag(k).forEach(x => mods.add(x)));
        pre.mods = [...mods]; pre.tags = keys; note = `Đã chọn ${keys.length} chủ đề dưới 70%.`;
      } else { pre.mods = allMods; pre.tags = []; note = 'Chưa có chủ đề nào dưới 70% (cần ít nhất 2 câu đã làm trong chủ đề), nên đang chọn tất cả module. Làm một bài Quiz trước sẽ có gợi ý chính xác hơn.'; }
    }
    if (pre.only === 'wrong') {
      pre.mods = allMods; pre.tags = [];
      const n = wrongIdSet().size;
      if (n) note = `Có ${n} câu đã làm sai.`; else { pre.only = 'all'; note = 'Chưa có câu nào làm sai nên đang chọn tất cả câu.'; }
    }
    if (!Array.isArray(pre.mods)) pre.mods = allMods;
    save();
    ui.studyPre = { mods: pre.mods, tags: Array.isArray(pre.tags) ? pre.tags : [], only: pre.only, n: pre.n };
    ui.studyNote = note;
    try { sessionStorage.setItem('lts.studyPre', JSON.stringify(ui.studyPre)); } catch (e) { /* bỏ qua */ }
    go('#study');
  };
  if (store.study.cur) {
    showDialog({ title: 'Đang có phiên Ôn nhanh dở', body: 'Mở phiên mới sẽ bỏ phiên đang dở (các câu đã trả lời vẫn được tính vào thống kê).',
      actions: [{ label: 'Giữ phiên cũ' }, { label: 'Bỏ và mở phiên mới', cls: 'accent', onClick: go2 }] });
  } else go2();
}
const openStudyTag = k => openStudyWith({ mods: chipsForTag(k), tags: [k] });
function readStudySetup() {
  const o = { mods: CHIPS.map(c => c.id), tags: [], only: 'all', d: 'all', n: 20, shuffle: true };
  const s = store.study.setup;
  if (isObj(s)) {
    if (Array.isArray(s.mods)) { const m = s.mods.filter(x => CHIPS.some(c => c.id === x)); if (m.length || s.mods.length === 0) o.mods = m; }
    if (Array.isArray(s.tags)) o.tags = s.tags.filter(x => typeof x === 'string');
    if (['all', 'wrong', 'unseen'].includes(s.only)) o.only = s.only;
    if (['all', 'E', 'M', 'H'].includes(s.d)) o.d = s.d;
    if (STUDY_N.includes(s.n)) o.n = s.n;
    if (typeof s.shuffle === 'boolean') o.shuffle = s.shuffle;
  }
  let pre = ui.studyPre; ui.studyPre = null;
  if (!pre) { try { const r = sessionStorage.getItem('lts.studyPre'); if (r) pre = JSON.parse(r); } catch (e) { /* bỏ qua */ } }
  try { sessionStorage.removeItem('lts.studyPre'); } catch (e) { /* bỏ qua */ }
  if (isObj(pre) && Array.isArray(pre.mods)) {
    const m = pre.mods.filter(x => CHIPS.some(c => c.id === x));
    if (m.length) {
      o.mods = m; o.tags = Array.isArray(pre.tags) ? pre.tags.filter(x => typeof x === 'string') : [];
      o.only = ['wrong', 'unseen'].includes(pre.only) ? pre.only : 'all'; o.d = 'all';
      if (STUDY_N.includes(pre.n)) o.n = pre.n;
    }
  }
  return o;
}
function studyFilter(o, wrong, withTags) {
  const mods = new Set(o.mods), tags = new Set(o.tags);
  return BANK.filter(q => mods.has(chipOf(q)) && (o.d === 'all' || q.d === o.d) &&
    (o.only === 'all' || (o.only === 'wrong' ? wrong.has(q.id) : !store.seen[q.id])) &&
    (!withTags || !tags.size || tags.has(tagKey(q.m, q.tag))));
}
function scopeLabel(o) {
  const all = o.mods.length === CHIPS.length;
  const parts = [!o.mods.length ? 'Chưa chọn module' : all ? 'Mọi module' : CHIPS.filter(c => o.mods.includes(c.id)).map(c => c.id.replace(':', ' ')).join(', ')];
  if (o.tags.length) parts.push(o.tags.length === 1 ? o.tags[0].replace('|', ' - ') : o.tags.length + ' chủ đề');
  if (o.only === 'wrong') parts.push('câu đã làm sai'); else if (o.only === 'unseen') parts.push('câu chưa gặp');
  if (o.d !== 'all') parts.push(LV[o.d]);
  return parts.join(' · ');
}
function newStudySession(qs, label, shuf) {
  store.study.cur = {
    startedAt: Date.now(), label, idx: 0,
    items: qs.map(q => ({ id: q.id, perm: shuf ? makePerm(q) : [0, 1, 2, 3], ans: null, ok: null, flag: false, skipped: false, sec: 0 }))
  };
  save();
}
function recordStudy(q, ok) {
  const S = store.study, now = Date.now(), k = tagKey(q.m, q.tag);
  const e = isObj(S.tags[k]) ? S.tags[k] : (S.tags[k] = { c: 0, n: 0 });
  e.n = (e.n || 0) + 1; if (ok) e.c = (e.c || 0) + 1;
  if (ok) { delete S.wrong[q.id]; S.fixed[q.id] = now; } else S.wrong[q.id] = now;
  store.seen[q.id] = now;
  const dk = dayKey();
  if (S.today.d !== dk) S.today = { d: dk, n: 0 };
  S.today.n++;
  save();
}

function viewStudy() {
  const S = store.study;
  if (S.cur) {
    S.cur.items = S.cur.items.filter(x => isObj(x) && BYID.has(x.id) && Array.isArray(x.perm));
    if (!S.cur.items.length) { S.cur = null; save(); }
  }
  if (S.cur) studyPlay(); else studySetup();
}

function studySetup() {
  const o = readStudySetup();
  const wrong = wrongIdSet();
  const cum = cumStats();
  const persist = () => { store.study.setup = { mods: o.mods.slice(), tags: o.tags.slice(), only: o.only, d: o.d, n: o.n, shuffle: o.shuffle }; save(); };
  const msg = h('p', { class: 'small', id: 'su-msg', role: 'status' });
  if (ui.studyNote) { msg.textContent = ui.studyNote; ui.studyNote = ''; }
  const chipBox = h('div', { class: 'chips', id: 'su-mods', role: 'group', 'aria-label': 'Chọn module' });
  const tagBox = h('div', { class: 'tag-list', id: 'su-tags', role: 'group', 'aria-label': 'Chọn chủ đề' });
  const sumBox = h('p', { class: 'su-sum', id: 'su-sum', role: 'status' });
  const btnStart = h('button', { class: 'btn accent', id: 'su-start', type: 'button' }, 'Bắt đầu ôn');
  const chipBtns = CHIPS.map(c => {
    const n = BANK.filter(q => chipOf(q) === c.id).length;
    const b = h('button', { class: 'chip', type: 'button', id: 'chip-' + c.id.replace(':', '-'), 'aria-pressed': 'false', onclick: () => {
      const i = o.mods.indexOf(c.id);
      if (i >= 0) o.mods.splice(i, 1); else o.mods.push(c.id);
      msg.textContent = ''; persist(); sync();
    } }, `${c.label} (${n})`);
    b.disabled = !n;
    return { c, b };
  });
  chipBox.append(...chipBtns.map(x => x.b));

  const segGroup = (id, label, items, get, set) => {
    const btns = items.map(([v, t]) => h('button', { type: 'button', 'data-v': String(v), 'aria-pressed': 'false', onclick: () => { set(v); msg.textContent = ''; persist(); sync(); } }, t));
    const el = h('div', { class: 'seg', id, role: 'group', 'aria-label': label }, btns);
    return { el, upd: () => btns.forEach((b, i) => b.setAttribute('aria-pressed', String(items[i][0]) === String(get()) ? 'true' : 'false')) };
  };
  const dSeg = segGroup('su-diff', 'Độ khó', STUDY_D, () => o.d, v => { o.d = v; });
  const nSeg = segGroup('su-count', 'Số câu', [[10, '10 câu'], [20, '20 câu'], [30, '30 câu'], [0, 'Tất cả']], () => o.n, v => { o.n = Number(v); });
  const shuf = h('input', { type: 'checkbox', id: 'su-shuffle', onchange: () => { o.shuffle = shuf.checked; persist(); } });
  shuf.checked = o.shuffle;

  const presetDefs = [
    { id: 'pre-weak', label: 'Điểm yếu của anh', run: () => {
      const weak = weakTags();
      if (!weak.length) { msg.textContent = 'Chưa có chủ đề nào dưới 70% (cần ít nhất 2 câu đã làm trong chủ đề). Hãy làm vài câu trước.'; return false; }
      const keys = weak.map(e => e.key).filter(k => BANK.some(q => tagKey(q.m, q.tag) === k));
      if (!keys.length) { msg.textContent = 'Các chủ đề yếu chưa có câu trong ngân hàng.'; return false; }
      const mods = new Set(); keys.forEach(k => chipsForTag(k).forEach(x => mods.add(x)));
      o.mods = [...mods]; o.tags = keys; o.only = 'all'; o.d = 'all';
      msg.textContent = `Đã chọn ${keys.length} chủ đề dưới 70%.`; return true;
    } },
    { id: 'pre-wrong', label: 'Câu đã làm sai', on: () => o.only === 'wrong', run: () => {
      if (!wrong.size) { msg.textContent = 'Chưa có câu nào làm sai.'; return false; }
      o.mods = CHIPS.map(c => c.id); o.tags = []; o.only = 'wrong'; o.d = 'all'; msg.textContent = `Có ${wrong.size} câu đã làm sai.`; return true;
    } },
    { id: 'pre-unseen', label: 'Câu chưa gặp', on: () => o.only === 'unseen', run: () => {
      if (!BANK.some(q => !store.seen[q.id])) { msg.textContent = 'Anh đã gặp hết các câu trong ngân hàng.'; return false; }
      o.mods = CHIPS.map(c => c.id); o.tags = []; o.only = 'unseen'; o.d = 'all'; msg.textContent = ''; return true;
    } },
    { id: 'pre-all', label: 'Tất cả', on: () => o.only === 'all' && !o.tags.length && o.d === 'all' && o.mods.length === CHIPS.length, run: () => {
      o.mods = CHIPS.map(c => c.id); o.tags = []; o.only = 'all'; o.d = 'all'; msg.textContent = ''; return true;
    } }
  ];
  const presetBtns = presetDefs.map(p => h('button', { class: 'chip', type: 'button', id: p.id, 'aria-pressed': 'false', onclick: () => { if (p.run()) { persist(); sync(); } } }, p.label));

  function tagCounts() {
    const pool = studyFilter(o, wrong, false), cnt = new Map();
    pool.forEach(q => { const k = tagKey(q.m, q.tag); cnt.set(k, (cnt.get(k) || 0) + 1); });
    return cnt;
  }
  function updSummary() {
    const pool = studyFilter(o, wrong, true), N = pool.length, take = o.n ? Math.min(o.n, N) : N;
    sumBox.replaceChildren(h('b', null, `${N} câu phù hợp`), ` · sẽ ôn ${take} câu`, h('span', { class: 'muted' }, ` · ${scopeLabel(o)}`));
    btnStart.disabled = N === 0;
  }
  function buildTags() {
    const cnt = tagCounts();
    const mods = new Set(o.mods), seen = new Map();
    BANK.forEach(q => { if (mods.has(chipOf(q))) seen.set(tagKey(q.m, q.tag), { m: q.m, tag: q.tag }); });
    o.tags = o.tags.filter(k => seen.has(k));
    const list = [...seen.entries()].sort((a, b) => a[1].m.localeCompare(b[1].m) || a[1].tag.localeCompare(b[1].tag, 'vi'));
    tagBox.replaceChildren();
    if (!list.length) { tagBox.append(h('p', { class: 'muted small' }, 'Chọn ít nhất một module để xem chủ đề.')); return; }
    for (const [k, e] of list) {
      const st = cum.get(k), n = cnt.get(k) || 0, p = st ? pct(st.c, st.n) : null;
      const b = h('button', { class: 'tag-row' + (n ? '' : ' zero'), type: 'button', 'data-key': k, 'aria-pressed': o.tags.includes(k) ? 'true' : 'false', onclick: () => {
        const i = o.tags.indexOf(k);
        if (i >= 0) o.tags.splice(i, 1); else o.tags.push(k);
        b.setAttribute('aria-pressed', i >= 0 ? 'false' : 'true');
        msg.textContent = ''; persist(); updSummary(); updPresets();
      } },
        h('span', { class: 'tick', 'aria-hidden': 'true' }),
        h('span', { class: 'tr-name' }, tagLabel(e.m, e.tag)),
        h('span', { class: 'tr-meta' }, `${n} câu · `, st ? h('span', { class: 'pill ' + barClass(p) }, `${p}% (${st.c}/${st.n})`) : h('span', { class: 'muted' }, 'chưa làm')));
      tagBox.append(b);
    }
  }
  function updPresets() { presetDefs.forEach((p, i) => { if (p.on) presetBtns[i].setAttribute('aria-pressed', p.on() ? 'true' : 'false'); }); }
  function sync() {
    chipBtns.forEach(x => x.b.setAttribute('aria-pressed', o.mods.includes(x.c.id) ? 'true' : 'false'));
    updPresets();
    dSeg.upd(); nSeg.upd();
    buildTags();
    updSummary();
  }
  btnStart.addEventListener('click', () => {
    const pool = studyFilter(o, wrong, true);
    if (!pool.length) return;
    const picks = pickFrom(pool, o.n ? Math.min(o.n, pool.length) : pool.length);
    const ordered = o.shuffle ? shuffle(picks) : picks.sort((a, b) => a.id.localeCompare(b.id));
    persist();
    newStudySession(ordered, scopeLabel(o), o.shuffle);
    go('#study');
  });

  app.append(
    h('div', { class: 'row', style: 'margin-bottom:8px' }, h('a', { class: 'btn ghost sm', href: '#home' }, '← Kế hoạch')),
    h('h2', null, 'Ôn nhanh · xem đáp án ngay'),
    h('p', { class: 'muted' }, 'Chọn đáp án là thấy đúng/sai và lời giải ngay. Kết quả cập nhật Weak-spot Log nhưng không tính vào lịch sử, điểm cao nhất hay số lần làm bài thi.'),
    h('section', { class: 'panel' }, h('h3', null, 'Gợi ý nhanh'), h('div', { class: 'chips' }, presetBtns), msg),
    h('section', { class: 'panel' },
      h('div', { class: 'row su-head' }, h('h3', { class: 'grow', style: 'margin:0' }, 'Module'),
        h('button', { class: 'btn ghost sm', type: 'button', id: 'su-mods-all', onclick: () => { o.mods = CHIPS.filter(c => BANK.some(q => chipOf(q) === c.id)).map(c => c.id); persist(); sync(); } }, 'Chọn hết'),
        h('button', { class: 'btn ghost sm', type: 'button', id: 'su-mods-none', onclick: () => { o.mods = []; persist(); sync(); } }, 'Bỏ hết')),
      chipBox),
    h('section', { class: 'panel' },
      h('div', { class: 'row su-head' }, h('h3', { class: 'grow', style: 'margin:0' }, 'Chủ đề'),
        h('button', { class: 'btn ghost sm', type: 'button', id: 'su-tags-clear', onclick: () => { o.tags = []; persist(); sync(); } }, 'Bỏ chọn chủ đề')),
      h('p', { class: 'small muted' }, 'Chọn nhiều chủ đề được. Không chọn chủ đề nào nghĩa là lấy tất cả chủ đề của các module đã chọn. Số % là tỷ lệ đúng tích luỹ của anh.'),
      tagBox),
    h('section', { class: 'panel' },
      h('h3', null, 'Độ khó'), dSeg.el,
      h('h3', null, 'Số câu'), nSeg.el,
      h('label', { class: 'perm-cb', for: 'su-shuffle' }, shuf, h('span', null, 'Xáo trộn thứ tự câu và đáp án'))),
    h('section', { class: 'panel' }, sumBox, h('div', { class: 'row' }, btnStart)));
  sync();
}

function confirmStudyExit() {
  const c = store.study.cur; if (!c) return;
  const dn = c.items.filter(x => x.ans != null).length;
  showDialog({
    title: 'Kết thúc phiên Ôn nhanh?',
    body: h('div', null, h('p', null, `Anh đã trả lời ${dn}/${c.items.length} câu. Các câu đã trả lời được giữ trong thống kê chủ đề.`)),
    actions: [
      { label: 'Thoát, về cài đặt', cls: 'danger', onClick: () => { store.study.cur = null; save(); go('#study'); } },
      { label: 'Xem kết quả', onClick: finishStudy },
      { label: 'Tiếp tục ôn', cls: 'accent' }]
  });
}
function finishStudy() {
  const c = store.study.cur; if (!c) return;
  store.study.last = { ts: Date.now(), startedAt: c.startedAt, label: c.label, items: c.items.map(x => ({ id: x.id, perm: x.perm, ans: x.ans, ok: x.ans != null && !!x.ok, flag: !!x.flag, sec: x.sec || 0 })) };
  store.study.cur = null; save();
  go('#study-result');
}

function studyPlay() {
  const c = store.study.cur, items = c.items, N = items.length;
  if (!(c.idx >= 0 && c.idx < N)) c.idx = 0;
  let qStart = Date.now();
  const elProg = h('span', { id: 'st-prog' }), elBar = h('i', { id: 'st-bar' }), elClock = h('span', { id: 'st-clock' });
  const card = h('section', { class: 'panel', id: 'study-card' });
  put(app,
    h('div', { class: 'exam-bar study-bar' },
      h('div', null, h('div', { class: 'exam-title' }, 'Ôn nhanh · xem đáp án ngay'), h('div', { class: 'small muted', id: 'st-scope' }, c.label || '')),
      h('button', { class: 'btn ghost', id: 'st-exit', type: 'button', onclick: confirmStudyExit }, 'Kết thúc / thoát')),
    h('div', { class: 'exam-meta' },
      h('div', null, elProg, h('div', { class: 'meter', style: 'margin-top:4px' }, elBar)),
      h('div', null, elClock)),
    card);

  function updTop() {
    const a = items.filter(x => x.ans != null).length, ok = items.filter(x => x.ok).length;
    elProg.textContent = `${a}/${N} · đúng ${ok}`;
    elBar.style.width = pct(a, N) + '%';
  }
  function updClock() {
    const x = items[c.idx], done = items.filter(y => y.ans != null);
    const cur = x.ans != null ? (x.sec || 0) : Math.min(5999, Math.round((Date.now() - qStart) / 1000));
    const avg = done.length ? Math.round(done.reduce((s, y) => s + (y.sec || 0), 0) / done.length) : null;
    elClock.textContent = `Câu này: ${cur} giây · Trung bình: ${avg == null ? '—' : avg} giây/câu (mục tiêu ${SEC_PER_Q})`;
    elClock.style.color = avg != null && avg > SEC_PER_Q ? 'var(--accent-ink)' : '';
  }
  function nextIdx() {
    for (let i = c.idx + 1; i < N; i++) if (items[i].ans == null && !items[i].skipped) return i;
    const rest = items.map((x, i) => i).filter(i => items[i].ans == null && i !== c.idx);
    if (!rest.length) return -1;
    items.forEach(x => { x.skipped = false; });
    const after = rest.find(i => i > c.idx);
    return after === undefined ? rest[0] : after;
  }
  function goTo(i) { c.idx = i; qStart = Date.now(); save(); render(); card.scrollIntoView({ block: 'nearest' }); }
  function advance() { const i = nextIdx(); if (i < 0) finishStudy(); else goTo(i); }

  let curQ = null, curX = null, optBtns = [], actions = null, fb = null;
  function choose(di) {
    const x = curX, q = curQ;
    if (!x || x.ans != null || di < 0 || di > 3) return;
    const ok = x.perm[di] === q.a;
    x.ans = di; x.ok = ok;
    x.sec = Math.min(600, Math.round((Date.now() - qStart) / 1000));
    recordStudy(q, ok);
    showFeedback(true);
    updTop(); updClock();
  }
  function showFeedback(focusNext) {
    const x = curX, q = curQ, right = x.perm.indexOf(q.a);
    optBtns.forEach((b, di) => {
      b.classList.add('locked');
      b.setAttribute('aria-pressed', x.ans === di ? 'true' : 'false');
      if (x.perm[di] === q.a) { b.classList.add('right'); b.append(h('span', { class: 'mark ok' }, '✓ Đúng')); }
      else if (di === x.ans) { b.classList.add('wrong'); b.append(h('span', { class: 'mark ko' }, '✗ Bạn chọn')); }
    });
    const why = !x.ok ? String((q.why && q.why[x.perm[x.ans]]) || '') : '';
    fb.replaceChildren(h('div', { class: 'fb ' + (x.ok ? 'fb-ok' : 'fb-ko') },
      h('p', { class: x.ok ? 'ok' : 'ko', id: 'st-verdict' }, x.ok ? '✓ Chính xác!' : `✗ Chưa đúng. Đáp án đúng là ${LETTERS[right]}.`),
      why ? h('p', { class: 'why-line', id: 'st-why' }, h('b', null, `Vì sao ${LETTERS[x.ans]} sai: `), why) : null,
      h('div', { class: 'exp', id: 'st-exp' }, h('b', null, 'Giải thích: '), q.exp || '')));
    renderActions();
    if (focusNext) { const nb = $('#btn-next', card); if (nb) nb.focus({ preventScroll: true }); }
  }
  function renderActions() {
    const x = curX, answered = x.ans != null, remain = items.filter(y => y.ans == null).length;
    const flag = h('button', { class: 'btn ghost', id: 'btn-flag', type: 'button', 'aria-pressed': x.flag ? 'true' : 'false', onclick: toggleFlag }, x.flag ? 'Bỏ đánh dấu (F)' : 'Đánh dấu ôn lại (F)');
    actions.replaceChildren(answered
      ? h('button', { class: 'btn accent', id: 'btn-next', type: 'button', onclick: advance }, remain === 0 ? 'Xem kết quả' : 'Câu tiếp (Enter)')
      : h('button', { class: 'btn ghost', id: 'btn-skip', type: 'button', disabled: remain <= 1, onclick: skip }, 'Bỏ qua'), flag);
  }
  function skip() {
    if (curX.ans != null) return;
    curX.skipped = true;
    const i = nextIdx();
    if (i < 0) { curX.skipped = false; return; }
    goTo(i);
  }
  function toggleFlag() {
    curX.flag = !curX.flag; save();
    const b = $('#btn-flag', card);
    if (b) { b.setAttribute('aria-pressed', curX.flag ? 'true' : 'false'); b.textContent = curX.flag ? 'Bỏ đánh dấu (F)' : 'Đánh dấu ôn lại (F)'; }
  }
  function render() {
    const x = items[c.idx], q = BYID.get(x.id);
    curX = x; curQ = q;
    optBtns = x.perm.map((orig, di) => h('button', { class: 'opt', type: 'button', id: 'opt-' + LETTERS[di], 'aria-pressed': 'false', onclick: () => choose(di) },
      h('span', { class: 'ltr', 'aria-hidden': 'true' }, LETTERS[di]), h('span', { class: 'opt-t' }, q.opts[orig])));
    actions = h('div', { class: 'st-actions' });
    fb = h('div', { id: 'st-feedback', role: 'status', 'aria-live': 'polite' });
    card.replaceChildren();
    put(card,
      h('div', { class: 'q-head' }, h('span', { class: 'q-no', id: 'q-no' }, `Câu ${c.idx + 1} / ${N}`),
        h('div', { class: 'badges' },
          h('span', { class: 'pill mod', id: 'st-badge-m' }, q.m === 'M2' && q.sub ? `M2 · ${q.sub}` : q.m),
          h('span', { class: 'pill mod', id: 'st-badge-tag' }, q.tag),
          h('span', { class: 'pill', id: 'st-badge-d' }, LV[q.d] || ''))),
      h('div', { class: 'q-text', id: 'q-text' }, q.q),
      q.code ? codeBlock(q.code) : null,
      q.code ? codePanel(q, 'st:' + q.id) : null,
      h('div', { class: 'opts', role: 'group', 'aria-label': 'Các lựa chọn' }, optBtns),
      fb, actions);
    renderActions();
    if (x.ans != null) showFeedback(false);
    updTop(); updClock();
  }

  examKeyFn = e => {
    if (dialogOpen() || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
    const k = e.key;
    let di = -1;
    if (/^[1-4]$/.test(k)) di = parseInt(k, 10) - 1;
    else if (/^[a-dA-D]$/.test(k)) di = LETTERS.indexOf(k.toUpperCase());
    if (di >= 0) { e.preventDefault(); choose(di); }
    else if (k === 'Enter' || k === ' ') {
      if (t && (t.tagName === 'BUTTON' || t.tagName === 'A' || t.tagName === 'SUMMARY')) return;   // để nút tự xử lý
      if (curX && curX.ans != null) { e.preventDefault(); advance(); }
    } else if (k === 'f' || k === 'F') { e.preventDefault(); toggleFlag(); }
  };
  document.addEventListener('keydown', examKeyFn);
  tickFns.push(updClock);
  render();
}

function viewStudyResult() {
  const L = store.study.last;
  if (!L) { go('#study'); return; }
  const items = L.items.filter(x => BYID.has(x.id));
  const N = items.length, okN = items.filter(x => x.ok).length, ansN = items.filter(x => x.ans != null).length;
  const secs = items.filter(x => x.ans != null).reduce((s, x) => s + (x.sec || 0), 0);
  const stat = (v, l, id) => h('div', { class: 'stat' }, h('b', { id }, v), h('span', null, l));
  const p = pct(okN, N);
  app.append(h('section', { class: 'panel', id: 'study-sum' },
    h('h2', null, 'Kết quả Ôn nhanh'),
    h('p', { class: 'small muted' }, `${L.label || ''} · ${fmtDate(L.ts)}`),
    h('div', { class: 'score-big', id: 'sr-score' }, `${okN}/${N}`, h('small', null, ` · ${p}%`)),
    h('div', { class: 'stat-grid', style: 'margin-top:10px' },
      stat(`${ansN}/${N}`, 'câu đã trả lời', 'sr-answered'),
      stat(ansN ? Math.round(secs / ansN) + ' giây' : '—', 'trung bình mỗi câu (mục tiêu 50)', 'sr-avg'),
      stat(String(items.filter(x => x.flag).length), 'câu đánh dấu ôn lại', 'sr-flag')),
    h('p', { class: 'small muted', style: 'margin:10px 0 0' }, 'Kết quả này không được tính vào lịch sử bài thi; nó chỉ cập nhật tỷ lệ đúng theo chủ đề và tập câu làm sai.')));

  const ms = {}, ts = new Map();
  for (const x of items) {
    if (x.ans == null) continue;
    const q = BYID.get(x.id);
    const e = ms[q.m] || (ms[q.m] = { n: 0, c: 0 }); e.n++; if (x.ok) e.c++;
    const k = tagKey(q.m, q.tag);
    let t = ts.get(k); if (!t) { t = { key: k, m: q.m, tag: q.tag, n: 0, c: 0 }; ts.set(k, t); }
    t.n++; if (x.ok) t.c++;
  }
  app.append(h('section', { class: 'panel', id: 'sr-modules' }, h('h3', null, 'Tỷ lệ đúng theo module'),
    h('div', { class: 'bars' }, MOD_LIST.filter(m => ms[m]).map(m => barRow(`${m} · ${MOD_NAME[m]}`, ms[m].c, ms[m].n)))));
  const tl = [...ts.values()].sort((a, b) => a.c / a.n - b.c / b.n || a.key.localeCompare(b.key));
  app.append(h('section', { class: 'panel', id: 'sr-tags' }, h('h3', null, 'Tỷ lệ đúng theo chủ đề'),
    h('div', { class: 'bars' }, tl.map(e => barRow(tagLabel(e.m, e.tag), e.c, e.n)))));

  const bad = items.map((x, i) => ({ x, i })).filter(o => !o.x.ok || o.x.flag);
  const sec = h('section', { id: 'sr-review' }, h('h3', null, `Câu sai, bỏ trống hoặc đã đánh dấu (${bad.length})`));
  if (!bad.length) sec.append(h('p', { class: 'ok' }, 'Không có câu nào cần ôn lại. Rất tốt!'));
  for (const { x, i } of bad) {
    const q = BYID.get(x.id);
    const opts = x.perm.map((orig, di) => {
      const isPick = x.ans === di, isRight = orig === q.a;
      const why = isPick && !isRight ? (q.why && q.why[orig]) : '';
      return h('div', { class: 'rv-opt' + (isPick ? ' pick' : '') + (isRight ? ' right' : '') },
        h('span', { class: 'rv-tag' }, LETTERS[di] + '.'), q.opts[orig],
        isPick ? h('span', { class: 'rv-tag ko', style: 'margin-left:8px' }, '(Bạn chọn)') : null,
        isRight ? h('span', { class: 'rv-tag ok', style: 'margin-left:8px' }, '(Đáp án đúng)') : null,
        why ? h('span', { class: 'why' }, why) : null);
    });
    sec.append(h('details', { class: 'rv-sec', 'data-id': q.id },
      h('summary', null, h('span', { class: 'sec-title' }, `Câu ${i + 1} · [${tagLabel(q.m, q.tag)}]`),
        h('span', { class: 'pill ' + (x.ans == null ? 'warn' : x.ok ? 'good' : 'bad') }, x.ans == null ? 'Chưa trả lời' : x.ok ? 'Đúng' : 'Sai'),
        x.flag ? h('span', { class: 'pill warn' }, 'Đánh dấu') : null),
      h('div', { class: 'rv-body' }, h('div', { class: 'q-text' }, q.q), q.code ? codeBlock(q.code) : null, opts,
        h('div', { class: 'exp' }, h('b', null, 'Giải thích: '), q.exp || ''))));
  }
  app.append(sec);

  app.append(weakSpotBlock());
  const retry = items.filter(x => !x.ok || x.flag);
  app.append(h('section', { class: 'panel' }, h('div', { class: 'row' },
    h('button', { class: 'btn accent', id: 'st-retry', type: 'button', disabled: !retry.length, onclick: () => {
      const qs = retry.map(x => BYID.get(x.id));
      newStudySession(shuffle(qs.slice()), 'Ôn lại các câu sai', true);
      go('#study');
    } }, `Ôn lại các câu sai (${retry.length})`),
    h('a', { class: 'btn ghost', id: 'st-new', href: '#study' }, 'Ôn nhanh mới'),
    h('a', { class: 'btn ghost', id: 'st-home', href: '#home' }, 'Về trang chủ'))));
}

// ---------------------------------------------------------------- Phỏng vấn thử (mô phỏng phỏng vấn Dev)
let IV = null; // { rounds: [{ id, title, desc, minutes, questions }], checklist }
const IVBYID = new Map();
const IV_GROUPS = [['truocPhongVan', 'Trước phỏng vấn'], ['ngayPhongVan', 'Ngày phỏng vấn'], ['sauPhongVan', 'Sau phỏng vấn']];
const IV_RATE = [[0, 'Chưa ổn'], [1, 'Tạm ổn'], [2, 'Tốt']];
const IV_N = [[5, '5 câu'], [10, '10 câu'], [15, '15 câu'], [0, 'Tất cả']];
const IV_LV = [['all', 'Mọi mức'], ['E', 'Dễ'], ['M', 'Vừa'], ['H', 'Khó']];
const IV_MODE = { real: 'Phỏng vấn thật', flash: 'Thẻ ôn' };
const strArr = v => (Array.isArray(v) ? v.filter(x => typeof x === 'string' && x.trim()) : []);
const ivRound = id => IV && IV.rounds.find(r => r.id === id);

async function loadInterview() {
  let d = null;
  for (const u of ['data/interview.json', 'data/_dev_interview.json']) {
    try {
      const x = await fetchJson(u);
      if (isObj(x) && Array.isArray(x.rounds) && x.rounds.some(r => isObj(r) && Array.isArray(r.questions) && r.questions.length)) { d = x; ui.ivSample = u.includes('_dev_'); break; }
    } catch (e) { /* thử file kế */ }
  }
  if (!d) return;
  const rounds = [];
  for (const r of d.rounds) {
    if (!isObj(r) || typeof r.id !== 'string' || !Array.isArray(r.questions) || rounds.some(z => z.id === r.id)) continue;
    const qs = [];
    for (const x of r.questions) {
      if (!isObj(x) || typeof x.id !== 'string' || typeof x.q !== 'string' || IVBYID.has(x.id)) continue;
      const q = {
        id: x.id, q: x.q, tips: strArr(x.tips), sample: typeof x.sample === 'string' ? x.sample : '', keywords: strArr(x.keywords),
        followups: strArr(x.followups), lab: typeof x.lab === 'string' ? x.lab : '', level: ['E', 'M', 'H'].includes(x.level) ? x.level : '', rid: r.id
      };
      IVBYID.set(q.id, q); qs.push(q);
    }
    if (!qs.length) continue;
    const mn = Number(r.minutes);
    rounds.push({ id: r.id, title: typeof r.title === 'string' && r.title ? r.title : r.id, desc: typeof r.desc === 'string' ? r.desc : '', minutes: mn > 0 && mn <= 30 ? mn : 2, questions: qs });
  }
  if (!rounds.length) { IVBYID.clear(); return; }
  const cl = isObj(d.checklist) ? d.checklist : {};
  IV = { rounds, checklist: Object.fromEntries(IV_GROUPS.map(([k]) => [k, strArr(cl[k])])) };
}

function ivCur() {
  const S = store.interview, c = S.cur;
  if (!c || !IV) return null;
  c.items = c.items.filter(x => isObj(x) && IVBYID.has(x.id));
  if (!c.items.length) { S.cur = null; save(); return null; }
  c.items.forEach(x => {
    x.rid = IVBYID.get(x.id).rid;
    if (!Array.isArray(x.kw)) x.kw = [];
    if (typeof x.draft !== 'string') x.draft = '';
    x.sec = Number(x.sec) > 0 ? Number(x.sec) : 0;
    x.rating = x.rating === 0 || x.rating === 1 || x.rating === 2 ? x.rating : null;
  });
  if (!(c.idx >= 0 && c.idx < c.items.length)) c.idx = 0;
  if (c.mode !== 'flash') c.mode = 'real';
  return c;
}
const ivOkCount = () => Object.values(store.interview.last).filter(v => v === 1 || v === 2).length;
const ivTotal = () => (IV ? IV.rounds.reduce((s, r) => s + r.questions.length, 0) : 0);
function ivOkOf(ids) { const l = store.interview.last; return ids.filter(i => l[i] === 1 || l[i] === 2).length; }

function ivHomePanel() {
  const cur = ivCur();
  const tot = ivTotal();
  const ok = IV ? IV.rounds.reduce((s, r) => s + ivOkOf(r.questions.map(q => q.id)), 0) : 0;
  return h('section', { class: 'panel study-hero', id: 'iv-home' },
    h('h2', null, 'Mô phỏng phỏng vấn Dev'),
    h('p', { class: 'muted' }, 'Nhà tuyển dụng hỏi, anh nháp ý trả lời trong thời gian giới hạn rồi xem gợi ý, ý khoá và câu trả lời mẫu để tự chấm. Có chế độ thẻ ôn và checklist chuẩn bị.'),
    h('div', { class: 'row' },
      h('a', { class: 'btn accent', id: 'btn-interview', href: '#interview' }, cur ? 'Tiếp tục phỏng vấn thử' : 'Bắt đầu phỏng vấn thử'),
      h('span', { class: 'small', id: 'iv-home-stat' }, IV ? `Phỏng vấn: ${ok}/${tot} câu đã ổn` : 'Chưa có dữ liệu phỏng vấn')));
}

function ivReadSetup() {
  const s = store.interview.setup || {};
  const ids = IV.rounds.map(r => r.id);
  return {
    rounds: Array.isArray(s.rounds) ? s.rounds.filter(x => ids.includes(x)) : ids.slice(),
    n: [0, 5, 10, 15].includes(Number(s.n)) && s.n != null ? Number(s.n) : 10,
    mode: s.mode === 'flash' ? 'flash' : 'real',
    shuffle: s.shuffle !== false,
    level: ['all', 'E', 'M', 'H'].includes(s.level) ? s.level : 'all',
    only: s.only === 'weak' ? 'weak' : 'all'
  };
}
function ivPool(o, only) {
  const last = store.interview.last, ow = only || o.only;
  return IV.rounds.filter(r => o.rounds.includes(r.id)).flatMap(r => r.questions).filter(q =>
    (o.level === 'all' || !q.level || q.level === o.level) && (ow !== 'weak' || last[q.id] == null || last[q.id] === 0));
}
function ivPick(pool, o) {
  let p = o.shuffle ? shuffle(pool.slice()) : pool.slice();
  if (o.n) p = p.slice(0, o.n);
  if (o.mode === 'flash' && o.shuffle) return p;
  return IV.rounds.flatMap(r => p.filter(q => q.rid === r.id));
}
function ivLabel(rids) {
  const u = [...new Set(rids)], names = u.map(id => (ivRound(id) || {}).title || id);
  return names.length <= 3 ? names.join(', ') : `${names.length} vòng`;
}
function newIvSession(qs, mode, label) {
  store.interview.cur = {
    startedAt: Date.now(), mode, label, idx: 0,
    items: qs.map(q => ({ id: q.id, rid: q.rid, draft: '', kw: [], rating: null, flag: false, skip: false, shown: false, sec: 0 }))
  };
  save();
}

function viewInterview() {
  const S = store.interview;
  app.append(h('div', { class: 'row', style: 'margin-bottom:8px' }, h('a', { class: 'btn ghost sm', href: '#home' }, '← Kế hoạch')),
    h('h2', null, 'Phỏng vấn thử · vị trí Dev'),
    h('p', { class: 'muted' }, 'Mô phỏng buổi phỏng vấn. Chọn vòng, số câu và chế độ. Tự chấm sau mỗi câu; không có chấm điểm tự động. Không tính vào lịch sử bài thi.'));
  if (!IV) { app.append(h('div', { class: 'notice', id: 'iv-err' }, 'Không tải được data/interview.json nên chưa có câu hỏi phỏng vấn.')); return; }
  if (ui.ivSample) app.append(h('div', { class: 'notice info', id: 'iv-sample-note' }, 'Đang dùng dữ liệu mẫu (không phải nội dung thật) cho phần phỏng vấn.'));
  const cur = ivCur();
  if (cur) {
    const dn = cur.items.filter(x => x.rating != null).length;
    app.append(h('div', { class: 'notice', id: 'iv-resume-note2' },
      h('div', null, `Anh đang có một phiên dở (${IV_MODE[cur.mode]}, ${dn}/${cur.items.length} câu đã tự chấm).`),
      h('div', { class: 'row', style: 'margin-top:8px' },
        h('button', { class: 'btn accent', id: 'iv-resume', type: 'button', onclick: () => go('#interview-run') }, 'Tiếp tục phiên dở'),
        h('button', { class: 'btn ghost', id: 'iv-drop', type: 'button', onclick: () => { S.cur = null; save(); route(); } }, 'Bỏ phiên dở'))));
  }
  const o = ivReadSetup();
  const persist = () => { S.setup = { rounds: o.rounds.slice(), n: o.n, mode: o.mode, shuffle: o.shuffle, level: o.level, only: o.only }; save(); };
  const seg = (id, label, items, get, set) => {
    const btns = items.map(([v, t]) => h('button', { type: 'button', 'data-v': String(v), 'aria-pressed': 'false', onclick: () => { set(v); persist(); sync(); } }, t));
    return { el: h('div', { class: 'seg', id, role: 'group', 'aria-label': label }, btns), upd: () => btns.forEach((b, i) => b.setAttribute('aria-pressed', String(items[i][0]) === String(get()) ? 'true' : 'false')) };
  };
  const roundBtns = IV.rounds.map(r => {
    const b = h('button', { class: 'tag-row', type: 'button', id: 'ivr-' + r.id, 'data-id': r.id, 'aria-pressed': 'false', onclick: () => {
      const i = o.rounds.indexOf(r.id);
      if (i >= 0) o.rounds.splice(i, 1); else o.rounds.push(r.id);
      persist(); sync();
    } },
      h('span', { class: 'tick', 'aria-hidden': 'true' }),
      h('span', { class: 'tr-name' }, r.title),
      h('span', { class: 'tr-meta' }, `${r.questions.length} câu · ${r.minutes} phút/câu`),
      r.desc ? h('span', { class: 'tr-desc' }, r.desc) : null);
    return { r, b };
  });
  const modeSeg = seg('iv-mode', 'Chế độ', [['real', 'Phỏng vấn thật'], ['flash', 'Thẻ ôn']], () => o.mode, v => { o.mode = v; });
  const nSeg = seg('iv-count', 'Số câu', IV_N, () => o.n, v => { o.n = Number(v); });
  const lvSeg = seg('iv-level', 'Mức độ', IV_LV, () => o.level, v => { o.level = v; });
  const shuf = h('input', { type: 'checkbox', id: 'iv-shuffle', onchange: () => { o.shuffle = shuf.checked; persist(); sync(); } });
  shuf.checked = o.shuffle;
  const modeNote = h('p', { class: 'small muted', id: 'iv-mode-note' });
  const onlyAll = h('button', { class: 'chip', type: 'button', id: 'iv-only-all', 'aria-pressed': 'false', onclick: () => { o.only = 'all'; persist(); sync(); } }, 'Tất cả câu');
  const onlyWeak = h('button', { class: 'chip', type: 'button', id: 'iv-only-weak', 'aria-pressed': 'false', onclick: () => { o.only = 'weak'; persist(); sync(); } });
  const sumBox = h('p', { class: 'su-sum', id: 'iv-sum', role: 'status' });
  const btnStart = h('button', { class: 'btn accent', id: 'iv-start', type: 'button' }, 'Bắt đầu');
  btnStart.addEventListener('click', () => {
    const pool = ivPool(o);
    if (!pool.length) return;
    const picks = ivPick(pool, o);
    persist();
    newIvSession(picks, o.mode, ivLabel(picks.map(q => q.rid)));
    go('#interview-run');
  });
  function sync() {
    roundBtns.forEach(x => x.b.setAttribute('aria-pressed', o.rounds.includes(x.r.id) ? 'true' : 'false'));
    modeSeg.upd(); nSeg.upd(); lvSeg.upd();
    modeNote.textContent = o.mode === 'real'
      ? 'Mỗi câu có đồng hồ theo thời gian của vòng (mềm: hết giờ chỉ nhắc, không tự chuyển). Trả lời nháp trước, bấm "Xong" mới thấy gợi ý và câu mẫu.'
      : 'Thẻ ôn: xem gợi ý, ý khoá và câu mẫu bất cứ lúc nào, không bấm giờ. Phím Space để lật thẻ, mũi tên trái/phải để chuyển thẻ.';
    const nWeak = ivPool(o, 'weak').length;
    onlyWeak.textContent = `Chỉ câu chưa ổn / chưa làm (${nWeak})`;
    onlyAll.setAttribute('aria-pressed', o.only === 'all' ? 'true' : 'false');
    onlyWeak.setAttribute('aria-pressed', o.only === 'weak' ? 'true' : 'false');
    const pool = ivPool(o), N = pool.length, take = o.n ? Math.min(o.n, N) : N;
    sumBox.replaceChildren(h('b', null, `${N} câu phù hợp`), ` · sẽ ${o.mode === 'real' ? 'phỏng vấn' : 'ôn'} ${take} câu`);
    btnStart.disabled = N === 0;
  }
  app.append(
    h('section', { class: 'panel' },
      h('div', { class: 'row su-head' }, h('h3', { class: 'grow', style: 'margin:0' }, 'Chọn vòng phỏng vấn'),
        h('button', { class: 'btn ghost sm', type: 'button', id: 'iv-rounds-all', onclick: () => { o.rounds = IV.rounds.map(r => r.id); persist(); sync(); } }, 'Chọn hết'),
        h('button', { class: 'btn ghost sm', type: 'button', id: 'iv-rounds-none', onclick: () => { o.rounds = []; persist(); sync(); } }, 'Bỏ hết')),
      h('div', { class: 'tag-list', id: 'iv-rounds', role: 'group', 'aria-label': 'Chọn vòng' }, roundBtns.map(x => x.b))),
    h('section', { class: 'panel' },
      h('h3', null, 'Chế độ'), modeSeg.el, modeNote,
      h('h3', null, 'Số câu'), nSeg.el,
      h('h3', null, 'Mức độ'), lvSeg.el,
      h('h3', null, 'Phạm vi'), h('div', { class: 'chips', style: 'margin-bottom:10px' }, onlyAll, onlyWeak),
      h('label', { class: 'perm-cb', for: 'iv-shuffle' }, shuf, h('span', null, 'Xáo trộn thứ tự câu'))),
    h('section', { class: 'panel' }, sumBox, h('div', { class: 'row' }, btnStart)));
  if (S.hist.length) {
    app.append(h('section', { class: 'panel', id: 'iv-hist' }, h('h3', null, 'Các phiên gần đây'),
      h('ul', { class: 'iv-list' }, S.hist.slice(-5).reverse().map(x => h('li', null, `${fmtDate(x.ts)} · ${IV_MODE[x.mode] || ''} · ${x.label || ''} · `, h('b', null, x.rated ? x.p + '%' : '—'), ` (${x.rated || 0}/${x.n || 0} câu đã chấm)`)))));
  }
  const ck = ivChecklist();
  app.append(ck);
  if (ui.openCheck) { ui.openCheck = false; setTimeout(() => { try { ck.scrollIntoView({ block: 'start' }); } catch (e) { /* bỏ qua */ } }, 0); }
  sync();
}

function ivChecklist() {
  const S = store.interview;
  const groups = IV_GROUPS.filter(([k]) => IV.checklist[k].length);
  if (!groups.length) return h('span');
  const all = groups.flatMap(([k]) => IV.checklist[k].map(t => k + '|' + t));
  const cnt = h('span', { class: 'small muted', id: 'iv-check-cnt' });
  const upd = () => { cnt.textContent = ` ${all.filter(k => S.check[k]).length}/${all.length} mục`; };
  const box = h('details', { class: 'panel iv-check', id: 'iv-checklist', open: ui.openCheck },  h('summary', null, h('span', { class: 'sec-title' }, 'Checklist chuẩn bị phỏng vấn'), cnt));
  for (const [k, title] of groups) {
    box.append(h('h4', null, title), h('div', { class: 'iv-kw' }, IV.checklist[k].map((t, i) => {
      const key = k + '|' + t;
      const cb = h('input', { type: 'checkbox', id: `ivc-${k}-${i}`, onchange: () => { if (cb.checked) S.check[key] = true; else delete S.check[key]; save(); upd(); } });
      cb.checked = !!S.check[key];
      return h('label', { class: 'perm-cb', for: cb.id }, cb, h('span', null, t));
    })));
  }
  upd();
  return box;
}

function ivFinish() {
  const c = ivCur(); if (!c) return;
  const S = store.interview;
  const rated = c.items.filter(x => x.rating != null);
  const pts = rated.reduce((s, x) => s + x.rating, 0);
  S.res = { ts: Date.now(), startedAt: c.startedAt, mode: c.mode, label: c.label, items: c.items.map(x => ({ id: x.id, rid: x.rid, rating: x.rating, flag: !!x.flag, skip: !!x.skip, shown: !!x.shown, kw: x.kw.slice(), draft: x.draft, sec: x.sec })) };
  S.hist.push({ ts: S.res.ts, mode: c.mode, label: c.label, rounds: [...new Set(c.items.map(x => x.rid))], n: c.items.length, rated: rated.length, pts, p: pct(pts, 2 * rated.length) });
  S.hist = S.hist.slice(-20);
  S.cur = null; save();
  go('#interview-result');
}
function ivConfirmExit() {
  const c = ivCur(); if (!c) return;
  const dn = c.items.filter(x => x.rating != null).length;
  showDialog({
    title: 'Kết thúc phiên phỏng vấn thử?',
    body: h('div', null, h('p', null, `Anh đã tự chấm ${dn}/${c.items.length} câu. Điểm tự chấm các câu đó vẫn được giữ cho gợi ý ôn sau.`)),
    actions: [
      { label: 'Thoát, về cài đặt', cls: 'danger', onClick: () => { store.interview.cur = null; save(); go('#interview'); } },
      { label: 'Xem kết quả', onClick: ivFinish },
      { label: 'Tiếp tục', cls: 'accent' }]
  });
}
function ivSetRating(it, v) {
  it.rating = v;
  store.interview.last[it.id] = v;
  save();
}

// khối hiển thị đáp án gợi ý (dùng chung cho phỏng vấn thật và thẻ ôn)
function ivRevealBlocks(q, it, interactive, onKw) {
  const out = [];
  if (q.tips.length) out.push(h('div', { class: 'iv-sec', 'data-sec': 'tips' }, h('h4', null, 'Gợi ý khi trả lời'), h('ul', null, q.tips.map(t => h('li', null, t)))));
  if (q.keywords.length) {
    const cov = h('p', { class: 'small muted', id: 'iv-cov' });
    const updCov = () => { cov.textContent = interactive ? `Đã nêu ${it.kw.length}/${q.keywords.length} ý khoá.` : ''; };
    out.push(h('div', { class: 'iv-sec', 'data-sec': 'kw' },
      h('h4', null, interactive ? 'Tự kiểm tra: anh đã nêu những ý khoá nào?' : 'Ý khoá nên có'),
      interactive
        ? h('div', { class: 'iv-kw' }, q.keywords.map((k, i) => {
          const cb = h('input', { type: 'checkbox', 'data-kw': String(i), id: 'ivk-' + i, onchange: () => {
            const j = it.kw.indexOf(i);
            if (cb.checked && j < 0) it.kw.push(i); else if (!cb.checked && j >= 0) it.kw.splice(j, 1);
            save(); updCov(); if (onKw) onKw();
          } });
          cb.checked = it.kw.includes(i);
          return h('label', { class: 'perm-cb', for: cb.id }, cb, h('span', null, k));
        }))
        : h('div', { class: 'chips' }, q.keywords.map((k, i) => { const t = it.tick && it.kw.includes(i); return h('span', { class: 'pill ' + (t ? 'good' : 'mod') }, (t ? '✓ ' : '') + k); })),
      interactive ? cov : null));
    updCov();
  }
  if (q.sample) out.push(h('div', { class: 'iv-sec', 'data-sec': 'sample' },
    h('h4', null, 'Câu trả lời mẫu'),
    h('p', { class: 'small muted' }, 'Đây là bài mẫu để tham khảo, không phải đáp án duy nhất. Thay chỗ [..] bằng trải nghiệm của mình.'),
    h('div', { class: 'iv-sample' }, q.sample)));
  if (q.followups.length) out.push(h('div', { class: 'iv-sec', 'data-sec': 'follow' }, h('h4', null, 'Nhà tuyển dụng có thể hỏi tiếp'), h('ul', null, q.followups.map(t => h('li', null, t)))));
  return out;
}
// nút mở bài code + ô nháp chạy thử cho câu có lab
function ivCodeBlocks(q) {
  if (!q.lab) return null;
  const msg = h('p', { class: 'small', role: 'status' });
  const f = labs ? findLab(q.lab) : null;
  const kind = /^sql/i.test(q.lab) ? 'sql' : 'js';
  const btn = h('button', { class: 'btn', type: 'button', id: 'iv-open-lab', onclick: async () => {
    btn.disabled = true; msg.textContent = 'Đang tải bài code…';
    try { await ensureLabs(); } catch (e) { msg.textContent = 'Không tải được data/labs.json.'; btn.disabled = false; return; }
    if (!findLab(q.lab)) { msg.textContent = 'Không tìm thấy bài ' + q.lab + ' trong Phòng code.'; btn.disabled = false; return; }
    openLab(q.lab);
  } }, 'Mở bài code (' + q.lab + ')');
  const starter = f && f.item.starter ? f.item.starter : (kind === 'sql' ? 'SELECT 1 AS demo;' : '// Nháp code ở đây\nconsole.log("xin chào");');
  return h('div', { class: 'iv-code' }, h('div', { class: 'row' }, btn), msg, codePanel({ code: starter, lang: kind }, 'iv:' + q.id));
}

function viewIvRun() {
  const c = ivCur();
  if (!c) { go('#interview'); return; }
  if (c.mode === 'flash') ivFlash(c); else ivReal(c);
}

function ivTopBar(c, title) {
  const N = c.items.length;
  const elProg = h('span', { id: 'iv-prog' }), elBar = h('i', { id: 'iv-bar' });
  const upd = () => {
    const a = c.items.filter(x => x.rating != null).length;
    elProg.textContent = `Câu ${c.idx + 1}/${N} · đã tự chấm ${a}`;
    elBar.style.width = pct(a, N) + '%';
  };
  put(app,
    h('div', { class: 'exam-bar study-bar' },
      h('div', null, h('div', { class: 'exam-title' }, title), h('div', { class: 'small muted', id: 'iv-scope' }, c.label || '')),
      h('div', { class: 'row' },
        h('button', { class: 'btn ghost', id: 'iv-exit', type: 'button', onclick: ivConfirmExit }, 'Kết thúc / thoát'))),
    h('div', { class: 'exam-meta' }, h('div', null, elProg, h('div', { class: 'meter', style: 'margin-top:4px' }, elBar))));
  upd();
  return upd;
}
function ivBubble(q, it, rd, idx, N) {
  return h('div', null,
    h('div', { class: 'row iv-pills' },
      h('span', { class: 'pill mod' }, rd.title),
      q.level ? h('span', { class: 'pill' }, LV[q.level]) : null,
      h('span', { class: 'pill' }, `Câu ${idx + 1}/${N}`),
      it.flag ? h('span', { class: 'pill warn' }, 'Đánh dấu ôn lại') : null),
    h('div', { class: 'iv-chat' },
      h('div', { class: 'iv-avatar', 'aria-hidden': 'true' }, 'NTD'),
      h('div', { class: 'bubble' }, h('div', { class: 'bubble-who' }, 'Nhà tuyển dụng'), h('div', { class: 'q-text iv-q', id: 'iv-q' }, q.q))));
}

function ivReal(c) {
  const items = c.items, N = items.length;
  const card = h('section', { class: 'panel', id: 'iv-card' });
  const upd = ivTopBar(c, 'Phỏng vấn thật · tự chấm');
  app.append(card);
  let qStart = Date.now(), clock = null, bar = null, status = null, ticks = 0, total = 120;
  const tick = () => {
    const it = items[c.idx];
    if (it.shown || !clock) return;
    it.sec = Math.max(0, Math.floor((Date.now() - qStart) / 1000));
    const left = total - it.sec;
    clock.textContent = left >= 0 ? fmtTime(left) : '+' + fmtTime(-left);
    clock.classList.toggle('warn', left <= 15);
    bar.style.width = Math.max(0, Math.min(100, pct(left, total))) + '%';
    status.textContent = left < 0 ? 'Hết giờ — chốt ý' : left === 0 ? 'Hết giờ — chốt ý' : `Thời gian của vòng: ${Math.round(total / 60)} phút`;
    status.classList.toggle('late', left <= 0);
    if (++ticks % 10 === 0) save();
  };
  tickFns.push(tick);
  function go2(i) { save(); c.idx = i; save(); render(); window.scrollTo(0, 0); }
  function render() {
    const it = items[c.idx], q = IVBYID.get(it.id), rd = ivRound(it.rid);
    total = Math.round(rd.minutes * 60);
    qStart = Date.now() - (it.sec || 0) * 1000;
    card.replaceChildren(ivBubble(q, it, rd, c.idx, N));
    clock = bar = status = null;
    if (!it.shown) {
      clock = h('div', { class: 'timer', id: 'iv-clock', role: 'timer' }, '--:--');
      bar = h('i', { id: 'iv-tbar' });
      status = h('div', { class: 'small muted', id: 'iv-tstatus', role: 'status' });
      card.append(h('div', { class: 'iv-timer' }, clock, h('div', { class: 'grow' }, h('div', { class: 'meter time' }, bar), status)));
      tick();
    } else {
      card.append(h('p', { class: 'small muted', id: 'iv-used' }, `Thời gian đã dùng: ${fmtTime(it.sec)} / ${fmtTime(total)}`));
    }
    const ta = h('textarea', { id: 'iv-draft', rows: '6', placeholder: 'Gõ nhanh các ý sẽ nói: mở đầu, ví dụ thực tế, kết quả…', 'aria-label': 'Nháp ý trả lời' });
    ta.value = it.draft || '';
    let st = null;
    ta.addEventListener('input', () => { it.draft = ta.value; clearTimeout(st); st = setTimeout(save, 400); });
    put(card, h('label', { class: 'iv-lbl', for: 'iv-draft' }, 'Nháp ý trả lời (chỉ để anh tự luyện)'), ta, ivCodeBlocks(IVBYID.get(it.id)));
    const flagBtn = h('button', { class: 'btn ghost', id: 'iv-flag', type: 'button', 'aria-pressed': it.flag ? 'true' : 'false', onclick: () => { it.flag = !it.flag; save(); render(); } }, it.flag ? 'Bỏ đánh dấu' : 'Đánh dấu ôn lại');
    const last = c.idx === N - 1;
    if (!it.shown) {
      card.append(h('div', { class: 'st-actions' },
        h('button', { class: 'btn accent', id: 'iv-reveal', type: 'button', onclick: () => {
          it.sec = Math.max(0, Math.floor((Date.now() - qStart) / 1000)); it.shown = true; it.skip = false; save(); render();
        } }, 'Xong, xem gợi ý'),
        h('button', { class: 'btn ghost', id: 'iv-skip', type: 'button', onclick: () => { it.skip = true; if (last) ivFinish(); else go2(c.idx + 1); } }, last ? 'Bỏ qua và kết thúc' : 'Bỏ qua câu này'),
        flagBtn,
        c.idx > 0 ? h('button', { class: 'btn ghost', id: 'iv-prev', type: 'button', onclick: () => go2(c.idx - 1) }, '← Câu trước') : null));
      upd();
      return;
    }
    const rev = h('div', { class: 'iv-reveal', id: 'iv-reveal-box' }, ivRevealBlocks(q, it, true));
    card.append(rev);
    const nextBtn = h('button', { class: 'btn accent', id: 'iv-next', type: 'button', onclick: () => { if (last) ivFinish(); else go2(c.idx + 1); } }, last ? 'Kết thúc, xem kết quả' : 'Câu tiếp →');
    const gate = h('p', { class: 'small', id: 'iv-gate', role: 'status' });
    const rateBtns = IV_RATE.map(([v, t]) => h('button', { type: 'button', 'data-v': String(v), 'aria-pressed': it.rating === v ? 'true' : 'false', onclick: () => {
      ivSetRating(it, v);
      rateBtns.forEach((b, i) => b.setAttribute('aria-pressed', IV_RATE[i][0] === v ? 'true' : 'false'));
      nextBtn.disabled = false; gate.textContent = ''; upd();
    } }, t));
    nextBtn.disabled = it.rating == null;
    gate.textContent = it.rating == null ? 'Hãy tự chấm câu trả lời của anh để sang câu tiếp.' : '';
    card.append(h('div', { class: 'iv-sec' }, h('h4', null, 'Anh tự chấm câu trả lời của mình'), h('div', { class: 'seg iv-rate', id: 'iv-rate', role: 'group', 'aria-label': 'Tự chấm' }, rateBtns), gate),
      h('div', { class: 'st-actions' },
        c.idx > 0 ? h('button', { class: 'btn ghost', id: 'iv-prev', type: 'button', onclick: () => go2(c.idx - 1) }, '← Câu trước') : null,
        flagBtn, nextBtn));
    upd();
  }
  render();
}

function ivFlash(c) {
  const items = c.items, N = items.length;
  const card = h('section', { class: 'panel iv-flash', id: 'iv-card', tabindex: '-1' });
  const upd = ivTopBar(c, 'Thẻ ôn · xem gợi ý bất cứ lúc nào');
  app.append(card);
  function mark(it, known) {
    it.mark = known ? 'known' : 'again'; it.flag = !known; it.shown = true;
    ivSetRating(it, known ? 2 : 0);
    if (c.idx < N - 1) c.idx++;
    save(); render();
  }
  function move(d) { const n = c.idx + d; if (n < 0 || n >= N) return; c.idx = n; save(); render(); }
  function flip() { const it = items[c.idx]; it.shown = !it.shown; save(); render(); }
  function render() {
    const it = items[c.idx], q = IVBYID.get(it.id), rd = ivRound(it.rid);
    card.replaceChildren(ivBubble(q, it, rd, c.idx, N));
    if (it.mark) card.append(h('p', { class: 'small', id: 'iv-markstate' }, h('span', { class: 'pill ' + (it.mark === 'known' ? 'good' : 'warn') }, it.mark === 'known' ? 'Đã thuộc' : 'Cần ôn lại')));
    put(card, ivCodeBlocks(q));
    if (it.shown) card.append(h('div', { class: 'iv-reveal', id: 'iv-reveal-box' }, ivRevealBlocks(q, it, false)));
    else card.append(h('p', { class: 'muted small iv-hint', id: 'iv-hint' }, 'Nhớ lại ý trả lời trong đầu, rồi bấm "Lật thẻ" hoặc phím Space để xem gợi ý.'));
    card.append(h('div', { class: 'st-actions' },
      h('button', { class: 'btn ghost', id: 'fc-prev', type: 'button', disabled: c.idx === 0, onclick: () => move(-1) }, '← Trước'),
      h('button', { class: 'btn', id: 'fc-flip', type: 'button', onclick: flip }, it.shown ? 'Úp thẻ (Space)' : 'Lật thẻ (Space)'),
      h('button', { class: 'btn ghost', id: 'fc-next', type: 'button', disabled: c.idx === N - 1, onclick: () => move(1) }, 'Sau →')),
      h('div', { class: 'st-actions' },
        h('button', { class: 'btn accent', id: 'fc-known', type: 'button', onclick: () => mark(it, true) }, 'Đã thuộc'),
        h('button', { class: 'btn ghost', id: 'fc-again', type: 'button', onclick: () => mark(it, false) }, 'Ôn lại'),
        c.idx === N - 1 ? h('button', { class: 'btn', id: 'fc-finish', type: 'button', onclick: ivFinish }, 'Kết thúc, xem kết quả') : null));
    upd();
    card.focus({ preventScroll: true });
  }
  examKeyFn = e => {
    if (dialogOpen() || e.ctrlKey || e.metaKey || e.altKey) return;
    const tg = e.target && e.target.tagName;
    if (tg === 'TEXTAREA' || tg === 'INPUT' || tg === 'SELECT') return;
    if (e.key === 'ArrowRight') { e.preventDefault(); move(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1); }
    else if ((e.key === ' ' || e.code === 'Space') && tg !== 'BUTTON' && tg !== 'A' && tg !== 'SUMMARY') { e.preventDefault(); flip(); }
  };
  document.addEventListener('keydown', examKeyFn);
  render();
}

function viewIvResult() {
  const R = store.interview.res;
  if (!R || !IV) { go('#interview'); return; }
  const items = R.items.filter(x => IVBYID.has(x.id));
  const N = items.length, rated = items.filter(x => x.rating != null);
  const pts = rated.reduce((s, x) => s + x.rating, 0), p = pct(pts, 2 * rated.length);
  const stat = (v, l, id) => h('div', { class: 'stat' }, h('b', { id }, v), h('span', null, l));
  let kwTot = 0, kwTick = 0;
  if (R.mode !== 'flash') for (const x of items) {
    if (!x.shown) continue;
    const q = IVBYID.get(x.id);
    kwTot += q.keywords.length; kwTick += (x.kw || []).filter(i => Number.isInteger(i) && i >= 0 && i < q.keywords.length).length;
  }
  app.append(h('section', { class: 'panel', id: 'ivr-sum' },
    h('h2', null, 'Kết quả phỏng vấn thử'),
    h('p', { class: 'small muted' }, `${IV_MODE[R.mode] || ''} · ${R.label || ''} · ${fmtDate(R.ts)}`),
    h('div', { class: 'score-big', id: 'ivr-score' }, rated.length ? p + '%' : '—', h('small', null, ` · ${pts}/${2 * rated.length} điểm tự chấm (Tốt = 2, Tạm ổn = 1, Chưa ổn = 0)`)),
    h('div', { class: 'stat-grid', style: 'margin-top:10px' },
      stat(`${rated.length}/${N}`, 'câu đã tự chấm', 'ivr-rated'),
      stat(kwTot ? pct(kwTick, kwTot) + '%' : '—', 'ý khoá đã nêu', 'ivr-kw'),
      stat(String(items.filter(x => x.flag).length), 'câu đánh dấu ôn lại', 'ivr-flag'))));
  const bars = [];
  for (const r of IV.rounds) {
    const rs = rated.filter(x => x.rid === r.id);
    if (rs.length) bars.push(barRow(r.title, rs.reduce((s, x) => s + x.rating, 0), 2 * rs.length));
  }
  if (kwTot) bars.push(barRow('Ý khoá đã nêu', kwTick, kwTot));
  if (bars.length) app.append(h('section', { class: 'panel', id: 'ivr-bars' }, h('h3', null, 'Theo từng vòng'), h('div', { class: 'bars' }, bars)));

  const bad = items.filter(x => x.rating === 0 || x.rating == null || x.flag);
  const sec = h('section', { id: 'ivr-review' }, h('h3', null, `Câu chưa ổn, bỏ qua hoặc đã đánh dấu (${bad.length})`));
  if (!bad.length) sec.append(h('p', { class: 'ok' }, 'Không có câu nào cần ôn lại. Rất tốt!'));
  for (const x of bad) {
    const q = IVBYID.get(x.id), rd = ivRound(x.rid);
    sec.append(h('details', { class: 'rv-sec', 'data-id': q.id },
      h('summary', null, h('span', { class: 'sec-title' }, q.q),
        h('span', { class: 'pill ' + (x.rating == null ? 'warn' : x.rating === 0 ? 'bad' : 'good') }, x.rating == null ? 'Bỏ qua' : IV_RATE[x.rating][1]),
        x.flag ? h('span', { class: 'pill warn' }, 'Đánh dấu') : null),
      h('div', { class: 'rv-body' },
        h('p', { class: 'small muted' }, rd ? rd.title : ''),
        x.draft ? h('div', { class: 'iv-sec' }, h('h4', null, 'Nháp của anh'), h('div', { class: 'iv-sample' }, x.draft)) : null,
        ivRevealBlocks(q, { kw: Array.isArray(x.kw) ? x.kw : [], tick: R.mode !== 'flash' }, false))));
  }
  app.append(sec);
  app.append(h('section', { class: 'panel' }, h('div', { class: 'row' },
    h('button', { class: 'btn accent', id: 'ivr-retry', type: 'button', disabled: !bad.length, onclick: () => {
      const qs = bad.map(x => IVBYID.get(x.id));
      newIvSession(shuffle(qs.slice()), R.mode === 'flash' ? 'flash' : 'real', 'Ôn lại các câu chưa ổn');
      go('#interview-run');
    } }, `Phỏng vấn lại các câu chưa ổn (${bad.length})`),
    h('a', { class: 'btn ghost', id: 'ivr-new', href: '#interview' }, 'Phiên mới'),
    h('a', { class: 'btn ghost', id: 'ivr-home', href: '#home' }, 'Về trang chủ'))));
}

// ---------------------------------------------------------------- khởi động
function boot() {
  window.addEventListener('hashchange', route);
  setInterval(globalTick, 1000);
  app.replaceChildren(h('p', { class: 'muted' }, 'Đang tải ngân hàng câu hỏi…'));
  Promise.all([loadBank(), loadReview(), loadInterview()]).then(() => {
    if (store.cur && Date.now() >= store.cur.endAt) submitCurrent(true);
    else route();
  });
}
function start(data) {
  data = data || {};
  loadStore(data);
  boot();
}
window.claude?.hot?.snapshot?.(() => ({ store, ui }));
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
}
