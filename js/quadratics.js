// Quadratic Functions lesson: "Introducing the Characteristics of Quadratics".
//   Part 1  Hot spot hunt: click the five labeled spots on one fixed graph (the vertex,
//           the two roots, the y-intercept and the axis of symmetry) to see what each is.
//           All five must be found before the practice unlocks.
//   Part 2  Practice: a new graph every time, tracked as ONE skill. Each question covers
//           the vertex, the axis of symmetry, the y-intercept and the roots, in one of three
//           formats:
//             plot  (easy) the characteristics are given one at a time and the student marks each
//                   on an empty grid; the parabola is drawn at the end to confirm the marks
//             easy  read the graph: boxes with the symbols and y-values already filled in
//             hard  read the graph, nothing filled in: the student types every point and the equation
//           Every round of 5 has at least one of each format. The other two depend on the
//           skill rating: easy for a new student, more often hard as it rises (see pHard).
// All graphs are y = a(x - h)^2 + k with a in {+-1/3, +-1/2, +-1, +-2, +-3}, chosen so the
// vertex, y-intercept, roots and the standard-form coefficients are all whole numbers, so no
// answer is ever a fraction. Every round of 5 graphs always contains: a vertex on the y-axis
// (exactly one), at least one graph with one root, at least one with no roots, at least one
// that opens downward (and three with two roots).
(function () {
  'use strict';
  const MW = window.MW, R = MW.rand, esc = MW.esc;
  const ID = 'a1-quad-characteristics';
  const FLAG = 'lesson:' + ID + ':hunt';
  const SKILL = 'concept:' + ID + ':skill';
  const TITLE = 'Introducing the Characteristics of Quadratics';
  const D_EASY = 850, D_HARD = 1100;
  const ROUND = 5;

  /* ---------------- formatting ---------------- */
  const fm = n => (n < 0 ? '\u2212' : '') + Math.abs(n);           // plain text, true minus sign
  const pt = (x, y) => '(' + fm(x) + ', ' + fm(y) + ')';
  const ptTex = (x, y) => '(' + x + ', ' + y + ')';
  const near = (p, q) => Math.abs(p - q) < 1e-9;
  const isInt = x => near(x, Math.round(x));

  const aTex = m => (near(m, 1) ? '' : near(m, 0.5) ? '\\frac{1}{2}' : near(m, 1 / 3) ? '\\frac{1}{3}' : String(Math.round(m)));
  const aPlain = m => (near(m, 1) ? '' : near(m, 0.5) ? '\u00bd' : near(m, 1 / 3) ? '\u2153' : String(Math.round(m)));
  function stdTerms(a, b, c) {                                       // pieces of y = ax^2 + bx + c
    const t = [{ s: a < 0 ? '-' : '', v: aTex(Math.abs(a)), vp: aPlain(Math.abs(a)), x: 'x^{2}', p: 'x\u00b2' }];
    if (b !== 0) { const v = Math.abs(b) === 1 ? '' : String(Math.abs(b)); t.push({ s: b < 0 ? '-' : '+', v, vp: v, x: 'x', p: 'x' }); }
    if (c !== 0) { const v = String(Math.abs(c)); t.push({ s: c < 0 ? '-' : '+', v, vp: v, x: '', p: '' }); }
    return t;
  }
  const stdTex = (a, b, c) => 'y = ' + stdTerms(a, b, c).map((t, i) => (i === 0 ? t.s : ' ' + t.s + ' ') + t.v + t.x).join('');
  const stdPlain = (a, b, c) => 'y = ' + stdTerms(a, b, c).map((t, i) => (i === 0 ? t.s.replace('-', '\u2212') : ' ' + t.s.replace('-', '\u2212') + ' ') + t.vp + t.p).join('');

  /* ---------------- the parabola y = a(x - h)^2 + k ---------------- */
  function model(a, h, k) {
    const b = Math.round(-2 * a * h), c = Math.round(a * h * h + k);
    let roots = [];
    if (k === 0) roots = [h];
    else if (-k / a > 0) { const d = Math.round(Math.sqrt(-k / a)); roots = [h - d, h + d]; }
    return { a, b, c, h, k, roots };
  }

  // Every graph the lesson may use: whole-number vertex, intercept, roots and coefficients,
  // everything visible in the drawn window.
  const A_MAGS = [1 / 3, 1 / 2, 1, 2, 3];
  const A_WEIGHT = { 0.333: 0.175, 0.5: 0.175, 1: 0.3, 2: 0.175, 3: 0.175 };    // |a| = 1 shows up a little more often
  const wKey = m => (near(m, 1 / 3) ? 0.333 : m);
  function buildPool() {
    const pool = [];
    for (const mag of A_MAGS) for (const sign of [1, -1]) {
      const a = sign * mag;
      for (let h = -6; h <= 6; h++) {
        if (!isInt(-2 * a * h)) continue;                            // standard-form b must be a whole number
        const ks = [[0, 1]];
        for (let d = 1; d <= 7; d++) { const k = -a * d * d; if (isInt(k)) ks.push([Math.round(k), 2]); }
        for (let q = 1; q <= 8; q++) ks.push([sign * q, 0]);
        for (const kk of ks) {
          const k = kk[0];
          if (!isInt(a * h * h + k)) continue;                       // y-intercept must be a whole number
          const m = model(a, h, k);
          if (m.roots.length !== kk[1]) continue;
          const lo = Math.min(m.k, m.c, 0), hi = Math.max(m.k, m.c, 0);
          if (hi - lo > 12 || Math.abs(m.c) > 10) continue;          // keep every feature in view
          if (m.roots.some(r => Math.abs(r) > 7)) continue;
          pool.push(m);
        }
      }
    }
    return pool;
  }
  const POOL = buildPool();

  let recent = [];                                                    // avoid repeating a graph
  const sig = m => m.a.toFixed(3) + '|' + m.h + '|' + m.k;
  // spec: { roots: 0|1|2, up: bool, h0: bool }   h0 = vertex on the y-axis (the vertex IS the y-intercept)
  function pickModel(spec) {
    let cands = POOL.filter(m => m.roots.length === spec.roots && (m.a > 0) === spec.up && (spec.h0 ? m.h === 0 : m.h !== 0));
    if (!cands.length) throw new Error('quadratics: no graph for ' + JSON.stringify(spec));
    const fresh = cands.filter(m => recent.indexOf(sig(m)) < 0);
    if (fresh.length) cands = fresh;
    const mags = Array.from(new Set(cands.map(m => wKey(Math.abs(m.a)))));
    let t = Math.random() * mags.reduce((s, g) => s + A_WEIGHT[g], 0), mag = mags[0];
    for (const g of mags) { t -= A_WEIGHT[g]; if (t <= 0) { mag = g; break; } }
    const same = cands.filter(m => wKey(Math.abs(m.a)) === mag);
    const m = MW.choice(same);
    recent.push(sig(m)); if (recent.length > 12) recent.shift();
    return m;
  }

  // Five graphs per round. Required: exactly one vertex on the y-axis (put on a graph with two
  // roots or none), a one-root graph, a no-root graph, and at least one that opens down.
  function roundSpecs() {
    const specs = MW.shuffle([2, 2, 2, 1, 0]).map(r => ({ roots: r, up: Math.random() >= 0.35, h0: false }));
    if (!specs.some(s => !s.up)) specs[R(0, specs.length - 1)].up = false;
    const eligible = specs.map((s, i) => i).filter(i => specs[i].roots !== 1);
    specs[MW.choice(eligible)].h0 = true;
    return specs;
  }
  function reviewSpec() {                                             // one stand-alone graph for the daily review
    const t = Math.random(), roots = t < 0.6 ? 2 : t < 0.8 ? 1 : 0;
    return { roots, up: Math.random() >= 0.35, h0: false };
  }

  // The better the skill rating, the larger the share of type-it-all questions: none for a new
  // student, rising to 80% for a strong one.
  function pHard() {
    const it = MW.store.get(SKILL), r = it ? it.rating : 800;
    return Math.max(0, Math.min(0.8, (r - 850) / 350));
  }

  /* ---------------- drawing ---------------- */
  const S = 28, ML = 14, MT = 12, MR = 14, MB = 14;                   // pixels per unit and margins
  const VW = 16 * S + ML + MR, VH = 16 * S + MT + MB;

  function view(m) {                                                  // x from -8 to 8; y window holds every feature
    const lo = Math.floor(Math.min(m.k, m.c, 0)), hi = Math.ceil(Math.max(m.k, m.c, 0));   // whole numbers, even for a fraction vertex
    let ylo, yhi;
    if (m.a > 0) { ylo = lo - 3; yhi = ylo + 16; } else { yhi = hi + 3; ylo = yhi - 16; }
    return { ylo, yhi };
  }

  function graphSVG(m, o) {
    o = o || {};
    const g = view(m), bottom = MT + 16 * S, right = ML + 16 * S;
    const X = x => ML + (x + 8) * S, Y = y => MT + (g.yhi - y) * S, ZX = X(0), ZY = Y(0);
    let s = '<svg class="qg" viewBox="0 0 ' + VW + ' ' + VH + '" role="img" aria-label="' + (o.hideCurve ? 'Empty coordinate grid' : 'Graph of ' + esc(stdPlain(m.a, m.b, m.c))) + '">' +
      '<defs><clipPath id="qclip"><rect x="' + ML + '" y="' + MT + '" width="' + 16 * S + '" height="' + 16 * S + '"/></clipPath></defs>';
    for (let x = -8; x <= 8; x++) s += '<line class="grid" x1="' + X(x) + '" y1="' + MT + '" x2="' + X(x) + '" y2="' + bottom + '"/>';
    for (let y = g.ylo; y <= g.yhi; y++) s += '<line class="grid" x1="' + ML + '" y1="' + Y(y) + '" x2="' + right + '" y2="' + Y(y) + '"/>';
    s += '<line class="axis" x1="' + ML + '" y1="' + ZY + '" x2="' + right + '" y2="' + ZY + '"/>' +
         '<line class="axis" x1="' + ZX + '" y1="' + MT + '" x2="' + ZX + '" y2="' + bottom + '"/>' +
         '<rect class="frame" x="' + ML + '" y="' + MT + '" width="' + 16 * S + '" height="' + 16 * S + '"/>';
    // numbers sit right beside the axes
    for (let x = -8; x <= 8; x++) if (x !== 0) s += '<text class="tk" x="' + X(x) + '" y="' + (ZY + 17) + '" text-anchor="middle">' + fm(x) + '</text>';
    for (let y = g.ylo; y <= g.yhi; y++) if (y !== 0) s += '<text class="tk" x="' + (ZX - 11) + '" y="' + (Y(y) + 4) + '" text-anchor="end">' + fm(y) + '</text>';
    s += '<text class="axl" x="' + (right - 10) + '" y="' + (ZY - 8) + '">x</text><text class="axl" x="' + (ZX + 9) + '" y="' + (MT + 14) + '">y</text>';
    // Marks the student is placing on an empty grid (see "Plot format" below).
    (o.placed || []).slice().sort((p, q) => (p.type === 'axis' ? 0 : 1) - (q.type === 'axis' ? 0 : 1)).forEach(w => {
      s += '<g class="placed' + (w.now ? ' now' : '') + '">' + (w.type === 'axis'
        ? '<line class="axisline" x1="' + X(w.x) + '" y1="' + MT + '" x2="' + X(w.x) + '" y2="' + bottom + '"/>'
        : '<circle class="dot" cx="' + X(w.x) + '" cy="' + Y(w.y) + '" r="8"/>') + '</g>';
    });
    // Labeled marks for other lessons: {type:'pt'|'axis', x, y, cls, label, place}. cls sets the color.
    const extra = (o.marks || []).slice().sort((p, q) => (p.type === 'axis' ? 0 : 1) - (q.type === 'axis' ? 0 : 1)).map(k => {
      const x = X(k.x), text = (tx, ty, an) => (k.label ? '<text class="hl" x="' + tx + '" y="' + ty + '" text-anchor="' + an + '">' + esc(k.label) + '</text>' : '');
      if (k.type === 'axis') {
        return '<g class="mk ' + k.cls + '"><line class="axisline" x1="' + x + '" y1="' + MT + '" x2="' + x + '" y2="' + bottom + '"/>' +
          text(x + (k.x < 0 ? -8 : 8), m.a > 0 ? bottom - 8 : MT + 16, k.x < 0 ? 'end' : 'start') + '</g>';   // label on the side away from the y-axis
      }
      const y = Y(k.y), side = k.x < 0 ? -1 : 1, at = { vertex: [x + 10 * side, y + (m.a > 0 ? 26 : -14), side < 0 ? 'end' : 'start'], below: [x, y + (m.a > 0 ? 28 : -16), 'middle'], rootL: [x - 8, y + (m.a > 0 ? 38 : -14), 'end'], rootR: [x + 8, y + (m.a > 0 ? 38 : -14), 'start'], left: [x - 40, y + 5, 'end'] }[k.place] || [x, y - 14, 'middle'];
      return '<g class="mk ' + k.cls + '"><circle class="dot" cx="' + x + '" cy="' + y + '" r="8"/>' + text(at[0], at[1], at[2]) + '</g>';
    }).join('');
    if (o.hideCurve) return s + extra + '</svg>';

    let pts = '';
    for (let i = 0; i <= 320; i++) { const x = -8 + i * 0.05; pts += X(x).toFixed(1) + ',' + Y(m.a * x * x + m.b * x + m.c).toFixed(1) + ' '; }
    s += '<polyline class="curve" clip-path="url(#qclip)" points="' + pts + '"/>';

    s += extra;
    // After a check the graph carries no text at all, only marks: the true characteristics in green
    // (the axis of symmetry, the vertex, the roots and the y-intercept)...
    if (o.reveal) {
      const gx = X(m.h);
      s += '<g class="rv"><line class="axisline good" x1="' + gx + '" y1="' + MT + '" x2="' + gx + '" y2="' + bottom + '"/>';
      const seen = {};
      [[m.h, m.k]].concat(m.roots.map(r => [r, 0]), [[0, m.c]]).forEach(p => {
        const id = p[0] + ',' + p[1];
        if (seen[id]) return;                                         // points that coincide share one dot
        seen[id] = true;
        s += '<circle class="dot good" cx="' + X(p[0]) + '" cy="' + Y(p[1]) + '" r="7"/>';
      });
      s += '</g>';
    }
    // ...and, in red, the student's wrong answers (only the ones that fit in the window are passed in):
    // a red dot with a cross drawn inside it for a point, a red dotted line for an axis.
    (o.wrong || []).forEach(w => {
      if (w.type === 'axis') {
        const x = X(w.x);
        s += '<g class="rv"><line class="axisline bad" x1="' + x + '" y1="' + MT + '" x2="' + x + '" y2="' + bottom + '"/></g>';
      } else {
        const px = X(w.x), py = Y(w.y), d = 3.6;
        s += '<g class="rv"><circle class="dot bad" cx="' + px + '" cy="' + py + '" r="9"/>' +
             '<line class="xline" x1="' + (px - d) + '" y1="' + (py - d) + '" x2="' + (px + d) + '" y2="' + (py + d) + '"/>' +
             '<line class="xline" x1="' + (px + d) + '" y1="' + (py - d) + '" x2="' + (px - d) + '" y2="' + (py + d) + '"/></g>';
      }
    });

    const spots = o.spots || [];
    spots.filter(sp => sp.kind === 'axis').forEach(sp => {            // the axis first, so the dots sit on top of it
      const found = o.found && o.found.has(sp.id), x = X(sp.x), ly = m.a > 0 ? bottom - 8 : MT + 16;
      s += '<g class="hs axisg' + (found ? ' found' : '') + '" data-id="' + sp.id + '" tabindex="0" role="button" aria-label="' + esc(sp.name) + '">' +
        '<line class="axisline" x1="' + x + '" y1="' + MT + '" x2="' + x + '" y2="' + bottom + '"/>' +
        '<line class="hit" x1="' + x + '" y1="' + MT + '" x2="' + x + '" y2="' + bottom + '"/>' +
        '<text class="hl" x="' + (x + 8) + '" y="' + ly + '">' + esc(found ? sp.name + ': ' + sp.coordText : sp.name) + '</text></g>';
    });
    spots.filter(sp => sp.kind === 'pt').forEach(sp => {
      const found = o.found && o.found.has(sp.id), px = X(sp.x), py = Y(sp.y);
      let lx = px, ly = py, an = 'middle';
      if (sp.place === 'below') { ly = py + (m.a > 0 ? 28 : -16); }
      else if (sp.place === 'rootL') { lx = px - 12; ly = py + 38; an = 'end'; }      // below the axis numbers
      else if (sp.place === 'rootR') { lx = px + 12; ly = py + 38; an = 'start'; }
      else if (sp.place === 'left') { lx = px - 40; ly = py + 5; an = 'end'; }        // past the y-axis numbers
      s += '<g class="hs' + (found ? ' found' : '') + '" data-id="' + sp.id + '" tabindex="0" role="button" aria-label="' + esc(sp.name) + '">' +
        '<circle class="hit" cx="' + px + '" cy="' + py + '" r="18"/><circle class="dot" cx="' + px + '" cy="' + py + '" r="7"/>' +
        '<text class="hl" x="' + lx + '" y="' + ly + '" text-anchor="' + an + '">' + esc(found ? sp.name + ' ' + sp.coordText : sp.name) + '</text></g>';
    });
    return s + '</svg>';
  }

  const graphBlock = (m, o) => '<div class="qgraph"><div class="eqrow"><div class="eq">' + MW.tex(stdTex(m.a, m.b, m.c)) + '</div>' +
    '<button type="button" class="zoomreset" id="zoomreset" hidden>Reset graph</button></div><div id="gwrap">' + graphSVG(m, o) + '</div>' +
    '<div class="legend small" id="legend" hidden><span class="sw good"></span> correct answer <span class="sw bad"></span> your answer</div>' +
    '<div class="offnote small" id="offnote"></div></div>';

  /* Zoom: one click on the graph zooms in 2 times around that spot. After that, dragging (or the arrow
     keys) moves around the graph. The axis numbers are redrawn so they stay on screen even when an axis itself is out of view. "Reset graph" undoes it.
     Used wherever a click has no other job: the read-the-graph questions, and every finished graph. */
  const ZOOM = 2;
  function wireZoom(root, m) {
    const wrap = root.querySelector('#gwrap'), btn = root.querySelector('#zoomreset');
    let g = view(m);
    const X = x => ML + (x + 8) * S, Y = y => MT + (g.yhi - y) * S;
    const keep = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    let z = 1, left = 0, top = 0;                                     // zoom level and the corner of what is showing

    function numbers(svg) {
      svg.querySelectorAll('.tk').forEach(t => t.remove());
      const w = VW / z, h = VH / z, size = (z === 1 ? 13 : 17 / z);
      const add = (x, y, n, anchor) => {
        const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        t.setAttribute('class', 'tk'); t.setAttribute('x', x); t.setAttribute('y', y); t.setAttribute('text-anchor', anchor);
        t.style.fontSize = size + 'px'; t.style.strokeWidth = 4 / z + 'px';
        t.textContent = fm(n); svg.insertBefore(t, curve);
      };
      // Numbers go below the x-axis and left of the y-axis. With no room there, they switch sides; if
      // the axis is out of view, they sit along the edge.
      const yBelow = Y(0) + size * 1.25, xLeft = X(0) - size * 0.6, bot = top + h, right = left + w;
      const rowY = yBelow > bot - size * 0.4 && Y(0) <= bot ? Y(0) - size : keep(yBelow, top + size * 1.2, bot - size * 0.5);
      const colX = xLeft < left + size * 1.6 && X(0) >= left ? X(0) + size * 2.1 : keep(xLeft, left + size * 1.9, right - size * 0.5);
      const curve = svg.querySelector('.curve');                      // numbers go under the curve and the marks
      for (let x = -8; x <= 8; x++) if (x !== 0 && X(x) > left + size * 2 && X(x) < left + w - size * 0.7) add(X(x), rowY, x, 'middle');
      for (let y = g.ylo; y <= g.yhi; y++) if (y !== 0 && Y(y) > top + size * 0.7 && Y(y) < top + h - size * 1.8) add(colX, Y(y) + size * 0.33, y, 'end');
    }
    function show() {
      const svg = wrap.querySelector('svg');
      svg.setAttribute('viewBox', left + ' ' + top + ' ' + VW / z + ' ' + VH / z);
      svg.style.setProperty('--z', z);
      if (z > 1) numbers(svg);
      btn.hidden = z === 1;
      wrap.classList.toggle('canzoom', z === 1);
      wrap.classList.toggle('canpan', z > 1);
      wrap.setAttribute('aria-label', z > 1 ? 'Graph, zoomed in. Use the arrow keys to move around.' : 'Graph. Press Enter to zoom in.');
    }
    function zoomAt(fx, fy) {                                         // fx, fy: where in the picture, from 0 to 1
      if (z > 1) return;
      const cx = left + fx * VW / z, cy = top + fy * VH / z;
      z = ZOOM;
      moveTo(cx - VW / z / 2, cy - VH / z / 2);
    }
    function moveTo(l, t) {                                           // never past the edge of the graph
      left = keep(l, 0, VW - VW / z); top = keep(t, 0, VH - VH / z);
      show();
    }
    function reset() {
      if (z === 1) return;
      z = 1; left = 0; top = 0;
      wrap.innerHTML = wrap.dataset.full;                             // the original drawing, numbers included
      show();
    }
    // Call after the graph is redrawn (when answers are checked): start again from the full view.
    wrap.fresh = () => { drop(); z = 1; left = 0; top = 0; wrap.dataset.full = wrap.innerHTML; show(); };
    wrap.setView = n => { g = view(n); wrap.fresh(); };               // for a new quadratic in the same graph
    wrap.tabIndex = 0;
    wrap.setAttribute('role', 'button');
    wrap.addEventListener('click', e => {
      const b = wrap.querySelector('svg').getBoundingClientRect();
      zoomAt((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height);
    });
    wrap.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); zoomAt(0.5, 0.5); return; }
      const d = { ArrowLeft: [-S, 0], ArrowRight: [S, 0], ArrowUp: [0, -S], ArrowDown: [0, S] }[e.key];
      if (d && z > 1) { e.preventDefault(); moveTo(left + d[0], top + d[1]); }
    });
    let drag = null;                                                  // where the drag began: pointer and corner
    wrap.addEventListener('pointerdown', e => {
      if (z === 1 || e.button !== 0 || drag) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, left, top };
      wrap.setPointerCapture(e.pointerId);
      wrap.classList.add('panning');
    });
    wrap.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      const b = wrap.querySelector('svg').getBoundingClientRect();
      moveTo(drag.left - (e.clientX - drag.x) / b.width * VW / z, drag.top - (e.clientY - drag.y) / b.height * VH / z);
    });
    const drop = () => { drag = null; wrap.classList.remove('panning'); };
    wrap.addEventListener('pointerup', drop);
    wrap.addEventListener('pointercancel', drop);
    btn.addEventListener('click', () => { reset(); wrap.focus({ preventScroll: true }); });
    wrap.fresh();
  }

  /* ---------------- Part 1: the hot spot hunt ---------------- */
  function huntSpots(m) {
    const r = m.roots;
    const rootDesc = 'A root (also called a zero or x-intercept) is a point where the graph crosses the x-axis, so y = 0.';
    return [
      { id: 'vertex', kind: 'pt', x: m.h, y: m.k, place: 'below', name: 'Vertex', coordText: pt(m.h, m.k), tex: ptTex(m.h, m.k), what: 'Point',
        desc: 'The turning point of the parabola. It is the lowest point when the parabola opens up and the highest when it opens down.' },
      { id: 'root1', kind: 'pt', x: r[0], y: 0, place: 'rootL', name: 'Root', coordText: pt(r[0], 0), tex: ptTex(r[0], 0), what: 'Point', desc: rootDesc },
      { id: 'root2', kind: 'pt', x: r[1], y: 0, place: 'rootR', name: 'Root', coordText: pt(r[1], 0), tex: ptTex(r[1], 0), what: 'Point', desc: rootDesc },
      { id: 'yint', kind: 'pt', x: 0, y: m.c, place: 'left', name: 'y-intercept', coordText: pt(0, m.c), tex: ptTex(0, m.c), what: 'Point',
        desc: 'The point where the graph crosses the y-axis, so x = 0.' },
      { id: 'axis', kind: 'axis', x: m.h, name: 'Axis of symmetry', coordText: 'x = ' + fm(m.h), tex: 'x = ' + m.h, what: 'Equation',
        desc: 'The vertical line through the vertex. It splits the parabola into two mirror-image halves.' }
    ];
  }

  function hunt(root, onExit) {
    const m = model(1, 1, -4);                                         // y = x^2 - 2x - 3, roots -1 and 3
    const spots = huntSpots(m), found = new Set();
    root.innerHTML =
      '<div class="card"><div class="row"><h2 style="margin:0">' + esc(TITLE) + '</h2><span style="flex:1"></span><button type="button" id="back">\u2190 Home</button></div>' +
      '<p class="muted">Part 1 of 2 \u00b7 Hot spot hunt</p>' +
      '<p>This parabola has five important features. Click each labeled spot to see what it is. Find all five to unlock the practice.</p>' +
      '<div class="qbody split hunt">' + graphBlock(m, { spots, found }) +
      '<div class="qside"><div class="hs-info" id="info" role="status" aria-live="polite">Click a spot on the graph to begin.</div>' +
      '<div class="row"><strong id="count">Found 0 of 5</strong><span style="flex:1"></span>' +
      '<button type="button" class="primary" id="go" disabled>Continue to practice</button></div>' +
      '<p class="muted small" id="lockmsg">Find all five features to continue.</p></div></div></div>';
    root.querySelector('#back').addEventListener('click', onExit);
    root.querySelector('#go').addEventListener('click', () => practice(root, onExit));

    function pick(id) {
      const sp = spots.find(x => x.id === id);
      found.add(id);
      root.querySelector('#gwrap').innerHTML = graphSVG(m, { spots, found });
      const el = root.querySelector('[data-id="' + id + '"]'); if (el) el.focus({ preventScroll: true });
      root.querySelector('#info').innerHTML = '<strong>' + esc(sp.name) + '.</strong> ' + esc(sp.desc) +
        '<div class="coord">' + sp.what + ': ' + MW.tex(sp.tex) + '</div>';
      root.querySelector('#count').textContent = 'Found ' + found.size + ' of ' + spots.length;
      if (found.size === spots.length) {
        MW.store.setFlag(FLAG, true);
        root.querySelector('#go').disabled = false;
        root.querySelector('#lockmsg').textContent = 'You found all five. Nice work! Continue when you are ready.';
      }
    }
    const wrap = root.querySelector('#gwrap');
    wrap.addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) pick(g.dataset.id); });
    wrap.addEventListener('keydown', e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const g = e.target.closest('[data-id]'); if (g) { e.preventDefault(); pick(g.dataset.id); }
    });
  }

  /* ---------------- Part 2: practice ---------------- */
  // Easy format: boxes with the symbols and the fixed y-values already there, and a drop-down
// (0, 1 or 2) that decides how many root boxes appear.
  const inp = (name, label) => '<input type="text" data-f="' + name + '" aria-label="' + label + '" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false">';
  const FIELDS_EASY = [
    '<div class="qfield" data-field="vertex"><span class="fl">What is the vertex?</span><span class="pt"><span class="fs">(</span>' + inp('vx', 'Vertex x') + '<span class="fs">,</span>' + inp('vy', 'Vertex y') + '<span class="fs">)</span></span></div>',
    '<div class="qfield" data-field="axis"><span class="fl">What is the axis of symmetry?</span><span class="pt"><span class="fs">x =</span>' + inp('ax', 'Axis of symmetry, x equals') + '</span></div>',
    '<div class="qfield" data-field="yint"><span class="fl">What is the y-intercept?</span><span class="pt"><span class="fs">( 0 ,</span>' + inp('iy', 'y-intercept y value') + '<span class="fs">)</span></span></div>',
    '<div class="qfield" data-field="roots"><span class="fl">How many roots are there?</span>' +
    '<select data-f="nroots" aria-label="How many roots are there?"><option value="">Choose...</option><option value="0">0 roots</option><option value="1">1 root</option><option value="2">2 roots</option></select>' +
    '<span class="rootboxes" id="rootboxes"></span></div>'
  ];
  // The dropdown decides what follows: nothing for 0 roots, "What is the root?" and one box for 1,
  // "What are the roots?" and two boxes for 2.
  function wireRootsMenu(root) {
    const sel = root.querySelector('[data-f="nroots"]'), box = root.querySelector('#rootboxes');
    if (!sel || !box) return;
    sel.addEventListener('change', () => {
      const n = parseInt(sel.value, 10) || 0;
      let h = '';
      if (n > 0) {
        h = '<span class="fl">' + (n === 1 ? 'What is the root?' : 'What are the roots?') + '</span>';
        for (let i = 1; i <= n; i++) h += '<span class="pt"><span class="fs">(</span>' + inp('r' + i, (n === 1 ? 'Root' : i === 1 ? 'First root' : 'Second root') + ' x value') + '<span class="fs">, 0 )</span></span>';
      }
      box.innerHTML = h;
      const first = box.querySelector('input'); if (first) first.focus();
    });
  }

  // Hard format: nothing is filled in. The student writes every point and the equation.
  const wide = (name, label) => '<input type="text" class="wide" data-f="' + name + '" aria-label="' + label + '" autocomplete="off" autocapitalize="off" spellcheck="false">';
  const FIELDS_HARD = [
    '<div class="qfield" data-field="vertex"><span class="fl">What is the vertex?</span>' + wide('hv', 'What is the vertex?') + '</div>',
    '<div class="qfield" data-field="axis"><span class="fl">What is the axis of symmetry?</span>' + wide('ha', 'What is the axis of symmetry?') + '</div>',
    '<div class="qfield" data-field="yint"><span class="fl">What is the y-intercept?</span>' + wide('hi', 'What is the y-intercept?') + '</div>',
    '<div class="qfield" data-field="roots"><span class="fl">What are the roots?</span>' + wide('hr', 'What are the roots? Leave blank if there are none.') + '</div>'
  ];
  const HINT_HARD =
    '<p class="muted small">Write each point with parentheses, like (2, -5), and the axis as an equation. List every root as a point, or leave the roots box blank if the graph never touches the x-axis.</p>';
  // The four fields come in a new order each time, so students read each one instead of answering by habit.
  const formHTML = hard => '<div class="qfields">' + MW.shuffle(hard ? FIELDS_HARD : FIELDS_EASY).join('') + (hard ? HINT_HARD : '') + '</div>';

  function expectedRoots(m) { return m.roots.slice().sort((p, q) => p - q); }
  function rootsMatch(m, none, ys, xs) {                              // xs typed roots; ys their typed y-values (hard format) or null
    const E = expectedRoots(m);
    if (E.length === 0) return !!none;
    if (none) return false;
    if (ys && ys.some(y => !near(y, 0))) return false;
    if (E.length === 1) return xs.length >= 1 && xs.every(x => near(x, E[0]));
    const t = xs.slice().sort((p, q) => p - q);
    return t.length === 2 && near(t[0], E[0]) && near(t[1], E[1]);
  }

  // Easy format. Besides ok/marks, the result carries `typed`: what the student wrote, as plottable
  // values, so the lesson can draw the wrong answers on the graph.
  function gradeEasy(v, m) {
    const get = k => (v[k] == null ? '' : String(v[k]));
    const filled = k => get(k).trim() !== '';
    for (const k of ['vx', 'vy', 'ax', 'iy']) if (!filled(k)) return { error: 'Fill in every box for the vertex, the axis of symmetry and the y-intercept.' };
    const n = {};
    for (const k of ['vx', 'vy', 'ax', 'iy']) { n[k] = MW.parseNum(get(k)); if (n[k] === null) return { error: 'Use numbers like 3, -2 or 1/2 in the boxes.' }; }
    if (!filled('nroots')) return { error: 'Choose how many roots the graph has, then type the x-value of each one.' };
    const count = parseInt(get('nroots'), 10), typed = [];
    for (let i = 1; i <= count; i++) {
      if (!filled('r' + i)) return { error: 'Type the x-value of each root.' };
      const x = MW.parseNum(get('r' + i));
      if (x === null) return { error: 'Use numbers like 3, -2 or 1/2 in the root boxes.' };
      typed.push(x);
    }
    const E = expectedRoots(m);
    let rootsOk = count === E.length;
    if (rootsOk && count > 0) { const t = typed.slice().sort((p, q) => p - q); rootsOk = t.every((x, i) => near(x, E[i])); }
    const marks = { vertex: near(n.vx, m.h) && near(n.vy, m.k), axis: near(n.ax, m.h), yint: near(n.iy, m.c), roots: rootsOk };
    return {
      ok: marks.vertex && marks.axis && marks.yint && marks.roots, marks,
      typed: { vertex: { x: n.vx, y: n.vy }, axis: n.ax, yint: { x: 0, y: n.iy }, roots: typed.map(x => ({ x, y: 0 })) }
    };
  }

  const POINT_MSG = 'Write each point with parentheses and a comma, like (2, -5), using numbers only.';
  function parsePoint(s) {
    const t = String(s).trim().replace(/[\u2212\u2013]/g, '-');
    const mm = t.match(/^\(\s*([^,()]+?)\s*,\s*([^,()]+?)\s*\)$/);
    if (!mm) return null;
    const x = MW.parseNum(mm[1]), y = MW.parseNum(mm[2]);
    return x === null || y === null ? null : { x, y };
  }
  function parseRootList(s) {                                         // -> {none:true} | {pts:[{x,y}]} | null
    const t = String(s).trim().toLowerCase().replace(/[\u2212\u2013]/g, '-');
    if (/^(none|no roots?|no real roots?|dne|no x-intercepts?)$/.test(t)) return { none: true };
    const re = /\(\s*([^,()]+?)\s*,\s*([^,()]+?)\s*\)/g, pts = [];
    let mm, last = 0, rest = '';
    while ((mm = re.exec(t))) {
      rest += t.slice(last, mm.index); last = re.lastIndex;
      const x = MW.parseNum(mm[1]), y = MW.parseNum(mm[2]);
      if (x === null || y === null) return null;
      pts.push({ x, y });
    }
    rest += t.slice(last);
    if (!pts.length || rest.replace(/and|[\s,;]/g, '') !== '') return null;
    return { pts };
  }
  function gradeHard(v, m) {
    const val = k => String(v[k]).trim();
    for (const k of ['hv', 'ha', 'hi']) if (!val(k)) return { error: 'Fill in the vertex, the axis of symmetry and the y-intercept. Only the roots box may be left blank.' };
    const vp = parsePoint(val('hv')); if (!vp) return { error: 'Vertex: ' + POINT_MSG };
    const am = val('ha').replace(/[\u2212\u2013]/g, '-').replace(/\s+/g, '').toLowerCase().match(/^x=(.+)$/);
    const ax = am ? MW.parseNum(am[1]) : null;
    if (ax === null) return { error: 'Axis of symmetry: write it as an equation, like x = 2.' };
    const ip = parsePoint(val('hi')); if (!ip) return { error: 'y-intercept: ' + POINT_MSG };
    const rl = val('hr') === '' ? { none: true } : parseRootList(val('hr'));      // a blank roots box means "no roots"
    if (!rl) return { error: 'Roots: list each root as a point like (-1, 0), or leave the box blank if there are none.' };
    const marks = {
      vertex: near(vp.x, m.h) && near(vp.y, m.k),
      axis: near(ax, m.h),
      yint: near(ip.x, 0) && near(ip.y, m.c),
      roots: rl.none ? rootsMatch(m, true, null, []) : rootsMatch(m, false, rl.pts.map(p => p.y), rl.pts.map(p => p.x))
    };
    return {
      ok: marks.vertex && marks.axis && marks.yint && marks.roots, marks,
      typed: { vertex: vp, axis: ax, yint: ip, roots: rl.none ? [] : rl.pts }
    };
  }

  /* Plot format: the characteristics are given one at a time and the student marks each on an empty
     grid. Nothing is judged until every mark is down; then the parabola is drawn over the marks.
     A characteristic that lands on a point already marked (say, the vertex is also the y-intercept)
     is not asked again; the next step points it out instead. With a mouse, the mark follows the
     pointer until it is placed. Clicks snap to whole numbers. Arrow keys and Enter work too, for students not using a mouse. */
  function plotSteps(m) {
    const r = expectedRoots(m), steps = [
      { id: 'vertex', name: 'Vertex', ask: 'Mark the vertex at ' + pt(m.h, m.k) + '.', given: pt(m.h, m.k), need: 1, marks: [] }];
    const notes = [];                                                 // shared points, explained instead of asked
    if (r.length === 1) notes.push({ id: 'roots', name: 'x-intercept (root)', given: pt(r[0], 0), same: 'vertex' });
    if (r.length > 1) {
      const list = r.map(x => pt(x, 0)).join(' and ');
      steps.push({ id: 'roots', name: 'x-intercepts (roots)',
        ask: 'Mark the x-intercepts (roots) at ' + list + '.', given: list, need: r.length, marks: [] });
    }
    if (m.h === 0) notes.push({ id: 'yint', name: 'y-intercept', given: pt(0, m.c), same: 'vertex' });
    else if (r.indexOf(0) >= 0) notes.push({ id: 'yint', name: 'y-intercept', given: pt(0, m.c), same: r.length > 1 ? 'x-intercept' : 'vertex' });
    else steps.push({ id: 'yint', name: 'y-intercept', ask: 'Mark the y-intercept at ' + pt(0, m.c) + '.', given: pt(0, m.c), need: 1, marks: [] });
    steps.push({ id: 'axis', name: 'Axis of symmetry', ask: 'Now place the axis of symmetry.', given: '', need: 1, marks: [] });
    steps.notes = notes;
    return steps;
  }

  function plotQ(m) {
    const steps = plotSteps(m), noRoots = m.roots.length === 0;
    let hover = null, at = 0, done = false, cursor = null, root = null, nextBtn = null, backBtn = null;
    const w = view(m), clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const isAxis = () => steps[at].id === 'axis';

    function placed() {
      const out = [];
      steps.forEach((s, i) => s.marks.forEach(p => out.push({ type: s.id === 'axis' ? 'axis' : 'pt', x: p.x, y: p.y, now: i === at })));
      return out;
    }
    // The see-through mark under the mouse pointer, shown until everything in this step is placed.
    function ghost() {
      const svg = root.querySelector('#gwrap svg'), old = svg.querySelector('.ghost');
      if (old) old.remove();
      if (done || !hover || steps[at].marks.length >= steps[at].need) return;
      const line = isAxis(), el = document.createElementNS('http://www.w3.org/2000/svg', line ? 'line' : 'circle');
      const cx = ML + (hover.x + 8) * S, cy = MT + (w.yhi - hover.y) * S;
      const set = line ? { class: 'ghost axisline', x1: cx, x2: cx, y1: MT, y2: MT + 16 * S } : { class: 'ghost dot', cx, cy, r: 8 };
      Object.keys(set).forEach(k => el.setAttribute(k, set[k]));
      svg.appendChild(el);
    }
    function draw() {
      root.querySelector('#gwrap').innerHTML = graphSVG(m, { hideCurve: true, placed: placed() });
      ghost();
      nextBtn.disabled = steps[at].marks.length < steps[at].need;
    }
    // Said on the last step: what was not asked, and why.
    function facts() {
      const t = steps.notes.map(k => 'The ' + k.same + ' ' + k.given + ' is also the ' + k.name + ', so it is already marked.');
      if (noRoots) t.push('This parabola has no x-intercepts, so there are none to mark.');
      return t.length ? '<div class="small fact">' + t.map(esc).join(' ') + '</div>' : '';
    }
    function paint() {
      const s = steps[at], last = at === steps.length - 1;
      const how = s.id === 'axis' ? 'Click the graph where the line belongs. Click somewhere else to move it.'
        : s.need > 1 ? 'Click the graph to place both points. Click a point again to remove it.'
          : 'Click the graph to place the point. Click somewhere else to move it.';
      root.querySelector('#ptext').innerHTML = '<div class="small muted">Step ' + (at + 1) + ' of ' + steps.length + '</div>' +
        '<div class="ask">' + esc(s.ask) + '</div><div class="small muted">' + how +
        '</div>' + (last ? facts() : '');
      root.querySelector('#placed').innerHTML = steps.slice(0, at + 1).map((t, i) =>
        '<div class="qfield" data-field="' + t.id + '"><span class="fl">' + esc(t.name) + '</span><span>' +
        (i === at ? 'placing now' : esc(t.given || 'placed')) + '</span></div>').join('');
      nextBtn.textContent = last ? 'Check my graph' : 'Next';
      backBtn.hidden = at === 0;
      draw();
    }
    function clearError() { const fb = root.querySelector('#fb'); fb.className = 'feedback'; fb.textContent = ''; }
    function put(x, y) {
      const s = steps[at], ps = s.marks;
      clearError();
      if (isAxis()) { s.marks = [{ x, y: 0 }]; draw(); return; }
      const same = ps.findIndex(p => p.x === x && p.y === y);
      if (same >= 0) { if (s.need > 1) ps.splice(same, 1); }
      else if (ps.length < s.need) ps.push({ x, y });
      else {                                                          // all placed already: move the closest one
        let best = 0; const far = p => (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y);
        ps.forEach((p, i) => { if (far(p) < far(ps[best])) best = i; });
        ps[best] = { x, y };
      }
      draw();
    }
    function toGrid(e) {                                              // screen position -> nearest whole-number point
      const b = root.querySelector('#gwrap svg').getBoundingClientRect();
      const px = (e.clientX - b.left) / b.width * VW, py = (e.clientY - b.top) / b.height * VH;
      return { x: clamp(Math.round((px - ML) / S - 8), -8, 8) + 0, y: clamp(Math.round(w.yhi - (py - MT) / S), w.ylo, w.yhi) + 0 };
    }

    return {
      html: '<p class="qtext">Mark each characteristic of this parabola. At the end it will be drawn to check your work.</p>' + graphBlock(m, { hideCurve: true }),
      formHtml: '<div class="pstep"><div id="ptext" role="status" aria-live="polite"></div><div class="row" id="pnav"><button type="button" id="stepback" hidden>\u2190 Back</button></div></div><div class="placedlist" id="placed"></div>' +
        '<span class="sr" id="say" role="status" aria-live="polite"></span>',
      onRender(el) {
        root = el;
        root.querySelector('.qgraph').classList.add('placing');
        backBtn = root.querySelector('#stepback');
        nextBtn = root.querySelector('#f button[type="submit"]');
        root.querySelector('#pnav').appendChild(nextBtn);
        const wrap = root.querySelector('#gwrap');
        wrap.tabIndex = 0;
        wrap.setAttribute('role', 'application');
        wrap.setAttribute('aria-label', 'Coordinate grid. Use the arrow keys to move, Space to place a mark and Enter to go on.');
        wrap.addEventListener('click', e => { if (done) return; const p = toGrid(e); cursor = p; put(p.x, p.y); });
        wrap.addEventListener('pointermove', e => { if (done || e.pointerType === 'touch') return; hover = toGrid(e); ghost(); });
        wrap.addEventListener('pointerleave', () => { hover = null; if (!done) ghost(); });
        const DIR = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
        wrap.addEventListener('keydown', e => {
          if (done) return;
          if (e.key === 'Enter') { e.preventDefault(); root.querySelector('#f').requestSubmit(); return; }
          if (e.key === ' ') { e.preventDefault(); if (!cursor) cursor = { x: 0, y: 0 }; put(cursor.x, cursor.y); showCursor(); return; }
          const d = DIR[e.key]; if (!d) return;
          e.preventDefault();
          cursor = cursor ? { x: clamp(cursor.x + d[0], -8, 8), y: clamp(cursor.y + d[1], w.ylo, w.yhi) } : { x: 0, y: 0 };
          draw(); showCursor();
        });
        function showCursor() {                                       // a small ring, drawn only for keyboard use
          const svg = wrap.querySelector('svg'), c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
          c.setAttribute('class', 'cursor'); c.setAttribute('r', 12);
          c.setAttribute('cx', ML + (cursor.x + 8) * S); c.setAttribute('cy', MT + (w.yhi - cursor.y) * S);
          svg.appendChild(c);
          root.querySelector('#say').textContent = isAxis() ? 'x = ' + fm(cursor.x) : pt(cursor.x, cursor.y);
        }
        backBtn.addEventListener('click', () => { if (at > 0) { at -= 1; clearError(); paint(); } });
        paint();
        wrap.focus({ preventScroll: true });
      },
      grade() {
        const s = steps[at];
        if (s.marks.length < s.need) return { error: s.need > 1 ? 'Place both points on the graph first.' : s.id === 'axis' ? 'Place the line on the graph first.' : 'Place the point on the graph first.' };
        if (at < steps.length - 1) { at += 1; clearError(); paint(); return { pending: true }; }
        const by = {}; steps.forEach(t => { by[t.id] = t.marks; });
        const roots = by.roots || [], v = by.vertex[0], y = by.yint && by.yint[0], ax = by.axis[0].x;
        const marks = { vertex: v.x === m.h && v.y === m.k, axis: ax === m.h };
        if (y) marks.yint = y.x === 0 && y.y === m.c;
        if (by.roots) marks.roots = rootsMatch(m, false, roots.map(p => p.y), roots.map(p => p.x));
        done = true;
        return { ok: Object.keys(marks).every(k => marks[k]), marks, typed: { vertex: v, yint: y, axis: ax, roots } };
      },
      afterCheck(ok, res, el) {
        el.querySelector('.placing').classList.remove('placing');
        const wrap = el.querySelector('#gwrap');
        wrap.removeAttribute('tabindex'); wrap.removeAttribute('role'); wrap.removeAttribute('aria-label');
        el.querySelector('#pnav').remove();
        el.querySelector('#ptext').innerHTML = '<div class="ask">Here is the parabola those characteristics make.</div>' + facts();
        el.querySelectorAll('#placed .qfield').forEach(r => { if (r.dataset.field === 'axis') r.lastElementChild.textContent = 'x = ' + fm(m.h); });
        showAnswers(m, res, el);
        wireZoom(el, m);                                              // the finished graph can be zoomed
      },

      explain: ok => (ok ? 'Every mark is on the graph where it belongs. ' + insight(m) : misplaced(m, steps) + insight(m))
    };
  }
  // Names what went wrong in a plot question, spotting swapped coordinates.
  function misplaced(m, steps) {
    const E = { vertex: [[m.h, m.k]], roots: expectedRoots(m).map(x => [x, 0]), yint: [[0, m.c]] };
    const bad = [], swapped = [];
    steps.forEach(s => {
      if (s.id === 'axis') { if (s.marks[0].x !== m.h) bad.push('the axis of symmetry goes through the vertex, at ' + MW.tex('x = ' + m.h)); return; }
      const wrong = s.marks.filter(p => !E[s.id].some(e => e[0] === p.x && e[1] === p.y));
      if (!wrong.length) return;
      if (wrong.some(p => E[s.id].some(e => e[0] === p.y && e[1] === p.x))) swapped.push(s.name);
      bad.push('the ' + (s.id === 'vertex' ? 'vertex' : s.name) + ' should be at ' + esc(s.given));
    });
    const t = bad.join('; ');
    return t.charAt(0).toUpperCase() + t.slice(1) + '. ' +
      (swapped.length ? 'Remember that the first number tells you how far left or right to go, and the second how far up or down. ' : '');
  }

  // After a check, redraw the graph with the true characteristics in green and each wrong answer
  // in red. A red point or line that would fall outside the drawn window is listed instead.
  function showAnswers(m, res, root) {
    const t = res.typed || {}, w = view(m), wrong = [], off = [];
    const inView = (x, y) => x >= -8 && x <= 8 && y >= w.ylo && y <= w.yhi;
    const addPoint = (kind, label, p) => { if (inView(p.x, p.y)) wrong.push({ type: 'pt', kind, x: p.x, y: p.y }); else off.push(label + ' ' + pt(p.x, p.y)); };
    if (!res.marks.vertex && t.vertex) addPoint('vertex', 'vertex', t.vertex);
    if (!res.marks.yint && t.yint) addPoint('yint', 'y-intercept', t.yint);
    if (!res.marks.axis && t.axis != null) { if (t.axis >= -8 && t.axis <= 8) wrong.push({ type: 'axis', kind: 'axis', x: t.axis }); else off.push('axis x = ' + fm(t.axis)); }
    if (!res.marks.roots && t.roots) t.roots.filter(p => !m.roots.some(r => near(p.x, r) && near(p.y, 0))).forEach(p => addPoint('roots', 'root', p));
    const wrap = root.querySelector('#gwrap'); if (!wrap) return;
    wrap.innerHTML = graphSVG(m, { reveal: true, wrong });
    if (wrap.fresh) wrap.fresh();
    const legend = root.querySelector('#legend');
    if (legend) {                                                     // only worth showing when a red mark needs explaining
      legend.innerHTML = '<span class="sw good"></span> correct answer <span class="sw bad"></span> your answer';
      legend.hidden = !(wrong.length || off.length);
    }
    const note = root.querySelector('#offnote');
    if (note) note.textContent = off.length ? 'Your ' + off.join(' and ') + (off.length > 1 ? ' are' : ' is') + ' off the graph, so it is not drawn.' : '';
  }

  function insight(m) {
    let insight;
    if (m.roots.length === 2) insight = 'The graph crosses the x-axis twice, and the axis of symmetry is exactly halfway between the two roots.';
    else if (m.roots.length === 1) insight = 'The vertex sits right on the x-axis, so the graph only touches it once and the vertex is also the only root.';
    else insight = 'The parabola opens ' + (m.a > 0 ? 'up' : 'down') + ' and its vertex is ' + (m.a > 0 ? 'above' : 'below') + ' the x-axis, so it never reaches the x-axis and there are no roots.';
    if (m.h === 0) insight += ' Here the vertex is on the y-axis, so it is also the y-intercept.';
    return insight;
  }
  function explain(ok, m) {
    if (ok) return 'All four match. ' + insight(m);
    const rootsTex = m.roots.length === 2 ? ptTex(m.roots[0], 0) + '\\text{ and }' + ptTex(m.roots[1], 0)
      : m.roots.length === 1 ? ptTex(m.roots[0], 0) : '\\text{none}';
    return 'Vertex ' + MW.tex(ptTex(m.h, m.k)) + ', axis of symmetry ' + MW.tex('x = ' + m.h) + ', y-intercept ' + MW.tex(ptTex(0, m.c)) +
      ', roots ' + MW.tex(rootsTex) + '. ' + insight(m);
  }

  // format: 'plot' | 'easy' | 'hard'; if omitted it is chosen from the student's current skill rating.
  const pickFormat = easyKind => (Math.random() < pHard() ? 'hard' : easyKind);
  function makeQ(spec, format) {
    const m = pickModel(spec);
    const fmt = format || pickFormat(Math.random() < 0.5 ? 'plot' : 'easy');
    if (fmt === 'plot') return Object.assign({ key: SKILL, d: D_EASY, label: 'Characteristics of quadratics', kind: 'form', split: true, _m: m, _format: fmt }, plotQ(m));
    return {
      key: SKILL, d: fmt === 'hard' ? D_HARD : D_EASY, label: 'Characteristics of quadratics', kind: 'form', split: true,
      html: '<p class="qtext">Find the characteristics of this parabola.' + (fmt === 'hard' ? ' Type each answer in full.' : '') + '</p>' + graphBlock(m, {}),
      formHtml: formHTML(fmt === 'hard'),
      grade: v => (fmt === 'hard' ? gradeHard(v, m) : gradeEasy(v, m)),
      explain: ok => explain(ok, m),
      onRender: root => { wireZoom(root, m); if (fmt === 'easy') wireRootsMenu(root); },
      afterCheck: (ok, res, root) => showAnswers(m, res, root),
      _m: m, _format: fmt
    };
  }

  // One of each format, plus extras chosen by skill rating. While a student is still at the easy
  // level, the round builds up: marking first, the type-it-all question last. After that, any order.
  function roundFormats(n) {
    const f = ['plot', 'easy', 'hard'];
    let easyKind = Math.random() < 0.5 ? 'plot' : 'easy';
    while (f.length < n) {
      const k = pickFormat(easyKind);
      if (k !== 'hard') easyKind = easyKind === 'plot' ? 'easy' : 'plot';
      f.push(k);
    }
    if (pHard() > 0) return MW.shuffle(f);
    return ['plot'].concat(MW.shuffle(f.slice(1).filter(k => k !== 'hard')), f.filter(k => k === 'hard'));
  }

  function practice(root, onExit) {
    const specs = roundSpecs(), formats = roundFormats(specs.length);
    MW.ui.session(root, {
      title: 'Quadratic characteristics', count: specs.length,
      next: i => makeQ(specs[i], formats[i]),
      onFinish(results) {
        const right = results.filter(r => r.ok).length, hard = formats.filter(f => f === 'hard').length;
        root.innerHTML = '<div class="card"><h2>Practice complete</h2><p><strong>' + right + ' of ' + results.length + '</strong> graphs fully correct.</p>' +
          '<p class="muted">' + hard + ' of ' + results.length + (hard === 1 ? ' questions was a' : ' questions were') + ' "type it all in" question' + (hard === 1 ? '' : 's') + '. You will see more of these as you improve.' + '</p>' +
          MW.ui.breakdown(results) +
          '<div class="row"><button type="button" class="primary" id="again">Practice again</button>' +
          '<button type="button" id="replay">Replay the hot spot hunt</button><button type="button" id="home">Home</button></div></div>';
        root.querySelector('#again').addEventListener('click', () => practice(root, onExit));
        root.querySelector('#replay').addEventListener('click', () => hunt(root, onExit));
        root.querySelector('#home').addEventListener('click', onExit);
        root.querySelector('#again').focus();
      },
      onExit: () => start(root, onExit)
    });
  }

  function start(root, onExit) {
    const found = MW.store.flag(FLAG);
    root.innerHTML =
      '<div class="card"><div class="row"><h2 style="margin:0">' + esc(TITLE) + '</h2><span style="flex:1"></span><button type="button" id="back">\u2190 Home</button></div>' +
      '<p class="muted">Quadratic Functions</p>' + MW.concepts.objectiveHTML(ID) +
      (found
        ? '<p>You have found all five features of a parabola. Now practice marking them on a grid and reading them from new graphs. As you improve, more questions will ask you to type everything yourself.</p>' +
          '<div class="row"><button type="button" class="primary" id="prac">Start practice</button>' +
          '<button type="button" id="replay">Replay the hot spot hunt</button></div></div>'
        : '<ol class="steps"><li><strong>Hot spot hunt:</strong> click the five important features of a parabola to learn their names.</li>' +
          '<li><strong>Practice:</strong> mark the features on a grid and read them from new graphs.</li></ol>' +
          '<div class="row"><button type="button" class="primary" id="replay">Start the lesson</button></div></div>');
    root.querySelector('#back').addEventListener('click', onExit);
    if (found) root.querySelector('#prac').addEventListener('click', () => practice(root, onExit));
    root.querySelector('#replay').addEventListener('click', () => hunt(root, onExit));
  }

  MW.quad = { roundFormats, wireZoom, view, model, POOL, pickModel, roundSpecs, reviewSpec, pHard, makeQ, graphSVG, huntSpots, stdTex, gradeEasy, gradeHard, showAnswers, SKILL };
  MW.concepts.register(ID, { start, makeQuestion: () => makeQ(reviewSpec()) });
})();
