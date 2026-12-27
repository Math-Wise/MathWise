// MathWise core: utilities, math rendering, progress store, Elo rating, and the
// registry that lets the Review app ask any skill or concept for a question.
// No accounts and nothing leaves the device: progress lives in localStorage.
window.MW = window.MW || {};
(function () {
  'use strict';
  const MW = window.MW;

  /* ---------------- small utilities ---------------- */
  MW.rand = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  MW.choice = a => a[Math.floor(Math.random() * a.length)];
  MW.shuffle = a => {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  };
  MW.gcd = function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a; };
  MW.clean = x => Number(Number(x).toPrecision(12));
  MW.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  MW.frac = (n, d) => {
    if (d < 0) { n = -n; d = -d; }
    const g = MW.gcd(n, d) || 1;
    return { n: n / g, d: d / g };
  };
  MW.fracTex = f => {
    if (f.d === 1) return (f.n < 0 ? '-' : '') + Math.abs(f.n);
    return (f.n < 0 ? '-' : '') + '\\frac{' + Math.abs(f.n) + '}{' + f.d + '}';
  };
  MW.toFrac = (x, maxDen) => {
    maxDen = maxDen || 120;
    if (!isFinite(x)) return null;
    const s = x < 0 ? -1 : 1, ax = Math.abs(x);
    for (let d = 1; d <= maxDen; d++) {
      const n = Math.round(ax * d);
      if (Math.abs(n / d - ax) < 1e-9) return { n: s * n, d };
    }
    return null;
  };
  // LaTeX for a numeric answer: integer, tidy decimal, or fraction.
  MW.numTex = x => {
    if (Number.isInteger(x)) return String(x);
    const f = MW.toFrac(x, 64);
    if (f) {
      let d = f.d; while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5;
      if (d === 1) return String(Number(x.toFixed(3)));   // terminating decimal
      return MW.fracTex(f);
    }
    return String(Number(x.toFixed(3)));
  };
  // Plain-text number with thousands separators and a true minus sign.
  MW.fmtNum = x => {
    const a = Math.abs(x);
    const s = Number.isInteger(a) ? a.toLocaleString('en-US') : String(Number(a.toFixed(3)));
    return (x < 0 ? '−' : '') + s;
  };

  // Student input -> number. Accepts 12, -3.5, .5, 3/4, -3/4, 1,234 and a unicode minus.
  MW.parseNum = str => {
    let s = String(str).trim().replace(/[−–]/g, '-').replace(/,/g, '').replace(/\s+/g, '');
    if (!s) return null;
    let m = s.match(/^(-?\d+)\/(\d+)$/);
    if (m) { const d = +m[2]; return d === 0 ? null : (+m[1]) / d; }
    if (/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return parseFloat(s);
    return null;
  };
  // Simplified radical typed like 3sqrt(2), 3√2, sqrt(5), or a plain integer.
  MW.parseRadical = str => {
    let s = String(str).trim().toLowerCase().replace(/[−–]/g, '-').replace(/√/g, 'sqrt').replace(/[\s*·]/g, '');
    let m = s.match(/^(-?\d*)sqrt\(?(\d+)\)?$/);
    if (m) {
      const k = m[1] === '' ? 1 : (m[1] === '-' ? -1 : parseInt(m[1], 10));
      return { k, m: parseInt(m[2], 10) };
    }
    if (/^-?\d+$/.test(s)) return { k: parseInt(s, 10), m: 1 };
    return null;
  };

  /* ---------------- dates ---------------- */
  const pad = n => (n < 10 ? '0' : '') + n;
  MW.today = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  MW.daysSince = ds => {
    const p = ds.split('-').map(Number);
    const then = new Date(p[0], p[1] - 1, p[2]), now = new Date();
    const t0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.round((t0 - then) / 86400000);
  };
  MW.niceDate = ds => {
    const p = ds.split('-').map(Number);
    return new Date(p[0], p[1] - 1, p[2]).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  };

  /* ---------------- math rendering ---------------- */
  // KaTeX (loaded from a CDN in index.html) when available; otherwise a readable
  // plain-text fallback so the site still works offline.
  function plain(s) {
    s = s.replace(/\\left|\\right/g, '').replace(/\\,/g, ' ').replace(/\\times/g, '×').replace(/\\div/g, '÷')
      .replace(/\\cdot/g, '·').replace(/\\approx/g, '≈').replace(/\\log/g, 'log').replace(/\\ln/g, 'ln');
    for (let i = 0; i < 6; i++) {
      s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)')
        .replace(/\\sqrt\[([^\]]*)\]\{([^{}]*)\}/g, '<sup>$1</sup>√($2)')
        .replace(/\\sqrt\{([^{}]*)\}/g, '√($1)')
        .replace(/\^\{([^{}]*)\}/g, '<sup>$1</sup>')
        .replace(/_\{([^{}]*)\}/g, '<sub>$1</sub>');
    }
    return s.replace(/[{}]/g, '');
  }
  MW.tex = (latex, display) => {
    try {
      if (window.katex) return window.katex.renderToString(latex, { throwOnError: false, displayMode: !!display });
    } catch (e) { /* fall through */ }
    return '<span class="math-fallback">' + plain(latex) + '</span>';
  };

  /* ---------------- Elo rating and level choice ---------------- */
  MW.elo = {
    expected: (r, d) => 1 / (1 + Math.pow(10, (d - r) / 400)),
    update(r, d, score, k) { return r + (k || 32) * (score - MW.elo.expected(r, d)); }
  };
  // Choose a level whose difficulty is a little below the learner's rating (~70% success).
  MW.pick = function (items, rating) {
    const target = rating - 60 + (Math.random() * 200 - 100);
    let best = items[0];
    for (const it of items) if (Math.abs(it.d - target) < Math.abs(best.d - target)) best = it;
    return best;
  };
  MW.pickLevel = (levels, key) => {
    const it = MW.store.get(key);
    return MW.pick(levels, it ? it.rating : 800);
  };

  /* ---------------- progress store ---------------- */
  // items[key] holds, for every trackable thing (a skill type or a concept tier):
  //   rating (Elo), attempts, correct, last, and Leitner-style review scheduling.
  const KEY = 'mathwise.v2';
  const INTERVAL_DAYS = [0.5, 1, 2, 4, 8, 16];
  let mem = null;
  const blank = () => ({ v: 2, items: {}, review: { last: null, history: [] }, flags: {} });
  function load() {
    if (mem) return mem;
    try { const raw = localStorage.getItem(KEY); mem = raw ? JSON.parse(raw) : null; } catch (e) { mem = null; }
    if (!mem || mem.v !== 2 || !mem.items) mem = blank();
    if (!mem.review) mem.review = { last: null, history: [] };
    if (!mem.flags) mem.flags = {};
    return mem;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* ignore */ } }

  MW.store = {
    get(key) { return load().items[key] || null; },
    has(key) { const it = load().items[key]; return !!(it && it.attempts > 0); },
    items() { return load().items; },
    record(key, d, score) {
      const items = load().items;
      const it = items[key] || (items[key] = { rating: 800, attempts: 0, correct: 0, last: null, box: 0, boxDay: null, due: null, history: [] });
      it.rating = MW.elo.update(it.rating, d, score, it.attempts < 10 ? 48 : 32);
      it.attempts += 1;
      if (score >= 0.5) it.correct += 1;
      const now = Date.now(), today = MW.today();
      it.last = now;
      if (score >= 0.5) { if (it.boxDay !== today) { it.box = Math.min(5, it.box + 1); it.boxDay = today; } }
      else { it.box = 0; it.boxDay = today; }
      it.due = now + INTERVAL_DAYS[it.box] * 86400000;
      it.history.push({ t: now, r: Math.round(it.rating), s: score });
      if (it.history.length > 60) it.history.shift();
      save();
      return it.rating;
    },
    // Simple yes/no markers, e.g. "finished the hot spot hunt" for a lesson.
    flag(name) { return !!load().flags[name]; },
    setFlag(name, value) { load().flags[name] = !!value; save(); },
    review() { return load().review; },
    completeReview() {
      const r = load().review, t = MW.today();
      r.last = t; r.history.push(t);
      if (r.history.length > 400) r.history.shift();
      save();
    },
    reset() {
      mem = blank(); save();
      try { localStorage.removeItem('mathwise.v1'); } catch (e) { /* ignore */ }
    },
    exportJSON() { return JSON.stringify(load(), null, 2); }
  };

  /* ---------------- registry ---------------- */
  // Every skill type and concept tier registers {key, label, group, make()} so the
  // Review app can build a question for anything the student has practiced.
  MW.registry = {
    map: {},
    add(meta) { this.map[meta.key] = meta; },
    get(key) { return this.map[key] || null; },
    keys() { return Object.keys(this.map); }
  };
  MW.apps = {};
})();
