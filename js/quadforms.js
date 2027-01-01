// Quadratic Functions lesson: "Introducing Standard Form and Factored Form".
//   Part 1  Explore: both forms and the graph together. Four buttons (x-intercepts, y-intercept,
//           axis of symmetry, vertex) highlight the matching parts of the equations and the graph.
//           It only shows where to look: no values and no worked steps, so students work those out
//           themselves in Part 2. Explanations belong in the hints and the feedback there.
//           "See another function" gives a new quadratic at any time.
//   Part 2  Guided questions: one quadratic, no curve shown. The student finds the x-intercepts,
//           the y-intercept, the axis of symmetry and the vertex in that order, with optional hints
//           (each one confirmed first). After each answer they write how they found it, then pick
//           the explanation closest to theirs. Written explanations are never saved or sent.
//   Part 3  Practice: rounds of 10, tracked as ONE skill. Short questions on each characteristic, one
//           on naming the form, and one or two hard questions that ask for all four characteristics
//           with nothing filled in. A hard question counts as three of the ten. Two wrong in a row offers a review of the lesson.
// a is always 1, so every quadratic is y = (x + q)(x + s). Practice also has perfect squares, written
// as a repeated factor such as (x + 3)(x + 3). Every answer is a whole number (see buildPools).
// In Parts 1 and 2 the two equations are buttons: each opens a pop-up that says what that form is.
(function () {
  'use strict';
  const MW = window.MW, esc = MW.esc;
  const ID = 'a1-quad-forms';
  const SKILL = 'concept:' + ID + ':skill';
  const FLAG = 'lesson:' + ID + ':done';
  const TITLE = 'Introducing Standard Form and Factored Form';

  /* ---------------- numbers ---------------- */
  const near = (p, q) => Math.abs(p - q) < 1e-9;
  const fr = x => MW.toFrac(x, 64);
  const txt = x => { const f = fr(x); return (f.n < 0 ? '\u2212' : '') + Math.abs(f.n) + (f.d === 1 ? '' : '/' + f.d); };
  const tex = x => MW.fracTex(fr(x));
  const ptTxt = (x, y) => '(' + txt(x) + ', ' + txt(y) + ')';
  const ptTex = (x, y) => '\\left(' + tex(x) + ', ' + tex(y) + '\\right)';
  const paren = x => (x < 0 ? '\\left(' + tex(x) + '\\right)' : tex(x));

  // What the student typed -> {v, dec}. Takes 3, -7/4, -1.75 and mixed numbers like -1 3/4.
  function read(str) {
    const s = String(str == null ? '' : str).trim().replace(/[\u2212\u2013]/g, '-').replace(/^x\s*=\s*/i, '');
    const mixed = s.match(/^(-?)\s*(\d+)\s+(\d+)\s*\/\s*(\d+)$/);
    if (mixed) return +mixed[4] === 0 ? null : { v: (mixed[1] ? -1 : 1) * (+mixed[2] + mixed[3] / mixed[4]), dec: false };
    if (/\d\s+\d/.test(s)) return null;
    const v = MW.parseNum(s);
    return v === null ? null : { v, dec: /\.\d\d/.test(s) };
  }
  // A decimal rounded to two or more places counts, so -1.33 is accepted for -4/3.
  const same = (r, target) => near(r.v, target) || (r.dec && Math.abs(r.v - target) <= 0.0051);

  /* ---------------- the quadratics: (px + q)(rx + s) ---------------- */
  function model(p, q, r, s) {
    const a = p * r, b = p * s + q * r, c = q * s, h = -b / (2 * a);
    const r1 = -q / p, r2 = -s / r;
    return {
      p, q, r, s, a, b, c, h, k: MW.clean((p * h + q) * (r * h + s)), r1, r2,
      roots: near(r1, r2) ? [r1] : [r1, r2].sort((m, n) => m - n)
    };
  }
  function fits(m) {                                                  // everything stays inside the drawn window
    const lo = Math.floor(Math.min(m.k, m.c, 0)), hi = Math.ceil(Math.max(m.k, m.c, 0));
    return hi - lo <= 12 && m.roots.every(x => Math.abs(x) <= 6);
  }
  function buildPools() {
    const one = [], lesson = [], square = [];
    // No fractions anywhere: both roots are whole numbers, and they are an even distance apart so the
    // axis and the vertex are whole numbers too.
    for (let r1 = -6; r1 <= 6; r1++) for (let r2 = -6; r2 <= 6; r2++) {
      if (!r1 || !r2 || r1 === r2 || (r1 - r2) % 2) continue;
      const m = model(1, -r1, 1, -r2);
      if (!fits(m)) continue;
      one.push(m);
      if (m.b) lesson.push(m);                                        // b must be visible so it can be highlighted
    }
    for (const q of [1, 2, 3, -1, -2, -3]) square.push(model(1, q, 1, q));
    return { one, lesson, square };
  }
  const POOLS = buildPools();
  let recent = [];
  function pick(shape) {
    const sig = m => [m.a, m.b, m.c].join();                          // (x + 1)(x - 3) and (x - 3)(x + 1) count as the same one
    const pool = POOLS[shape], fresh = pool.filter(m => recent.indexOf(sig(m)) < 0);
    const m = MW.choice(fresh.length ? fresh : pool);
    recent.push(sig(m)); if (recent.length > 10) recent.shift();
    return m;
  }

  const lessonPick = () => pick('lesson');

  /* ---------------- the two forms, built in pieces so parts can be highlighted ---------------- */
  const coef = n => (Math.abs(n) === 1 ? '' : String(Math.abs(n)));
  const lead = n => (n < 0 ? '-' : '') + coef(n);                     // the number in front of the first term
  const factorTex = (p, q) => '(' + lead(p) + 'x ' + (q < 0 ? '- ' : '+ ') + Math.abs(q) + ')';
  const stdTex = m => 'y = ' + lead(m.a) + 'x^{2}' + (m.b ? (m.b < 0 ? ' - ' : ' + ') + coef(m.b) + 'x' : '') + (m.c < 0 ? ' - ' : ' + ') + Math.abs(m.c);
  const facTex = m => 'y = ' + factorTex(m.p, m.q) + factorTex(m.r, m.s);
  // hl maps a piece ('a', 'b', 'c', 'f1', 'f2', 'std', 'fac') to a highlight color class.
  // tap: make each equation a button that opens its pop-up (see wireForms).
  function forms(m, hl, tap) {
    hl = hl || {};
    const piece = (name, t) => '<span class="pc' + (hl[name] ? ' ' + hl[name] : '') + '">' + MW.tex(t) + '</span>';
    const sign = n => '<span class="op">' + MW.tex(n < 0 ? '{-}' : '{+}') + '</span>';
    const signed = (name, n, body) => '<span class="pc' + (hl[name] ? ' ' + hl[name] : '') + '">' + sign(n) + (body ? MW.tex(body) : '') + '</span>';
    const std = MW.tex('y =') + '\u2009 ' + (coef(m.a) ? piece('a', lead(m.a)) + MW.tex('x^{2}') : piece('a', lead(m.a) + 'x^{2}')) +
      (m.b ? (coef(m.b) ? signed('b', m.b, coef(m.b)) + MW.tex('x') : signed('b', m.b, 'x')) : '') + signed('c', m.c, String(Math.abs(m.c)));
    const fac = MW.tex('y =') + '\u2009 ' + piece('f1', factorTex(m.p, m.q)) + piece('f2', factorTex(m.r, m.s));
    const row = (name, label, eq) => {
      const cls = 'form' + (hl[name] ? ' look' : '') + (tap ? ' tap' : ''), inner = '<span class="flabel">' + label + '</span><span class="feq">' + eq + '</span>';
      return tap ? '<button type="button" class="' + cls + '" data-form="' + name + '" aria-haspopup="dialog">' + inner + '<span class="fhelp" aria-hidden="true">?</span><span class="sr">What is ' + label.toLowerCase() + '?</span></button>'
        : '<div class="' + cls + '">' + inner + '</div>';
    };
    return '<div class="forms">' + row('std', 'Standard form', std) + row('fac', 'Factored form', fac) + '</div>';
  }

  /* ---------------- pop-ups: what each form is ---------------- */
  // They say what the form looks like, not what it tells you about the graph: students find that out themselves.
  // Each one ends with a random example (a = 1, b and c not 0) that is never the quadratic on screen.
  const signedTex = n => (n < 0 ? '-' : '') + Math.abs(n);
  const ABOUT = {
    std: {
      title: 'Standard form', eq: 'y = ax^{2} + bx + c',
      html: '<p>A quadratic is in <strong>standard form</strong> when it is written as <span class="nb">' + MW.tex('y = ax^{2} + bx + c') + ',</span> where ' + MW.tex('a') + ', ' + MW.tex('b') + ', and ' + MW.tex('c') +
        ' are all real numbers and <span class="nb">' + MW.tex('a \\neq 0') + '.</span></p>',
      example: stdTex, values: m => [['a', m.a], ['b', m.b], ['c', m.c]]
    },
    fac: {
      title: 'Factored form', eq: 'y = a(x + p)(x + q)',
      html: '<p>A quadratic is in <strong>factored form</strong> when it is written as factors multiplied together. The expression in each set of parentheses is one <strong>factor</strong>, where ' +
        MW.tex('a') + ', ' + MW.tex('p') + ', and ' + MW.tex('q') + ' are real numbers and <span class="nb">' + MW.tex('a \\neq 0') + '.</span></p>',
      example: facTex, values: m => [['a', m.a], ['p', m.q], ['q', m.s]]
    }
  };
  function aboutForm(name, now) {
    const a = ABOUT[name], d = document.createElement('dialog');
    const m = MW.choice(POOLS.lesson.filter(x => x.b !== now.b || x.c !== now.c));
    d.className = 'popup'; d.setAttribute('aria-labelledby', 'popup-t');
    d.innerHTML = '<div class="popup-in"><h3 id="popup-t">' + a.title + '</h3><div class="popup-eq main">' + MW.tex(a.eq) + '</div>' + a.html +
      '<div class="popup-ex"><h4>Example</h4><div class="popup-side"><div class="popup-eq">' + MW.tex(a.example(m)) + '</div>' +
      '<ul>' + a.values(m).map(v => '<li>' + MW.tex(v[0] + ' = ' + signedTex(v[1])) + '</li>').join('') + '</ul></div></div>' +
      '<div class="row"><button type="button" class="primary" autofocus>Got it</button></div></div>';
    d.querySelector('button').addEventListener('click', () => d.close());
    d.addEventListener('click', e => { if (e.target === d) d.close(); });   // a click outside the box
    d.addEventListener('close', () => d.remove());
    document.body.appendChild(d); d.showModal();
  }
  // #forms is redrawn often, so listen on the box around it. getM returns the quadratic on screen.
  const wireForms = (el, getM) => el.addEventListener('click', e => {
    const b = e.target.closest('[data-form]');
    if (b) aboutForm(b.dataset.form, getM());
  });

  /* ---------------- the four characteristics ---------------- */
  const KINDS = ['xint', 'yint', 'axis', 'vertex'];
  const NAME = { xint: 'x-intercepts', yint: 'y-intercept', axis: 'axis of symmetry', vertex: 'vertex' };
  const HL = {
    xint: { f1: 'h1', f2: 'h2' }, yint: { c: 'h1' }, axis: { a: 'h1', b: 'h1' }, vertex: {}
  };
  // Marks for graphSVG. Matching colors tie each factor to its x-intercept.
  function marks(m, kind, label) {
    const L = t => (label === false ? '' : t);
    const root = (x, cls) => ({ type: 'pt', x, y: 0, cls, label: L(ptTxt(x, 0)), place: m.roots.length > 1 && x === m.roots[1] ? 'rootR' : 'rootL' });
    const roots = (c1, c2) => (m.roots.length === 1 ? [root(m.r1, c1)] : [root(m.r1, c1), root(m.r2, c2)]);
    const axis = { type: 'axis', x: m.h, cls: 'h1', label: L('x = ' + txt(m.h)) };
    if (kind === 'xint') return roots('h1', 'h2');
    if (kind === 'yint') return [{ type: 'pt', x: 0, y: m.c, cls: 'h1', label: L(ptTxt(0, m.c)), place: 'left' }];
    if (kind === 'axis') return [axis].concat(roots('h2', 'h2'));
    return [axis, { type: 'pt', x: m.h, y: m.k, cls: 'h2', label: L(ptTxt(m.h, m.k)), place: 'vertex' }];
  }
  const mid = m => '\\frac{' + tex(m.roots[0]) + ' + ' + paren(m.roots[1]) + '}{2}';
  const formula = m => 'x = \\frac{-b}{2a} = \\frac{' + (m.b === 0 ? '0' : String(-m.b)) + '}{2(' + m.a + ')} = ' + tex(m.h);
  // Why each answer is what it is, with this quadratic's own numbers. T keeps the punctuation after an equation on the same line.
  function why(m, kind) {
    const T = (t, end) => '<span class="nb">' + MW.tex(t) + (end || '') + '</span>';
    if (kind === 'xint') {
      if (m.roots.length === 1) return 'Both factors are ' + T(factorTex(m.p, m.q)) + ', so there is only one x-intercept. The factor equals 0 when ' + T('x = ' + tex(m.r1), ',') + ' which gives ' + T(ptTex(m.r1, 0), '.');
      return 'Each factor gives an x-intercept. ' + T(factorTex(m.p, m.q)) + ' equals 0 when ' + T('x = ' + tex(m.r1), ',') + ' and ' + T(factorTex(m.r, m.s)) + ' equals 0 when ' + T('x = ' + tex(m.r2), '.');
    }
    if (kind === 'yint') return 'The c value in standard form is ' + T(String(m.c), '.') + ' ' + 'When ' + T('x = 0', ',') + ' every other term is 0, so the y-intercept is ' + T(ptTex(0, m.c), '.');
    if (kind === 'axis') {
      return (m.roots.length === 1 ? 'There is only one root, so the axis of symmetry goes right through it: ' + T('x = ' + tex(m.h), '.')
        : 'Halfway between the roots: ' + T('x = ' + mid(m) + ' = ' + tex(m.h), '.')) + ' With the coefficients: ' + T(formula(m), '.');
    }
    return 'The axis of symmetry is ' + T('x = ' + tex(m.h), '.') + ' Putting that x-value into either form gives ' + T('y = ' + tex(m.k), ',') + ' so the vertex is ' + T(ptTex(m.h, m.k), '.');
  }

  // The full work behind an answer, for "Show me the answer" and for misses in practice: each line of
  // math with a note on what to do next or what it means. (a is always 1.)
  function work(m, kind) {
    const plain = (p, q) => factorTex(p, q).slice(1, -1), inp = n => signedTex(n);
    const plug = (n, x) => inp(x) + (n < 0 ? ' - ' : ' + ') + Math.abs(n);
    const or = (l, r) => l + ' \\;\\text{ or }\\; ' + r, and = (l, r) => l + ' \\;\\text{ and }\\; ' + r;
    const table = rows => '<div class="work">' + rows.map(r => '<div class="wm">' + MW.tex(r[0]) + '</div><div class="wn">' + r[1].replace(/([xy])-(?=[a-z])/g, '$1\u2011') + '</div>').join('') + '</div>';
    const one = m.roots.length === 1;
    if (kind === 'xint' && one) return table([
      [facTex(m), 'Both factors are the same, so set the factor equal to 0 once'],
      [plain(m.p, m.q) + ' = 0', 'Solve for the x-value'],
      ['x = ' + tex(m.r1), 'This is the x-value that creates an output of 0'],
      [ptTex(m.r1, 0), 'This is the only x-intercept']]);
    if (kind === 'xint') return table([
      [facTex(m), 'Set each factor equal to 0'],
      [or(plain(m.p, m.q) + ' = 0', plain(m.r, m.s) + ' = 0'), 'Solve for each x-value'],
      [or('x = ' + tex(m.r1), 'x = ' + tex(m.r2)), 'These are the x-values that create an output of 0'],
      [and(ptTex(m.r1, 0), ptTex(m.r2, 0)), 'These are the x-intercepts']]);
    if (kind === 'yint') return table([
      [stdTex(m), 'Input 0 for each x'],
      ['y = (0)^{2}' + (m.b ? (m.b < 0 ? ' - ' : ' + ') + coef(m.b) + '(0)' : '') + (m.c < 0 ? ' - ' : ' + ') + Math.abs(m.c), 'Simplify'],
      ['y = ' + tex(m.c), 'This is the output when x is 0. It is also the c value'],
      [ptTex(0, m.c), 'This is the y-intercept']]);
    if (kind === 'axis') return table(one ? [
      ['x = ' + tex(m.r1), 'This is the only root, so the axis of symmetry goes right through it'],
      ['x = ' + tex(m.h), 'This is the axis of symmetry']] : [
      [and('x = ' + tex(m.r1), 'x = ' + tex(m.r2)), 'These are the roots. Add them together and divide by 2'],
      ['x = \\dfrac{' + tex(m.r1) + ' + ' + paren(m.r2) + '}{2}', 'Simplify'],
      ['x = \\dfrac{' + tex(m.r1 + m.r2) + '}{2}', 'Divide'],
      ['x = ' + tex(m.h), 'This is the axis of symmetry, halfway between the roots']]) +
      '<div class="another-way">Another way, using standard form</div>' + table([
      ['x = \\dfrac{-b}{2a}', 'Input a = ' + txt(m.a) + ' and b = ' + txt(m.b)],
      ['x = \\dfrac{-(' + inp(m.b) + ')}{2(' + inp(m.a) + ')}', 'Simplify'],
      ['x = ' + tex(m.h), 'This is the same axis of symmetry']]);
    return table([
      ['x = ' + tex(m.h), 'The axis of symmetry goes through the vertex, so this is its x-value'],
      [facTex(m), 'Input ' + txt(m.h) + ' for each x. Either form works'],
      ['y = (' + plug(m.q, m.h) + ')(' + plug(m.s, m.h) + ')', 'Simplify each factor'],
      ['y = (' + inp(m.h + m.q) + ')(' + inp(m.h + m.s) + ')', 'Multiply'],
      ['y = ' + tex(m.k), 'This is the y-value of the vertex'],
      [ptTex(m.h, m.k), 'This is the vertex']]);
  }

  /* ---------------- answer boxes and grading, shared by Parts 2 and 3 ---------------- */
  const box = (name, label) => '<input type="text" data-f="' + name + '" aria-label="' + label + '" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false">';
  const fs = t => '<span class="fs">' + t + '</span>';
  const point = (l, r) => '<span class="pt">' + fs('(') + l + fs(',') + r + fs(')') + '</span>';
  // one: the parabola has a single x-intercept, so ask for it once.
  function fields(kind, one) {
    const inner = {
      xint: () => one ? point(box('r1', 'x-intercept, x value'), fs('0')) : point(box('r1', 'First x-intercept, x value'), fs('0')) + point(box('r2', 'Second x-intercept, x value'), fs('0')),
      yint: () => point(fs('0'), box('y', 'y-intercept, y value')),
      axis: () => '<span class="pt">' + fs('x =') + box('x', 'Axis of symmetry, x equals') + '</span>',
      vertex: () => point(box('x', 'Vertex, x value'), box('y', 'Vertex, y value'))
    }[kind]();
    return '<div class="qfields"><div class="qfield" data-field="' + kind + '">' + inner + '</div></div>';
  }
  // -> {error} | {ok, marks, typed, some}   typed: points or an axis to draw; some: one of two parts is right
  function grade(m, kind, v) {
    const blank = n => String(v[n] == null ? '' : v[n]).trim() === '';
    const names = { xint: m.roots.length === 1 ? ['r1'] : ['r1', 'r2'], yint: ['y'], axis: ['x'], vertex: ['x', 'y'] }[kind], got = {};
    const done = names.filter(n => !blank(n));
    if (!done.length || (kind === 'vertex' && done.length < 2)) return { error: names.length > 1 ? 'Fill in the boxes first.' : 'Fill in the box first.' };
    for (const n of done) { got[n] = read(v[n]); if (!got[n]) return { error: 'Use numbers like 3 or -2 in the boxes.' }; }
    let ok, some = false, typed;
    if (kind === 'xint') {
      const t = done.map(n => got[n]), hit = m.roots.filter(r => t.some(g => same(g, r))).length;
      ok = hit === m.roots.length && t.every(g => m.roots.some(r => same(g, r)));
      some = !ok && hit > 0;
      typed = t.map(g => ({ x: g.v, y: 0, ok: m.roots.some(r => same(g, r)) }));
    } else if (kind === 'yint') { ok = same(got.y, m.c); typed = [{ x: 0, y: got.y.v, ok }]; }
    else if (kind === 'axis') { ok = same(got.x, m.h); typed = [{ axis: got.x.v, ok }]; }
    else {
      const a = same(got.x, m.h), b = same(got.y, m.k);
      ok = a && b; some = !ok && (a || b); typed = [{ x: got.x.v, y: got.y.v, ok }];
    }
    const mk = {}; mk[kind] = ok;
    return { ok, some, marks: mk, typed };
  }

  /* ---------------- shared page pieces ---------------- */
  const graph = (m, o) => MW.quad.graphSVG(m, o);
  const graphArea = inner => '<div class="qgraph"><div id="forms"></div><div class="eqrow"><div class="eq graphname">Graph</div><button type="button" class="zoomreset" id="zoomreset" hidden>Reset graph</button></div><div id="gwrap">' + inner + '</div></div>';
  const header = part => '<div class="row"><h2 style="margin:0">' + esc(TITLE) + '</h2><span style="flex:1"></span><button type="button" id="back">\u2190 Home</button></div>' +
    '<p class="muted partline">' + part + '</p>';

  // Start each part at the top; on a phone, at the graph and equations.
  const settle = root => { if (window.innerWidth < 720) root.querySelector('.qtext').scrollIntoView({ block: 'start' }); else window.scrollTo(0, 0); };

  /* ---------------- Part 1: explore ---------------- */
  function explore(root, onExit) {
    let m = lessonPick(), kind = null;
    const tried = new Set();
    const NOTE = {
      xint: 'Each factor in the factored form matches an x-intercept.',
      yint: 'The c value in standard form is the y-value of the y-intercept.',
      axis: 'The axis of symmetry can be found either using the roots or with the a and b coefficients.',
      vertex: 'The vertex can be found using the axis of symmetry and either form.'
    };
    root.innerHTML = '<div class="card">' + header('Part 1 of 3 \u00b7 Explore') +
      '<p class="qtext">Consider the quadratic function graphed below. The equation has been provided in both standard and factored form. Use the buttons <span class="wide-only">on the right</span><span class="narrow-only">below the graph</span> to explore the characteristics.</p>' +
      '<div class="qbody split hunt">' + graphArea('') +
      '<div class="qside">' +
      '<div class="kinds" role="group" aria-label="Characteristics">' + KINDS.map(k =>
        '<button type="button" data-kind="' + k + '" aria-pressed="false">' + (k === 'axis' ? 'Axis of symmetry' : k === 'vertex' ? 'Vertex' : NAME[k]) + '</button>').join('') + '</div>' +
      '<div class="hs-info" id="note" role="status" aria-live="polite">Click one of the four buttons to begin.</div>' +
      '<div class="row"><button type="button" id="newgraph" class="another">See another function</button><button type="button" class="primary" id="go" disabled>Continue to questions</button></div>' +
      '<p class="muted small" id="lockmsg">Try all four buttons to continue.</p></div></div></div>';
    const $ = s => root.querySelector(s), wrap = $('#gwrap');
    function paint() {
      $('#forms').innerHTML = forms(m, kind ? HL[kind] : {}, true);
      wrap.innerHTML = graph(m, { marks: kind ? marks(m, kind, false) : [] });
      if (wrap.fresh) wrap.fresh();
      root.querySelectorAll('[data-kind]').forEach(b => {
        b.setAttribute('aria-pressed', String(b.dataset.kind === kind));
        b.classList.toggle('tried', tried.has(b.dataset.kind));
      });
      if (kind) $('#note').innerHTML = '<strong>' + NOTE[kind] + '</strong>';
      if (tried.size === KINDS.length) {
        $('#go').disabled = false;
        $('#lockmsg').textContent = 'Look at as many functions as you like, then continue when you are ready.';
      }
    }
    paint(); MW.quad.wireZoom(root, m); wireForms($('#forms'), () => m);
    root.querySelectorAll('[data-kind]').forEach(b => b.addEventListener('click', () => { kind = b.dataset.kind; tried.add(kind); paint(); }));
    $('#newgraph').addEventListener('click', () => { m = lessonPick(); paint(); wrap.setView(m); });
    $('#go').addEventListener('click', () => guided(root, onExit));
    $('#back').addEventListener('click', onExit);
    settle(root);
  }

  /* ---------------- Part 2: guided questions ---------------- */
  // Hints come in order. hl: what to highlight in the equations once the hint is open.
  function hintsFor(m, kind) {
    const T = MW.tex;
    if (kind === 'xint') return [
      { t: 'Each factor in the factored form corresponds to an x-intercept.', hl: { f1: 'h1', f2: 'h2' } },
      { t: 'What happens to the equation when ' + T('x = ' + tex(m.r2)) + '?' },     // the root of the (x + c) factor
      { t: 'The x-intercepts come from the x-value that makes each factor equal to 0.' },
      { t: 'Set each factor equal to 0 and solve for the x-value.' }];
    if (kind === 'yint') return [
      { t: 'Look at the standard form.', hl: { std: 'look' } },
      { t: 'What happens when you input ' + T('x = 0') + '?' },
      { t: 'The c value is the y-value from the y-intercept.', hl: { std: 'look', c: 'h1' } }];
    if (kind === 'axis') return [
      { t: 'You can use the roots to find the axis of symmetry.' },
      { t: 'The axis of symmetry is the midpoint between the roots.' },
      { t: 'Add the roots together and divide by 2.' }];
    return [
      { t: 'Use the axis of symmetry. It goes through the vertex.' },
      { t: 'You can input the x-value from the axis into either form and solve for the y-value of the point.' }];
  }
  const ASK = {
    xint: 'Find the x-intercepts.', yint: 'Find the y-intercept.',
    axis: 'Find the axis of symmetry.', vertex: 'Find the vertex.'
  };
  // Ways students explain each answer. good: a sound method. Otherwise fb says what to fix.
  // show: the method worked out with this quadratic. The axis hints lead to the midpoint, but the
  // formula is just as correct, so both are shown.
  const halfway = m => 'Halfway between ' + MW.tex(tex(m.roots[0])) + ' and ' + MW.tex(tex(m.roots[1])) + ': <span class="nb">' + MW.tex('x = ' + mid(m) + ' = ' + tex(m.h)) + '</span>';
  const withFormula = m => 'With ' + MW.tex('a = ' + m.a) + ' and ' + MW.tex('b = ' + m.b) + ': <span class="nb">' + MW.tex(formula(m)) + '</span>';
  const WAYS = {
    xint: [
      { t: 'I set each factor equal to 0 and solved for x.', good: true, fb: 'That works every time, because y is 0 whenever one of the factors is 0.' },
      { t: 'I looked for the x-values that make y equal to 0.', good: true, fb: 'Every x-intercept has y = 0. The factored form makes those x-values quick to find: set each factor equal to 0.' },
      { t: 'I took the number in each factor and switched its sign.', fb: 'That shortcut only works when x has no number in front of it. For a factor like (2x + 4), you also have to divide by the 2. Setting each factor equal to 0 always works.' }],
    yint: [
      { t: 'I used the c value from the standard form.', good: true, fb: 'When x is 0, the other two terms are 0, so only c is left.' },
      { t: 'I put in 0 for x and found y.', good: true, fb: 'Every point on the y-axis has x = 0. In standard form, this always leaves just the c value.' },
      { t: 'I put in 0 for y and solved.', fb: 'Setting y equal to 0 gives the x-intercepts. For the y-intercept, set x equal to 0.' }],
    axis: [
      { t: 'I found the number halfway between the two roots.', good: true, fb: 'A parabola is symmetric, so the axis is always at the midpoint of the roots.', show: halfway },
      { t: 'I used x = \u2212b/(2a) with the a and b values from standard form.', good: true, fb: 'This is another correct way to find the axis, and it works even when you do not know the roots.', show: withFormula },
      { t: 'I added the two roots together.', fb: 'That is the first step. To get the midpoint, you also divide the sum by 2.', show: halfway }],
    vertex: [
      { t: 'I put the x-value from the axis into the factored form.', good: true, fb: 'The vertex is on the axis of symmetry, so that x-value gives its y-value.' },
      { t: 'I put the x-value from the axis into the standard form.', good: true, fb: 'The vertex is on the axis of symmetry, so that x-value gives its y-value. The factored form gives the same answer.' },
      { t: 'I estimated the turning point of the graph.', fb: 'The vertex is where the parabola turns, but an estimate can be a little off. Putting the axis x-value into either form gives the exact point.' }]
  };

  function guided(root, onExit) {
    const m = lessonPick();
    let at = 0, peeked = false;                                       // peeked: saw an answer, so this run-through is not saved
    root.innerHTML = '<div class="card">' + header('Part 2 of 3 \u00b7 Guided questions') +
      '<p class="qtext" id="intro">Use the two forms to find each characteristic. The parabola appears once you have all four.</p>' +
      '<p class="unsaved small" id="unsaved" hidden>You saw an answer, so your progress is not being saved this time.</p>' +
      '<div class="qbody split hunt">' + graphArea('') + '<div class="qside"><div id="step"></div></div></div></div>';
    const $ = s => root.querySelector(s);
    $('#back').addEventListener('click', onExit);
    wireForms($('#forms'), () => m);

    function draw(newest) {                                           // found marks; only the newest is labeled
      let list = [];
      KINDS.slice(0, at + (newest ? 1 : 0)).forEach((k, i) => {
        const mine = marks(m, k, newest && i === at ? undefined : false);
        if (k === 'axis') mine.splice(1);                             // the roots are already there
        if (k === 'vertex') mine.splice(0, 1);                        // so is the axis
        list = list.concat(mine);
      });
      $('#gwrap').innerHTML = graph(m, { hideCurve: true, marks: list });
    }

    function ask() {
      const kind = KINDS[at], hints = hintsFor(m, kind);
      let open = 0, tries = 0, hl = {};
      $('#forms').innerHTML = forms(m, {}, true);
      draw(false);
      $('#step').innerHTML = '<div class="pstep"><div class="small muted">Question ' + (at + 1) + ' of 4</div><div class="ask">' + ASK[kind] + '</div></div>' +
        '<form id="f" class="qform" autocomplete="off">' + fields(kind, false) +
        '<div class="row"><button type="submit" class="primary">Check</button><button type="button" id="hint" class="hintbtn">I need a hint</button><button type="button" id="reveal" class="revealbtn" hidden>Show me the answer</button></div></form>' +
        '<div class="feedback" id="fb" role="status" aria-live="polite"></div>' +
        '<div id="confirm" class="confirm" hidden><p>Are you sure you want a hint?</p><div class="row"><button type="button" id="yes" class="primary">Yes, show a hint</button><button type="button" id="no">Not yet</button></div></div>' +
        '<div id="warn" class="confirm warn" role="alertdialog" aria-labelledby="warn-t" hidden><p id="warn-t">' + (peeked ? 'Your progress is already not being saved this time. Do you still want to see the answer?'
          : '<strong>If you see the answer, your progress in this lesson will not be saved.</strong> You can still finish these questions, but ' + (MW.store.flag(FLAG) ? 'this run-through will not count.' : 'you will need to restart the lesson and complete it on your own before you can practice.')) +
        '</p><div class="row"><button type="button" id="keep" class="primary">Keep trying</button><button type="button" id="show" class="revealbtn">Show me the answer</button></div></div>' +
        '<ol class="hints" id="hints" aria-live="polite"></ol>';
      const fb = $('#fb'), hintBtn = $('#hint');
      $('[data-f]').focus({ preventScroll: true });

      hintBtn.addEventListener('click', () => {
        $('#confirm').hidden = false; $('#yes').focus();
      });
      $('#no').addEventListener('click', () => { $('#confirm').hidden = true; hintBtn.focus(); });
      $('#yes').addEventListener('click', () => {
        $('#confirm').hidden = true;
        hintBtn.classList.remove('nudge');
        const h = hints[open]; open += 1;
        fb.textContent = '';
        if (h.hl) { hl = h.hl; $('#forms').innerHTML = forms(m, hl, true); }
        $('#hints').insertAdjacentHTML('beforeend', '<li>' + h.t + '</li>');
        if (open < hints.length) hintBtn.textContent = 'I need another hint';
        else { hintBtn.hidden = true; $('#reveal').hidden = false; }   // out of hints
        $('[data-f]').focus({ preventScroll: true });
      });
      // Seeing the answer means this run-through is not saved, so warn first.
      $('#reveal').addEventListener('click', () => { $('#warn').hidden = false; $('#keep').focus(); });
      $('#keep').addEventListener('click', () => { $('#warn').hidden = true; $('[data-f]').focus({ preventScroll: true }); });
      $('#show').addEventListener('click', () => { peeked = true; $('#unsaved').hidden = false; solved(kind, true); });

      $('#f').addEventListener('submit', e => {
        e.preventDefault();
        const vals = {}; root.querySelectorAll('[data-f]').forEach(i => { vals[i.dataset.f] = i.value; });
        const res = grade(m, kind, vals);
        fb.className = 'feedback bad';
        if (res.error) { fb.textContent = res.error; return; }
        if (MW.sound) MW.sound.play(res.ok);
        if (res.ok) { solved(kind, false); return; }
        tries += 1;
        const blank = kind === 'xint' && (!vals.r1.trim() || !vals.r2.trim());
        fb.innerHTML = '<strong>Not quite.</strong> ' + (res.some && kind === 'xint' ? (blank ? 'That one is right, but there is another x-intercept.' : 'One of these is right.')
          : res.some ? (same(read(vals.x), m.h) ? 'The x-value is right.' : 'The y-value is right.') : '') +
          (open < hints.length ? (tries > 1 ? ' <strong>A hint can help you here.</strong> Click the yellow button to see ' + (open ? 'the next one.' : 'one.') : ' Try again, or ask for a hint.') : ' Look back at the hints and try again.');
        // More than one miss: make the hint button stand out until they open a hint.
        hintBtn.classList.toggle('nudge', tries > 1 && open < hints.length);
      });
    }

    // Right answer (or shown): mark it on the graph, then ask how they found it.
    function solved(kind, shown) {
      draw(true);
      $('#forms').innerHTML = forms(m, HL[kind], true);
      const top = '<div class="pstep"><div class="small muted">Question ' + (at + 1) + ' of 4</div><div class="ask">' +
        (shown ? 'Here is how to find the ' + NAME[kind] + '.' : 'Correct! You found the ' + NAME[kind] + '.') + '</div>' + (shown ? work(m, kind) : '') + '</div>';
      if (shown) {
        $('#step').innerHTML = top + '<div class="row"><button type="button" class="primary" id="on">Continue</button></div>';
        $('#on').addEventListener('click', forward); $('#on').focus({ preventScroll: true });
        if (window.innerWidth < 720) $('#step').scrollIntoView({ block: 'start' });   // start reading at the top of the work
        return;
      }
      $('#step').innerHTML = top + '<form id="ex"><label for="mine"><strong>How did you find ' + (kind === 'xint' ? 'them' : 'it') + '?</strong> Explain in your own words.</label>' +
        '<textarea id="mine" rows="3"></textarea><p class="muted small">Your explanation stays on this page. It is not saved or sent anywhere.</p>' +
        '<div class="feedback bad" id="fb" role="status" aria-live="polite"></div><div class="row"><button type="submit" class="primary">Compare my explanation</button></div></form>';
      $('#mine').focus({ preventScroll: true });
      $('#ex').addEventListener('submit', e => {
        e.preventDefault();
        const mine = $('#mine').value.trim();
        if (mine.split(/\s+/).length < 3) { $('#fb').textContent = 'Write a few words about what you did first.'; return; }
        compare(kind, mine, top);
      });
    }

    function compare(kind, mine, top) {
      const ways = MW.shuffle(WAYS[kind]).concat([{ t: 'None of these is close to mine.', none: true, good: true }]);
      const model = WAYS[kind][0];
      const last = ways[ways.length - 1];
      last.fb = 'There is often more than one way. Check yours against this one: \u201c' + model.t + '\u201d ' + model.fb;
      if (kind === 'axis') { last.fb = 'There is more than one way. Here are two correct ones to check yours against.'; last.show = q => halfway(q) + '<br>' + withFormula(q); }
      $('#step').innerHTML = top + '<div class="mine"><span class="small muted">Your explanation</span><div id="said"></div></div>' +
        '<p class="closest"><strong>Which of these is closest to yours?</strong></p><div class="ways">' +
        ways.map((w, i) => '<button type="button" data-i="' + i + '">' + esc(w.t) + '</button>').join('') + '</div>' +
        '<div class="feedback" id="fb" role="status" aria-live="polite"></div><div class="row"><button type="button" class="primary" id="on" hidden>' + (at === 3 ? 'See the graph' : 'Next question') + '</button></div>';
      $('#said').textContent = mine;                                  // as text, never as HTML
      $('#on').addEventListener('click', forward);
      root.querySelectorAll('.ways button').forEach(b => b.addEventListener('click', () => {
        const w = ways[+b.dataset.i], fb = $('#fb');
        root.querySelectorAll('.ways button').forEach(x => { x.disabled = true; });
        b.classList.add(w.good ? 'chosen' : 'fix');
        fb.className = 'feedback ' + (w.good ? 'good' : 'bad');
        fb.innerHTML = '<strong>' + (w.none ? 'That is okay.' : w.good ? 'Good reasoning.' : 'Be careful with this one.') + '</strong> ' + esc(w.fb) + (w.show ? '<div class="why">' + w.show(m) + '</div>' : '');
        $('#on').hidden = false; $('#on').focus();
      }));
    }

    function forward() {
      at += 1;
      if (at < KINDS.length) { ask(); return; }
      if (!peeked) MW.store.setFlag(FLAG, true);
      $('#intro').textContent = peeked ? 'Here are all four characteristics and the parabola they belong to.'
        : 'You found all four characteristics. Here is the parabola they belong to.';
      $('#forms').innerHTML = forms(m, {}, true);
      let list = marks(m, 'xint', false).concat(marks(m, 'yint', false), marks(m, 'vertex', false));
      $('#gwrap').innerHTML = graph(m, { marks: list });
      MW.quad.wireZoom(root, m);
      $('#step').innerHTML = '<ul class="recap"><li><strong>x-intercepts:</strong> ' + m.roots.map(x => MW.tex(ptTex(x, 0))).join(' and ') + '</li>' +
        '<li><strong>y-intercept:</strong> ' + MW.tex(ptTex(0, m.c)) + '</li><li><strong>Axis of symmetry:</strong> ' + MW.tex('x = ' + tex(m.h)) + '</li>' +
        '<li><strong>Vertex:</strong> ' + MW.tex(ptTex(m.h, m.k)) + '</li></ul>' +
        (peeked ? '<div class="confirm warn"><p><strong>This run-through was not saved because you saw an answer.</strong> Restart the lesson and try it again on your own with a new quadratic.' +
          (MW.store.flag(FLAG) ? '' : ' Practice opens once you complete the lesson without seeing an answer.') + '</p></div><div class="row"><button type="button" class="primary" id="redo">Restart the lesson</button></div>'
          : '<div class="row"><button type="button" class="primary" id="prac">Continue to practice</button><button type="button" id="more">Try these questions with a new quadratic</button></div>');
      if (peeked) {
        $('#unsaved').hidden = true;                                  // the message above the buttons says it now
        $('#redo').addEventListener('click', () => explore(root, onExit));
        $('#redo').focus({ preventScroll: true });
        return;
      }
      $('#prac').addEventListener('click', () => practice(root, onExit));
      $('#more').addEventListener('click', () => guided(root, onExit));
      $('#prac').focus({ preventScroll: true });
    }
    ask();
    settle(root);
  }

  /* ---------------- Part 3: practice ---------------- */
  const LEVEL = { yint: 800, xint: 850, axis: 950, vertex: 1050 };    // difficulty
  const PROMPT = { xint: 'What are the x-intercepts?', yint: 'What is the y-intercept?', axis: 'What is the axis of symmetry?', vertex: 'What is the vertex?' };

  function makeKind(kind, shape) {
    const m = pick(shape), one = m.roots.length === 1;
    return {
      key: SKILL, d: LEVEL[kind], label: 'Standard and factored form', kind: 'form', split: true,
      html: '<p class="qtext">Both equations are the same quadratic.</p><div class="qgraph"><div id="forms">' + forms(m, {}) + '</div>' +
        '<div class="eqrow"><button type="button" class="zoomreset" id="zoomreset" hidden>Reset graph</button></div><div id="gwrap" hidden></div>' +
        '<div class="legend small" id="legend" hidden><span class="sw good"></span> correct answer <span class="sw bad"></span> your answer</div></div>',
      formHtml: '<div class="pstep"><div class="ask">' + (one && kind === 'xint' ? 'What is the x-intercept?' : PROMPT[kind]) + '</div></div>' + fields(kind, one),
      grade(v) {                                                      // a blank box is a reminder, not a wrong answer
        if (kind === 'xint' && !one && !String(v.r1).trim() !== !String(v.r2).trim()) return { error: 'Fill in both boxes first. There are two x-intercepts.' };
        return grade(m, kind, v);
      },
      showsWork: true,
      explain: ok => (ok ? why(m, kind) : answerText(m, kind) + '<div class="workbox">' + work(m, kind) + '</div>'),
      afterCheck(ok, res, root) {                                     // show the graph: right answer in green, a miss in red
        const good = marks(m, kind).filter(k => kind !== 'axis' || k.type === 'axis').map(k => Object.assign({}, k, { cls: 'good' }));
        const seen = MW.quad.view(m), wrong = [];
        res.typed.filter(t => !t.ok).forEach(t => {
          if (t.axis != null) { if (Math.abs(t.axis) <= 8) wrong.push({ type: 'axis', x: t.axis }); }
          else if (Math.abs(t.x) <= 8 && t.y >= seen.ylo && t.y <= seen.yhi) wrong.push({ type: 'pt', x: t.x, y: t.y });
        });
        const wrap = root.querySelector('#gwrap');
        wrap.hidden = false;
        wrap.innerHTML = graph(m, { marks: good, wrong });
        root.querySelector('#forms').innerHTML = forms(m, HL[kind]);
        root.querySelector('#legend').hidden = !wrong.length;
        MW.quad.wireZoom(root, m);
      },
      _m: m, _kind: kind, _shape: shape
    };
  }
  function answerText(m, kind) {
    const T = MW.tex;
    if (kind === 'xint') return m.roots.length === 1 ? 'The only x-intercept is ' + T(ptTex(m.r1, 0)) + '.' : 'The x-intercepts are ' + m.roots.map(x => T(ptTex(x, 0))).join(' and ') + '.';
    if (kind === 'yint') return 'The y-intercept is ' + T(ptTex(0, m.c)) + '.';
    if (kind === 'axis') return 'The axis of symmetry is ' + T('x = ' + tex(m.h)) + '.';
    return 'The vertex is ' + T(ptTex(m.h, m.k)) + '.';
  }
  /* Hard format, like the one in the characteristics lesson: all four characteristics in one question, in
     plain boxes. Nothing shows how to write the answers, so students have to know that an intercept is a
     point and an axis is an equation. Writing one the wrong way is a reminder, not a wrong answer; the
     reminder adds an example after two of them, so nobody gets stuck on notation. */
  const D_HARD = 1100, HARD_COUNTS = 3;                               // a hard question counts as three
  const ASK_HARD = { xint: 'List every x-intercept.', yint: 'What is the y-intercept?', axis: 'What is the axis of symmetry?', vertex: 'What is the vertex?' };
  // '(1, 0) and (3, 0)' -> [{x, y}, ...], or null if anything in it is not a point
  function readPoints(str) {
    const t = String(str).trim().toLowerCase(), pts = [];
    let bad = false;
    const rest = t.replace(/\(([^(),]+),([^(),]+)\)/g, (all, l, r) => {
      const x = read(l), y = /=/.test(l + r) ? null : read(r);
      if (!x || !y) bad = true; else pts.push({ x: x.v, y: y.v });
      return ' ';
    });
    return bad || !pts.length || rest.replace(/\b(and|or)\b|[\s,;&]/g, '') !== '' ? null : pts;
  }
  function readAxis(str) { return /^\s*x\s*=/i.test(str) ? read(str) : null; }

  // Keeps a shuffled order, except that the axis of symmetry always comes before the vertex, because
  // students need the axis to find it.
  function axisFirst(list, kindOf) {
    const spots = list.map((x, i) => i).filter(i => kindOf(list[i]) === 'axis' || kindOf(list[i]) === 'vertex');
    const inOrder = spots.map(i => list[i]).sort((a, b) => (kindOf(a) === 'axis' ? 0 : 1) - (kindOf(b) === 'axis' ? 0 : 1));
    spots.forEach((i, j) => { list[i] = inOrder[j]; });
    return list;
  }

  function makeHard(shape) {
    const m = pick(shape);
    let slips = 0;                                                    // answers written the wrong way so far
    const row = k => '<div class="qfield" data-field="' + k + '"><span class="fl">' + ASK_HARD[k] + '</span><input type="text" class="wide" data-f="' + k +
      '" aria-label="' + ASK_HARD[k] + '" autocomplete="off" autocapitalize="off" spellcheck="false"></div>';
    return {
      key: SKILL, d: D_HARD, label: 'Standard and factored form', kind: 'form', split: true,
      html: '<p class="qtext">Find all four characteristics of this quadratic. Type each answer in full.</p><div class="qgraph"><div id="forms">' + forms(m, {}) + '</div>' +
        '<div class="eqrow"><button type="button" class="zoomreset" id="zoomreset" hidden>Reset graph</button></div><div id="gwrap" hidden></div>' +
        '<div class="legend small" id="legend" hidden></div><div class="offnote small" id="offnote" hidden></div></div>',
      formHtml: '<div class="qfields">' + axisFirst(MW.shuffle(KINDS), k => k).map(row).join('') + '</div>',
      grade(v) {
        if (KINDS.some(k => !String(v[k] == null ? '' : v[k]).trim())) return { error: 'Answer all four before you check.' };
        const got = { xint: readPoints(v.xint), yint: readPoints(v.yint), axis: readAxis(v.axis), vertex: readPoints(v.vertex) };
        ['yint', 'vertex'].forEach(k => { if (got[k] && got[k].length > 1) got[k] = null; });
        const wrongWay = KINDS.filter(k => !got[k]);
        if (wrongWay.length) {
          slips += 1;
          const more = slips > 2, how = { xint: 'Write each x-intercept as a point' + (more ? ', like (2, 0).' : '.'), yint: 'Write the y-intercept as a point' + (more ? ', like (0, 5).' : '.'),
            axis: 'Write the axis of symmetry as an equation' + (more ? ', like x = 2.' : '.'), vertex: 'Write the vertex as a point' + (more ? ', like (2, -5).' : '.') };
          return { error: 'Check how you wrote your answers. ' + wrongWay.map(k => how[k]).join(' ') };
        }
        const is = (p, x, y) => near(p.x, x) && near(p.y, y), y = got.yint[0], ver = got.vertex[0];
        const marks = {
          xint: m.roots.every(r => got.xint.some(p => is(p, r, 0))) && got.xint.every(p => m.roots.some(r => is(p, r, 0))),
          yint: is(y, 0, m.c), axis: near(got.axis.v, m.h), vertex: is(ver, m.h, m.k)
        };
        return { ok: KINDS.every(k => marks[k]), missed: KINDS.filter(k => !marks[k]).length, marks, typed: { vertex: ver, axis: got.axis.v, yint: y, roots: got.xint } };
      },
      explain: (ok, res) => (ok ? 'You found all four characteristics on your own.'
        : 'Here is the work for what you missed.' + KINDS.filter(k => !res.marks[k]).map((k, i) =>   // one at a time, so it is not a wall of math
          '<details class="workbox"' + (i === 0 ? ' open' : '') + '><summary>' + answerText(m, k) + '</summary>' + work(m, k) + '</details>').join('')),
      showsWork: true,
      afterCheck(ok, res, root) {                                     // the graph: correct answers in green, misses in red
        root.querySelector('#gwrap').hidden = false;
        root.querySelector('#offnote').hidden = false;
        MW.quad.showAnswers(m, { marks: Object.assign({ roots: res.marks.xint }, res.marks), typed: res.typed }, root);
        MW.quad.wireZoom(root, m);
      },
      _m: m, _kind: 'hard', _shape: shape
    };
  }
  // The share of extra hard questions: none for a new student, rising to 80% as the skill rating goes up.
  function pHard() {
    const it = MW.store.get(SKILL), r = it ? it.rating : 800;
    return Math.max(0, Math.min(0.8, (r - 850) / 350));
  }

  function makeWhich(shape) {
    const m = pick(shape), std = Math.random() < 0.5;
    return {
      key: SKILL, d: 700, label: 'Standard and factored form', kind: 'choice',
      html: '<p class="qtext">Which form is this equation in?</p><div class="math">' + MW.tex(std ? stdTex(m) : facTex(m)) + '</div>',
      choices: ['Standard form', 'Factored form'], answerIndex: std ? 0 : 1,
      explain: () => (std ? 'Standard form is a sum of terms, ' + MW.tex('y = ax^{2} + bx + c') + '. It shows you the y-intercept right away.'
        : 'Factored form is a product of factors in parentheses. It shows you where the x-intercepts come from.'),
      _m: m, _kind: 'which', _shape: shape
    };
  }
  // A round counts as ten questions. A hard question counts as three. Every round has one, and a second
  // becomes more likely as the student improves, so there are seven or four short questions. They always
  // include exactly one x-intercept question with a single root (a perfect square), one on each other
  // characteristic, and one more perfect square. Short questions on the axis come before ones on the vertex.
  function roundPlan() {
    const p = pHard(), nHard = Math.random() < p ? 2 : 1, other = MW.choice(['yint', 'axis', 'vertex']);
    const plan = [{ kind: 'xint', shape: 'square' }, { kind: other, shape: 'square' }];
    ['yint', 'axis', 'vertex'].forEach(k => { if (nHard === 1 || k !== other) plan.push({ kind: k, shape: 'one' }); });
    if (nHard === 1) plan.push({ kind: 'xint', shape: 'one' }, { kind: 'which', shape: MW.choice(['one', 'one', 'square']) });
    const hard = [];
    for (let i = 0; i < nHard; i++) hard.push({ kind: 'hard', shape: MW.choice(['one', 'one', 'one', 'square']) });
    return axisFirst(p > 0 ? MW.shuffle(plan.concat(hard)) : MW.shuffle(plan).concat(hard), q => q.kind);   // a new student gets the hard one last
  }
  const makeQ = s => (s.kind === 'which' ? makeWhich(s.shape) : s.kind === 'hard' ? makeHard(s.shape) : makeKind(s.kind, s.shape));
  const reviewQ = () => makeQ({ kind: Math.random() < pHard() ? 'hard' : MW.choice(KINDS.concat('which')), shape: MW.choice(['one', 'one', 'one', 'square']) });

  // Opens only after the lesson is completed without seeing an answer (FLAG).
  function practice(root, onExit) {
    const plan = roundPlan(), nHard = plan.filter(q => q.kind === 'hard').length;
    MW.ui.session(root, {
      title: 'Standard and factored form', count: plan.length, weights: plan.map(q => (q.kind === 'hard' ? HARD_COUNTS : 1)),
      next: i => makeQ(plan[i]),
      onReview: () => explore(root, onExit),                          // offered after two misses in a row
      onFinish(results) {
        const sum = f => results.reduce((t, r) => t + r[f], 0);
        root.innerHTML = '<div class="card"><h2>Practice complete</h2><p><strong>' + sum('earned') + ' of ' + sum('points') + '</strong> correct.</p>' +
          '<p class="muted">' + (nHard === 1 ? 'This round had one "type it all in" question, which counts as 3. You will see more of these as you improve.'
            : 'This round had two "type it all in" questions, which count as 3 each.') + '</p>' +
          MW.ui.breakdown(results) +
          '<div class="row"><button type="button" class="primary" id="again">Practice again</button>' +
          '<button type="button" id="replay">Review the lesson</button><button type="button" id="home">Home</button></div></div>';
        root.querySelector('#again').addEventListener('click', () => practice(root, onExit));
        root.querySelector('#replay').addEventListener('click', () => explore(root, onExit));
        root.querySelector('#home').addEventListener('click', onExit);
        root.querySelector('#again').focus();
      },
      onExit: () => start(root, onExit)
    });
  }

  function start(root, onExit) {
    const done = MW.store.flag(FLAG);
    root.innerHTML = '<div class="card"><div class="row"><h2 style="margin:0">' + esc(TITLE) + '</h2><span style="flex:1"></span><button type="button" id="back">\u2190 Home</button></div>' +
      '<p class="muted">Quadratic Functions</p>' + MW.concepts.objectiveHTML(ID) +
      '<ol class="steps"><li><strong>Explore:</strong> see how each form connects to the graph.</li>' +
      '<li><strong>Guided questions:</strong> find each characteristic from the equations, with hints if you want them.</li>' +
      '<li><strong>Practice:</strong> try a variety of quadratics.</li></ol>' +
      '<div class="row">' + (done ? '<button type="button" class="primary" id="prac">Start practice</button><button type="button" id="learn">Review the lesson</button>'
        : '<button type="button" class="primary" id="learn">Start the lesson</button>') + '</div></div>';
    root.querySelector('#back').addEventListener('click', onExit);
    root.querySelector('#learn').addEventListener('click', () => explore(root, onExit));
    if (done) root.querySelector('#prac').addEventListener('click', () => practice(root, onExit));
  }

  MW.quadForms = { POOLS, work, model, makeKind, makeHard, readPoints, makeWhich, roundPlan, reviewQ, grade, SKILL, explore, guided, practice };
  MW.concepts.register(ID, { start, makeQuestion: reviewQ });
})();
