// Estimation skill app: the same question types as Arithmetic, but the student picks
// the closest estimate from four "nice" numbers.
//
// "One clear answer" is guaranteed, not hoped for. After computing the exact value T:
//  1. the correct choice C is a multiple of a nice step g (like 100 or 50), chosen so
//     |T - C| <= 0.22 g, and g is at least 15% of C so the choices are never bunched up;
//  2. every wrong choice is at least g away from C, so the correct choice is at least
//     3.5x closer to T than any other;
//  3. where the problem has an obvious "round the numbers first" estimate, that
//     estimate must also land closest to C, so both strategies agree.
// Wrong choices include neighbours (C +/- g, C +/- 2g) and power-of-ten slips.
(function () {
  'use strict';
  const MW = window.MW, R = MW.rand;
  const X = ' \\times ', D = ' \\div ';
  const nT = x => String(Number(MW.clean(x).toFixed(2)));
  const par = x => (x < 0 ? '(' + nT(x) + ')' : nT(x));

  // Nudge a "nice" number by up to pct percent so the problem looks real.
  function fz(n, pct) {
    let v, tries = 0;
    do {
      v = n * (1 + (Math.random() * 2 - 1) * pct / 100);
      v = Math.abs(n) >= 10 ? Math.round(v) : Math.round(v * 10) / 10;
      tries++;
    } while (v === n && tries < 25);
    return v;
  }

  const MIN_GAP = 0.15;   // neighbouring choices differ by at least 15% of the correct answer

  // Number of significant digits in a value (4000 -> 1, 180 -> 2, 4.9 -> 2, 52.37 -> 4).
  function sigDigits(x) {
    if (x === 0) return 0;
    const s = Math.abs(MW.clean(x)).toPrecision(12);
    const digits = s.indexOf('.') > -1 ? s.replace(/0+$/, '').replace('.', '') : s;
    return digits.replace(/^0+/, '').replace(/0+$/, '').length;
  }

  // Questions where the exact answer can be worked out too easily, so there is nothing
  // to estimate. We reject three situations:
  //  - a round exact answer (at least 100 with at most 2 significant digits), such as
  //    3811 + 189 = 4000 or (59 + 41) x 5 = 500;
  //  - a root that comes out exact, such as the square root of 16 or the cube root of 216;
  //  - the answer is simply one of the numbers in the problem (e.g. 19 x 51 / 51).
  // Ordinary small answers such as 52 or 4.9 are fine and are not rejected.
  function tooEasy(g, subId) {
    const T = MW.clean(g.T);
    if (Math.abs(T) >= 100 && sigDigits(T) <= 2) return true;
    if (subId === 'rad' && sigDigits(T) <= 2) return true;
    if (g.operands && g.operands.some(v => Math.abs(v - T) < 1e-9)) return true;
    return false;
  }

  function niceChoices(T, approx, wantMag) {
    const aT = Math.abs(T);
    if (aT < 0.01) return null;
    const u = Math.pow(10, Math.floor(Math.log10(aT)));
    const s = Math.sign(T);
    for (const g of [u, u / 2]) {
      const Cc = MW.clean(Math.round(T / g) * g);
      if (Cc === 0 || Math.sign(Cc) !== s) continue;
      if (Math.abs(T - Cc) > 0.22 * g) continue;
      if (g / Math.abs(Cc) < MIN_GAP) continue;      // choices must not be bunched together
      const near = [], far = [], mags = [];
      [-1, 1].forEach(k => { const v = MW.clean(Cc + k * g); if (Math.sign(v) === s) near.push(v); });
      [-2, 2].forEach(k => { const v = MW.clean(Cc + k * g); if (Math.sign(v) === s) far.push(v); });
      mags.push(MW.clean(Cc * 10), MW.clean(Cc / 10));
      if (!near.length) continue;
      const picks = [MW.choice(near)];
      const rest = near.concat(far).filter(v => picks.indexOf(v) < 0);
      picks.push(MW.choice(rest));
      const rest2 = near.concat(far, wantMag ? mags : []).filter(v => picks.indexOf(v) < 0);
      if (!rest2.length) continue;
      picks.push(wantMag && Math.random() < 0.6 ? MW.choice(mags) : MW.choice(rest2));
      const all = Array.from(new Set(picks.concat([Cc])));
      if (all.length !== 4) continue;
      all.sort((a, b) => a - b);
      if (approx != null) {                       // the round-the-numbers estimate must agree
        const byDist = all.slice().sort((a, b) => Math.abs(a - approx) - Math.abs(b - approx));
        if (byDist[0] !== Cc || Math.abs(byDist[1] - approx) < 1.5 * Math.abs(byDist[0] - approx)) continue;
      }
      return { values: all, index: all.indexOf(Cc), correct: Cc, g };
    }
    return null;
  }

  const SUBS = {
    add: { label: 'Addition', blurb: 'Estimate sums of 2- to 4-digit numbers, decimals and negatives.', mag: false, levels: [
      { d: 750, gen: () => { const a0 = R(2, 9) * 10, b0 = R(2, 9) * 10, a = fz(a0, 10), b = fz(b0, 10); return { tex: a + ' + ' + b, T: a + b, approx: a0 + b0 }; } },
      { d: 850, gen: () => { const a0 = R(2, 9) * 100, b0 = R(2, 9) * 100, a = fz(a0, 8), b = fz(b0, 8); return { tex: a + ' + ' + b, T: a + b, approx: a0 + b0 }; } },
      { d: 950, gen: () => { const a0 = R(2, 9) * 1000, b0 = R(2, 9) * 100, a = fz(a0, 6), b = fz(b0, 8); return { tex: a + ' + ' + b, T: a + b, approx: a0 + b0 }; } },
      { d: 1050, gen: () => { const a0 = R(2, 9) * 10, b0 = R(2, 9) * 10, a = fz(a0, 8) + R(1, 9) / 10, b = fz(b0, 8) + R(1, 9) / 10; return { tex: nT(a) + ' + ' + nT(b), T: a + b, approx: a0 + b0 }; } },
      { d: 1150, gen: () => { const a0 = R(2, 9) * 100, b0 = R(2, 9) * 100, a = -fz(a0, 8), b = fz(b0, 8); return { tex: a + ' + ' + par(b), T: a + b, approx: -a0 + b0 }; } }
    ] },
    sub: { label: 'Subtraction', blurb: 'Estimate differences, including ones that go negative.', mag: false, levels: [
      { d: 750, gen: () => { const a0 = R(5, 9) * 10, b0 = R(2, 4) * 10, a = fz(a0, 8), b = fz(b0, 10); return { tex: a + ' - ' + b, T: a - b, approx: a0 - b0 }; } },
      { d: 850, gen: () => { const a0 = R(5, 9) * 100, b0 = R(2, 4) * 100, a = fz(a0, 8), b = fz(b0, 8); return { tex: a + ' - ' + b, T: a - b, approx: a0 - b0 }; } },
      { d: 950, gen: () => { const a0 = R(5, 9) * 1000, b0 = R(2, 4) * 100, a = fz(a0, 6), b = fz(b0, 8); return { tex: a + ' - ' + b, T: a - b, approx: a0 - b0 }; } },
      { d: 1050, gen: () => { const a0 = R(5, 9) * 10, b0 = R(2, 4) * 10, a = fz(a0, 8) + R(1, 9) / 10, b = fz(b0, 8) + R(1, 9) / 10; return { tex: nT(a) + ' - ' + nT(b), T: a - b, approx: a0 - b0 }; } },
      { d: 1150, gen: () => { const a0 = R(2, 4) * 100, b0 = R(6, 9) * 100, a = fz(a0, 8), b = fz(b0, 8); return { tex: a + ' - ' + b, T: a - b, approx: a0 - b0 }; } }
    ] },
    mul: { label: 'Multiplication', blurb: 'Estimate products by rounding to friendly numbers.', mag: true, levels: [
      { d: 750, gen: () => { const a0 = R(2, 9) * 10, b = R(2, 9), a = fz(a0, 8); return { tex: a + X + b, T: a * b, approx: a0 * b }; } },
      { d: 850, gen: () => { const a0 = R(2, 9) * 10, b0 = R(2, 9) * 10, a = fz(a0, 6), b = fz(b0, 6); return { tex: a + X + b, T: a * b, approx: a0 * b0 }; } },
      { d: 950, gen: () => { const a0 = R(2, 9) * 100, b0 = R(2, 9) * 10, a = fz(a0, 5), b = fz(b0, 6); return { tex: a + X + b, T: a * b, approx: a0 * b0 }; } },
      { d: 1050, gen: () => { const a0 = R(2, 9) * 10, b0 = R(2, 9) * 10, a = fz(a0, 6) / 10, b = fz(b0, 6); return { tex: nT(a) + X + b, T: a * b, approx: a0 / 10 * b0 }; } },
      { d: 1150, gen: () => { const a0 = R(2, 9) * 100, b0 = R(2, 9) * 100, a = fz(a0, 4), b = fz(b0, 4); return { tex: a + X + b, T: a * b, approx: a0 * b0 }; } }
    ] },
    div: { label: 'Division', blurb: 'Estimate quotients using compatible numbers.', mag: true, levels: [
      { d: 750, gen: () => { const a = fz(R(2, 9) * 100, 5), b = R(3, 9); return { tex: a + D + b, T: a / b, approx: null }; } },
      { d: 850, gen: () => { const a = fz(R(2, 9) * 1000, 5), b = fz(R(2, 9) * 10, 8); return { tex: a + D + b, T: a / b, approx: null }; } },
      { d: 950, gen: () => { const a = fz(R(2, 9) * 100, 5) / 10, b = R(2, 9); return { tex: nT(a) + D + b, T: a / b, approx: null }; } },
      { d: 1050, gen: () => { const a = fz(R(2, 9) * 100000, 3), b = fz(R(2, 9) * 100, 5); return { tex: a + D + b, T: a / b, approx: null }; } }
    ] },
    exp: { label: 'Exponents', blurb: 'Estimate squares and powers of messy numbers.', mag: true, levels: [
      { d: 750, gen: () => { const b = R(12, 98), b0 = Math.round(b / 10) * 10; return { tex: b + '^{2}', T: b * b, approx: b0 * b0 }; } },
      { d: 850, gen: () => { const p = MW.choice([[R(3, 19), 3], [R(3, 9), 4], [R(2, 5), 5], [2, R(9, 11)]]); return { tex: p[0] + '^{' + p[1] + '}', T: Math.pow(p[0], p[1]), approx: null }; } },
      { d: 950, gen: () => { const b0 = R(2, 9), b = fz(b0, 8), e = R(2, 3); return { tex: nT(b) + '^{' + e + '}', T: Math.pow(b, e), approx: Math.pow(b0, e) }; } },
      { d: 1050, gen: () => { const p = MW.choice([[2, R(8, 12)], [3, R(5, 8)], [4, R(4, 6)], [5, R(4, 6)], [6, R(3, 5)], [7, R(3, 5)]]); return { tex: p[0] + '^{' + p[1] + '}', T: Math.pow(p[0], p[1]), approx: null }; } },
      { d: 1150, gen: () => { const b0 = R(2, 9), b = fz(b0, 8); return { tex: '(-' + nT(b) + ')^{3}', T: -Math.pow(b, 3), approx: -Math.pow(b0, 3) }; } }
    ] },
    rad: { label: 'Roots & radicals', blurb: 'Estimate square and cube roots that are not perfect.', mag: false, levels: [
      { d: 750, gen: () => { const k = R(3, 15), n = k * k + R(-4, 4); return { tex: '\\sqrt{' + n + '}', T: Math.sqrt(n), approx: k }; } },
      { d: 850, gen: () => { const k = R(2, 8), n = k * k * k + R(-5, 5); return { tex: '\\sqrt[3]{' + n + '}', T: Math.cbrt(n), approx: k }; } },
      { d: 950, gen: () => { const n = R(10, 200); return { tex: '\\sqrt{' + n + '}', T: Math.sqrt(n), approx: null }; } },
      { d: 1050, gen: () => { const n = R(2, 200) / 100; return { tex: '\\sqrt{' + nT(n) + '}', T: Math.sqrt(n), approx: null }; } },
      { d: 1150, gen: () => { const k1 = R(3, 9), k2 = R(3, 9), a = k1 * k1 + R(-2, 2), b = k2 * k2 + R(-2, 2); return { tex: '\\sqrt{' + a + '} + \\sqrt{' + b + '}', T: Math.sqrt(a) + Math.sqrt(b), approx: k1 + k2 }; } }
    ] },
    ops: { label: 'Order of operations', blurb: 'Estimate multi-step expressions.', mag: true, levels: [
      { d: 750, gen: () => { const a0 = R(2, 9) * 10, b0 = R(2, 9) * 10, c = R(2, 9), a = fz(a0, 8), b = fz(b0, 8); return { tex: a + ' + ' + b + X + c, T: a + b * c, approx: a0 + b0 * c }; } },
      { d: 850, gen: () => { const a0 = R(2, 9) * 10, b0 = R(2, 9) * 10, c = R(2, 9), a = fz(a0, 8), b = fz(b0, 8); return { tex: '(' + a + ' + ' + b + ')' + X + c, T: (a + b) * c, approx: (a0 + b0) * c }; } },
      { d: 950, gen: () => { const a0 = R(2, 9) * 10, b0 = R(2, 9) * 10, c0 = R(2, 9) * 100, a = fz(a0, 6), b = fz(b0, 6), c = fz(c0, 6); return { tex: a + X + b + ' - ' + c, T: a * b - c, approx: a0 * b0 - c0 }; } },
      { d: 1050, gen: () => { const a0 = R(3, 9) * 10, b0 = R(2, 9) * 10, c = R(2, 9), a = fz(a0, 5), b = fz(b0, 6); return { tex: a + '^{2} - ' + b + X + c, T: a * a - b * c, approx: a0 * a0 - b0 * c }; } },
      { d: 1150, gen: () => { const a0 = R(2, 9) * 10, b0 = R(2, 9) * 10, c0 = R(2, 9) * 10, a = fz(a0, 5), b = fz(b0, 5), c = fz(c0, 5); return { tex: '\\frac{' + a + X + b + '}{' + c + '}', T: a * b / c, approx: a0 * b0 / c0, operands: [a, b, c] }; } }
    ] }
  };

  function make(id, forceIdx) {
    const sub = SUBS[id], key = 'est:' + id;
    const lv = forceIdx != null ? sub.levels[forceIdx] : MW.pickLevel(sub.levels, key);
    let g = null, ch = null;
    for (let i = 0; i < 600 && !ch; i++) { g = lv.gen(); if (!tooEasy(g, id)) ch = niceChoices(g.T, g.approx, sub.mag); }
    for (let i = 0; i < 600 && !ch; i++) { g = lv.gen(); if (!tooEasy(g, id)) ch = niceChoices(g.T, null, sub.mag); }
    // Last resort (never expected): accept a question even if it is on the easy side.
    for (let i = 0; i < 600 && !ch; i++) { g = lv.gen(); ch = niceChoices(g.T, null, sub.mag); MW._estRelaxed = (MW._estRelaxed || 0) + (ch ? 1 : 0); }
    if (!ch) throw new Error('estimation: could not build choices for ' + key);
    const exact = MW.fmtNum(Number(g.T.toPrecision(3)));
    return {
      key, d: lv.d, label: sub.label, kind: 'choice',
      html: '<p class="qtext">Which is the best estimate?</p><div class="math">' + MW.tex(g.tex + ' \\approx\\,?', true) + '</div>',
      choices: ch.values.map(v => '≈ ' + MW.fmtNum(v)),
      answerIndex: ch.index,
      explain: () => 'The exact value is about ' + exact + ', so ' + MW.fmtNum(ch.correct) + ' is closest. Tip: round each number to an easy one first, then work with those.',
      _g: g, _ch: ch
    };
  }

  // The four basic operations are open from the start. The others unlock once every type listed
  // here reaches the Solid level, or when the student passes the short test (see ui.js).
  const NEEDS = { exp: ['mul'], rad: ['exp'], ops: ['add', 'sub', 'mul', 'div'] };
  const subs = Object.keys(SUBS).map(id => ({
    key: 'est:' + id, label: SUBS[id].label, blurb: SUBS[id].blurb, needs: (NEEDS[id] || []).map(n => 'est:' + n)
  }));
  subs.forEach(s => MW.registry.add({ key: s.key, label: s.label, group: 'Estimation', make: () => make(s.key.slice(4)) }));
  MW.apps.estimation = {
    id: 'estimation', title: 'Estimation',
    blurb: 'Pick the closest estimate from nice numbers. Builds number sense and a check on your own answers.',
    intro: 'Choose the best estimate. There is always one clearly closest choice, so round the numbers first and move quickly.',
    subs, make: key => make(key.slice(4)),
    makeTest: (key, level) => make(key.slice(4), level),
    _make: make, _levels: id => SUBS[id].levels.length
  };
})();
