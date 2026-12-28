// Arithmetic skill app: typed answers across seven question types. Every type has a
// ladder of levels (easy -> hard). The learner's per-type Elo rating decides which
// level comes next, so it starts easy and climbs as answers are correct.
(function () {
  'use strict';
  const MW = window.MW, R = MW.rand, C = MW.clean;
  const X = ' \\times ', D = ' \\div ';
  const par = n => (n < 0 ? '(' + n + ')' : String(n));
  const dec = (x, p) => x.toFixed(p);

  function fracOp(op) {
    let d1 = MW.choice([2, 3, 4, 5, 6, 8]), d2 = MW.choice([2, 3, 4, 5, 6, 8]);
    if ((op === '+' || op === '-') && d1 === d2) d2 = d1 === 2 ? 3 : 2;
    const n1 = R(1, d1 - 1), n2 = R(1, d2 - 1);
    const sym = { '+': ' + ', '-': ' - ', '*': X, '/': D }[op];
    let f;
    if (op === '+') f = MW.frac(n1 * d2 + n2 * d1, d1 * d2);
    else if (op === '-') f = MW.frac(n1 * d2 - n2 * d1, d1 * d2);
    else if (op === '*') f = MW.frac(n1 * n2, d1 * d2);
    else f = MW.frac(n1 * d2, d1 * n2);
    return {
      tex: '\\frac{' + n1 + '}{' + d1 + '}' + sym + '\\frac{' + n2 + '}{' + d2 + '}',
      ans: f.n / f.d, ansTex: MW.fracTex(f), lead: 'Compute (fractions are fine, like 3/4):',
      tip: 'Reduce your answer if you can.'
    };
  }

  // Expression builder for order-of-operations: tries until the value is a tidy integer.
  function exprFrom(forms) {
    for (let i = 0; i < 200; i++) {
      const e = MW.choice(forms)();
      let v;
      try { v = new Function('return (' + e.code + ')')(); } catch (err) { continue; }
      if (Number.isInteger(v) && Math.abs(v) <= 2000) return { tex: e.tex, ans: v, tip: OPS_TIP };
    }
    return { tex: '2 + 3 \\times 4', ans: 14, tip: OPS_TIP };
  }
  const OPS_TIP = 'Order of operations: parentheses and roots first, then exponents, then multiply and divide left to right, then add and subtract left to right.';

  function simplestRadical(k, m) { return k === 1 ? '\\sqrt{' + m + '}' : k + '\\sqrt{' + m + '}'; }
  function radicalCheck(k, m) {
    return s => { const r = MW.parseRadical(s); if (!r) return null; return r.k === k && r.m === m; };
  }

  const SUBS = {
    add: { label: 'Addition', blurb: 'Whole numbers, decimals, negatives and fractions.', levels: [
      { d: 700, gen: () => { const a = R(2, 9), b = R(2, 9); return { tex: a + ' + ' + b, ans: a + b }; } },
      { d: 780, gen: () => { const a = R(11, 99), b = R(2, 9); return { tex: a + ' + ' + b, ans: a + b }; } },
      { d: 860, gen: () => { const a = R(11, 99), b = R(11, 99); return { tex: a + ' + ' + b, ans: a + b }; } },
      { d: 960, gen: () => { const a = R(101, 999), b = R(101, 999); return { tex: a + ' + ' + b, ans: a + b }; } },
      { d: 1060, gen: () => { const a = R(11, 99) / 10, b = R(11, 99) / 10; return { tex: dec(a, 1) + ' + ' + dec(b, 1), ans: C(a + b) }; } },
      { d: 1160, gen: () => { let a = -R(5, 60), b = R(5, 60); if (Math.random() < 0.5) { const t = a; a = b; b = t; } return { tex: a + ' + ' + par(b), ans: a + b }; } },
      { d: 1260, gen: () => fracOp('+') },
      { d: 1360, gen: () => { const a = -R(101, 999) / 100, b = R(11, 99) / 10; return { tex: dec(a, 2) + ' + ' + dec(b, 1), ans: C(a + b) }; } }
    ] },
    sub: { label: 'Subtraction', blurb: 'Borrowing, decimals, negative results, subtracting negatives, fractions.', levels: [
      { d: 700, gen: () => { const a = R(5, 18), b = R(2, a - 1); return { tex: a + ' - ' + b, ans: a - b }; } },
      { d: 780, gen: () => { const a = R(21, 99), b = R(2, 9); return { tex: a + ' - ' + b, ans: a - b }; } },
      { d: 860, gen: () => { const a = R(31, 99), b = R(11, a - 1); return { tex: a + ' - ' + b, ans: a - b }; } },
      { d: 960, gen: () => { const a = R(301, 999), b = R(101, a - 1); return { tex: a + ' - ' + b, ans: a - b }; } },
      { d: 1060, gen: () => { const A = R(31, 99), B = R(11, A - 1); return { tex: dec(A / 10, 1) + ' - ' + dec(B / 10, 1), ans: C((A - B) / 10) }; } },
      { d: 1160, gen: () => { const a = R(2, 40), b = R(a + 1, 60); return { tex: a + ' - ' + b, ans: a - b }; } },
      { d: 1260, gen: () => {
        const a = R(2, 30), b = R(2, 30), f = R(0, 2);
        if (f === 0) return { tex: a + ' - (-' + b + ')', ans: a + b };
        if (f === 1) return { tex: '-' + a + ' - ' + b, ans: -a - b };
        return { tex: '-' + a + ' - (-' + b + ')', ans: -a + b };
      } },
      { d: 1360, gen: () => fracOp('-') }
    ] },
    mul: { label: 'Multiplication', blurb: 'Facts, multi-digit, decimals, negatives and fractions.', levels: [
      { d: 700, gen: () => { const a = R(2, 5), b = R(2, 5); return { tex: a + X + b, ans: a * b }; } },
      { d: 780, gen: () => { const a = R(2, 9), b = R(2, 9); return { tex: a + X + b, ans: a * b }; } },
      { d: 860, gen: () => { const a = R(11, 99), b = R(2, 9); return { tex: a + X + b, ans: a * b }; } },
      { d: 960, gen: () => { const a = R(11, 35), b = R(11, 35); return { tex: a + X + b, ans: a * b }; } },
      { d: 1060, gen: () => {
        if (Math.random() < 0.5) { const a = R(12, 99) / 10, b = R(2, 9); return { tex: dec(a, 1) + X + b, ans: C(a * b) }; }
        const a = R(2, 9) / 10, b = R(2, 9) / 10; return { tex: dec(a, 1) + X + dec(b, 1), ans: C(a * b) };
      } },
      { d: 1160, gen: () => {
        const a = R(2, 12), b = R(2, 12), f = R(0, 2);
        if (f === 0) return { tex: '-' + a + X + b, ans: -a * b };
        if (f === 1) return { tex: '-' + a + X + '(-' + b + ')', ans: a * b };
        return { tex: a + X + '(-' + b + ')', ans: -a * b };
      } },
      { d: 1260, gen: () => fracOp('*') },
      { d: 1360, gen: () => { const a = R(101, 999), b = R(11, 60); return { tex: a + X + b, ans: a * b }; } }
    ] },
    div: { label: 'Division', blurb: 'Facts, long division, negatives, decimal answers and fractions.', levels: [
      { d: 700, gen: () => { const b = R(2, 5), q = R(2, 5); return { tex: b * q + D + b, ans: q }; } },
      { d: 780, gen: () => { const b = R(2, 9), q = R(2, 9); return { tex: b * q + D + b, ans: q }; } },
      { d: 860, gen: () => { const b = R(2, 9), q = R(11, 30); return { tex: b * q + D + b, ans: q }; } },
      { d: 960, gen: () => { const b = R(2, 9), q = R(101, 300); return { tex: b * q + D + b, ans: q }; } },
      { d: 1060, gen: () => { const b = R(11, 25), q = R(5, 30); return { tex: b * q + D + b, ans: q }; } },
      { d: 1160, gen: () => {
        const b = R(2, 12), q = R(2, 12), f = R(0, 2);
        if (f === 0) return { tex: '-' + b * q + D + b, ans: -q };
        if (f === 1) return { tex: b * q + D + '(-' + b + ')', ans: -q };
        return { tex: '-' + b * q + D + '(-' + b + ')', ans: q };
      } },
      { d: 1260, gen: () => {
        const b = MW.choice([2, 4, 5, 8]); let a = R(1, 39); while (a % b === 0) a = R(1, 39);
        return { tex: a + D + b, ans: a / b, ansTex: MW.numTex(a / b), lead: 'Compute (a decimal or a fraction is fine):' };
      } },
      { d: 1360, gen: () => fracOp('/') }
    ] },
    exp: { label: 'Exponents', blurb: 'Squares, powers, negative bases, negative and fractional exponents.', levels: [
      { d: 750, gen: () => { const b = R(2, 10); return { tex: b + '^{2}', ans: b * b }; } },
      { d: 850, gen: () => { const p = MW.choice([[2, R(3, 6)], [3, 3], [3, 4], [4, 3], [5, 3], [10, R(2, 4)]]); return { tex: p[0] + '^{' + p[1] + '}', ans: Math.pow(p[0], p[1]) }; } },
      { d: 950, gen: () => {
        const b = R(2, 9);
        if (Math.random() < 0.4) { const e = R(0, 1); return { tex: b + '^{' + e + '}', ans: e === 0 ? 1 : b }; }
        const c = R(11, 15); return { tex: c + '^{2}', ans: c * c };
      } },
      { d: 1050, gen: () => {
        const b = R(2, 5), e = R(2, 4), f = R(0, 1);
        if (f === 0) return { tex: '(-' + b + ')^{' + e + '}', ans: Math.pow(-b, e), tip: 'The parentheses include the negative sign, so it is part of the base.' };
        return { tex: '-' + b + '^{' + e + '}', ans: -Math.pow(b, e), tip: 'With no parentheses, the exponent applies only to ' + b + ', so the answer is the opposite of ' + b + '^' + e + '.' };
      } },
      { d: 1150, gen: () => {
        const b = MW.choice([2, 3, 4, 5, 10]), e = R(1, 3), f = MW.frac(1, Math.pow(b, e));
        return { tex: b + '^{-' + e + '}', ans: f.n / f.d, ansTex: MW.fracTex(f), lead: 'Compute (a fraction is fine):', tip: 'A negative exponent means take the reciprocal: ' + b + '^-' + e + ' = 1/' + b + '^' + e + '.' };
      } },
      { d: 1250, gen: () => {
        const q = MW.choice([2, 3, 4, 5]); let p = R(1, q - 1); while (MW.gcd(p, q) !== 1) p = R(1, q - 1);
        const e = R(2, 3), f = MW.frac(Math.pow(p, e), Math.pow(q, e));
        return { tex: '\\left(\\frac{' + p + '}{' + q + '}\\right)^{' + e + '}', ans: f.n / f.d, ansTex: MW.fracTex(f), lead: 'Compute (a fraction is fine):' };
      } },
      { d: 1350, gen: () => {
        const T = MW.choice([[4, 1, 2, 2], [8, 1, 3, 2], [27, 1, 3, 3], [8, 2, 3, 4], [16, 3, 4, 8], [9, 3, 2, 27], [16, 1, 4, 2], [27, 2, 3, 9], [32, 3, 5, 8], [81, 3, 4, 27], [125, 2, 3, 25], [100, 3, 2, 1000], [25, -1, 2, 0.2], [4, -3, 2, 0.125], [9, -1, 2, 1 / 3]]);
        const sign = T[1] < 0 ? '-' : '';
        const f = MW.toFrac(T[3]);
        return { tex: T[0] + '^{' + sign + '\\frac{' + Math.abs(T[1]) + '}{' + T[2] + '}}', ans: T[3], ansTex: MW.fracTex(f), lead: 'Compute (a fraction is fine):', tip: 'The denominator of the exponent is the root; the numerator is the power.' };
      } },
      { d: 1450, gen: () => {
        for (let i = 0; i < 100; i++) {
          const b = MW.choice([2, 3, 5]), p = R(2, 5), q = R(2, 5), r = R(1, p + q - 1), e = p + q - r;
          if (Math.pow(b, e) > 2000) continue;
          const tex = Math.random() < 0.5
            ? '\\frac{' + b + '^{' + p + '}\\cdot ' + b + '^{' + q + '}}{' + b + '^{' + r + '}}'
            : '\\frac{(' + b + '^{' + p + '})^{' + q + '}}{' + b + '^{' + (r * 1) + '}}';
          const isFirst = tex.indexOf('cdot') > -1;
          const ee = isFirst ? e : p * q - r;
          if (ee < 0 || Math.pow(b, ee) > 2000) continue;
          return { tex, ans: Math.pow(b, ee), tip: 'Add exponents when multiplying powers, multiply them for a power of a power, subtract when dividing.' };
        }
        return { tex: '2^{3}', ans: 8 };
      } }
    ] },
    rad: { label: 'Roots & radicals', blurb: 'Square and cube roots, other roots, and simplifying radicals.', levels: [
      { d: 750, gen: () => { const k = R(2, 10); return { tex: '\\sqrt{' + k * k + '}', ans: k }; } },
      { d: 850, gen: () => { const k = R(11, 15); return { tex: '\\sqrt{' + k * k + '}', ans: k }; } },
      { d: 950, gen: () => { const k = R(2, 6), neg = Math.random() < 0.3; return { tex: '\\sqrt[3]{' + (neg ? '-' : '') + k * k * k + '}', ans: neg ? -k : k }; } },
      { d: 1050, gen: () => {
        if (Math.random() < 0.5) { const p = R(1, 7), q = R(p + 1, 9); if (MW.gcd(p, q) === 1) { const f = MW.frac(p, q); return { tex: '\\sqrt{\\frac{' + p * p + '}{' + q * q + '}}', ans: f.n / f.d, ansTex: MW.fracTex(f), lead: 'Compute (a fraction or decimal is fine):' }; } }
        const k = R(2, 19) / 10; return { tex: '\\sqrt{' + dec(k * k, 2) + '}', ans: C(k) };
      } },
      { d: 1150, gen: () => {
        const P = MW.choice([[2, 8, 4], [3, 12, 6], [2, 18, 6], [5, 20, 10], [8, 18, 12], [12, 27, 18], [2, 32, 8], [3, 27, 9]]);
        if (Math.random() < 0.5) return { tex: '\\sqrt{' + P[0] + '}\\cdot\\sqrt{' + P[1] + '}', ans: P[2], tip: 'Multiply under one root: √(' + P[0] + '·' + P[1] + ') = √' + P[0] * P[1] + '.' };
        const k = R(2, 6), m = MW.choice([2, 3, 5]); return { tex: '\\frac{\\sqrt{' + k * k * m + '}}{\\sqrt{' + m + '}}', ans: k, tip: 'Divide under one root: √(' + k * k * m + '/' + m + ') = √' + k * k + '.' };
      } },
      { d: 1250, gen: () => {
        const T = MW.choice([['\\sqrt[4]{81}', 3], ['\\sqrt[4]{16}', 2], ['\\sqrt[5]{32}', 2], ['\\sqrt[4]{625}', 5], ['\\sqrt[3]{0.008}', 0.2], ['\\sqrt[5]{-1}', -1], ['\\sqrt[3]{\\frac{8}{27}}', 2 / 3], ['\\sqrt[3]{0.125}', 0.5]]);
        const f = MW.toFrac(T[1]);
        return { tex: T[0], ans: T[1], ansTex: MW.numTex(T[1]), lead: 'Compute (a fraction or decimal is fine):' };
      } },
      { d: 1350, gen: () => {
        const k = R(2, 6), m = MW.choice([2, 3, 5, 6, 7]);
        return { tex: '\\sqrt{' + k * k * m + '}', ans: k * Math.sqrt(m), ansTex: simplestRadical(k, m), check: radicalCheck(k, m),
          lead: 'Simplify. Type it like 3sqrt(2):', placeholder: 'e.g. 3sqrt(2)', symbols: ['√'], badInput: 'Type it like 3sqrt(2) or 3√2.',
          tip: 'Pull out the largest perfect-square factor.' };
      } },
      { d: 1450, gen: () => {
        const m = MW.choice([2, 3, 5]);
        if (Math.random() < 0.6) {
          const k1 = R(2, 5), k2 = R(1, k1 - 1), plus = Math.random() < 0.5, k = plus ? k1 + k2 : k1 - k2;
          return { tex: '\\sqrt{' + k1 * k1 * m + '}' + (plus ? ' + ' : ' - ') + '\\sqrt{' + k2 * k2 * m + '}', ans: k * Math.sqrt(m), ansTex: simplestRadical(k, m), check: radicalCheck(k, m),
            lead: 'Simplify. Type it like 3sqrt(2):', placeholder: 'e.g. 3sqrt(2)', symbols: ['√'], badInput: 'Type it like 3sqrt(2) or 3√2.', tip: 'Simplify each radical first, then combine like radicals.' };
        }
        const a = R(2, 4), b = R(2, 4), n = R(2, 5);
        return { tex: a + '\\sqrt{' + n + '}\\cdot ' + b + '\\sqrt{' + n + '}', ans: a * b * n, tip: '√' + n + ' · √' + n + ' = ' + n + '.' };
      } }
    ] },
    ops: { label: 'Order of operations', blurb: 'Parentheses, exponents, negatives, fraction bars, absolute value and roots.', levels: [
      { d: 750, gen: () => exprFrom([
        () => { const a = R(2, 9), b = R(2, 9), c = R(2, 9); return { tex: a + ' + ' + b + X + c, code: a + '+' + b + '*' + c }; },
        () => { const a = R(2, 9), b = R(2, 9), c = R(2, 9); return { tex: a + X + b + ' + ' + c, code: a + '*' + b + '+' + c }; }]) },
      { d: 850, gen: () => exprFrom([
        () => { const c = R(2, 6), q = R(2, 6), a = R(10, 30); return { tex: a + ' - ' + c * q + D + c, code: a + '-' + c * q + '/' + c }; },
        () => { const c = R(2, 6), q = R(2, 6), d = R(2, 6); return { tex: c * q + D + c + X + d, code: c * q + '/' + c + '*' + d }; },
        () => { const a = R(2, 9), b = R(2, 9), c = R(2, 9), d = R(2, 9); return { tex: a + X + b + ' - ' + c + X + d, code: a + '*' + b + '-' + c + '*' + d }; }]) },
      { d: 950, gen: () => exprFrom([
        () => { const a = R(2, 9), b = R(2, 9), c = R(2, 9); return { tex: '(' + a + ' + ' + b + ')' + X + c, code: '(' + a + '+' + b + ')*' + c }; },
        () => { const b = R(2, 9), c = R(1, b - 1), a = R(2, 9); return { tex: a + X + '(' + b + ' - ' + c + ')', code: a + '*(' + b + '-' + c + ')' }; },
        () => { const c = R(2, 6), s = c * R(2, 6), a = R(1, s - 1); return { tex: '(' + a + ' + ' + (s - a) + ')' + D + c, code: '(' + a + '+' + (s - a) + ')/' + c }; }]) },
      { d: 1050, gen: () => exprFrom([
        () => { const a = R(2, 9), b = R(2, 6), c = R(2, 5); return { tex: a + ' + ' + b + '^{2}' + X + c, code: a + '+' + b + '**2*' + c }; },
        () => { const a = R(4, 9), b = R(2, 9), c = R(2, 5); return { tex: a + '^{2} - ' + b + X + c, code: a + '**2-' + b + '*' + c }; },
        () => { const a = R(2, 9), b = R(2, 5), c = R(2, 9); return { tex: a + X + b + '^{2} - ' + c, code: a + '*' + b + '**2-' + c }; }]) },
      { d: 1150, gen: () => exprFrom([
        () => { const a = R(1, 6), b = R(1, 6), c = R(2, 9), d = R(2, 9); return { tex: '(' + a + ' + ' + b + ')^{2} - ' + c + X + d, code: '(' + a + '+' + b + ')**2-' + c + '*' + d }; },
        () => { const a = R(2, 9), b = R(2, 9), c = R(2, 5); return { tex: a + X + '(' + b + ' + ' + c + '^{2})', code: a + '*(' + b + '+' + c + '**2)' }; },
        () => { const a = R(6, 15), b = R(1, 5), c = R(2, 20); return { tex: '(' + a + ' - ' + b + ')^{2} + ' + c, code: '(' + a + '-' + b + ')**2+' + c }; }]) },
      { d: 1250, gen: () => exprFrom([
        () => { const a = R(2, 20), b = R(1, 9), c = R(b + 1, 15); return { tex: a + ' - 2(' + b + ' - ' + c + ')', code: a + '-2*(' + b + '-' + c + ')' }; },
        () => { const a = R(2, 9), b = R(2, 9), c = R(2, 9); return { tex: '-' + a + '^{2} + ' + b + X + c, code: '-(' + a + '**2)+' + b + '*' + c }; },
        () => { const a = R(2, 5), b = R(2, 9), c = R(2, 9); return { tex: '(-' + a + ')^{2} - ' + b + X + c, code: '(-' + a + ')**2-' + b + '*' + c }; },
        () => { const a = R(5, 30), b = R(2, 9), c = R(2, 9); return { tex: a + ' + ' + b + X + '(-' + c + ')', code: a + '+' + b + '*(-' + c + ')' }; }]) },
      { d: 1350, gen: () => exprFrom([
        () => { const d1 = R(1, 4), d2 = R(1, 4), den = d1 + d2, num = den * R(2, 6), n2 = R(1, 9), n1 = num + n2, e = R(2, 6), f = R(2, 6);
          return { tex: '\\frac{' + n1 + ' - ' + n2 + '}{' + d1 + ' + ' + d2 + '} + ' + e + X + f, code: '(' + n1 + '-' + n2 + ')/(' + d1 + '+' + d2 + ')+' + e + '*' + f }; },
        () => { const c = R(2, 6), s = c * R(2, 6), a = R(1, s - 1), d = R(2, 9); return { tex: '\\frac{' + a + ' + ' + (s - a) + '}{' + c + '}' + X + d, code: '(' + a + '+' + (s - a) + ')/' + c + '*' + d }; }]) },
      { d: 1450, gen: () => exprFrom([
        () => { const k = R(2, 9), a = R(2, 9), b = R(2, 5), c = R(5, 20), d = R(1, 25); return { tex: a + ' + \\sqrt{' + k * k + '}' + X + b + ' - |' + c + ' - ' + d + '|', code: a + '+Math.sqrt(' + k * k + ')*' + b + '-Math.abs(' + c + '-' + d + ')' }; },
        () => { const t = MW.choice([[3, 4], [5, 12], [6, 8], [8, 15]]), r = R(2, 5), s = R(1, 20); return { tex: '\\sqrt{' + t[0] + '^{2} + ' + t[1] + '^{2}}' + X + r + ' - ' + s, code: 'Math.sqrt(' + t[0] + '**2+' + t[1] + '**2)*' + r + '-' + s }; }]) }
    ] }
  };

  function make(id, forceIdx) {
    const sub = SUBS[id], key = 'arith:' + id;
    const lv = forceIdx != null ? sub.levels[forceIdx] : MW.pickLevel(sub.levels, key);
    const g = lv.gen();
    const check = g.check || (s => {
      const u = MW.parseNum(s);
      if (u === null) return null;
      return Math.abs(u - g.ans) <= 1e-9 * Math.max(1, Math.abs(g.ans));
    });
    return {
      key, d: lv.d, label: sub.label, kind: 'input',
      html: '<p class="qtext">' + (g.lead || 'Compute:') + '</p><div class="math">' + MW.tex(g.tex + ' = \\,?', true) + '</div>',
      placeholder: g.placeholder, symbols: g.symbols, badInput: g.badInput,
      check,
      explain: ok => (ok ? '' : 'The answer is ') + (ok ? '' : MW.tex(g.ansTex != null ? g.ansTex : MW.numTex(g.ans)) + '. ') + (g.tip ? esc(g.tip) : ''),
      _g: g
    };
  }
  const esc = MW.esc;

  // The four basic operations are open from the start. The others unlock once every type listed
  // here reaches the Solid level, or when the student passes the short test (see ui.js).
  const NEEDS = { exp: ['mul'], rad: ['exp'], ops: ['add', 'sub', 'mul', 'div'] };
  const subs = Object.keys(SUBS).map(id => ({
    key: 'arith:' + id, label: SUBS[id].label, blurb: SUBS[id].blurb, needs: (NEEDS[id] || []).map(n => 'arith:' + n)
  }));
  subs.forEach(s => MW.registry.add({ key: s.key, label: s.label, group: 'Arithmetic', make: () => make(s.key.slice(6)) }));
  MW.apps.arithmetic = {
    id: 'arithmetic', title: 'Arithmetic',
    blurb: 'Type exact answers. Starts easy and adapts to you across seven question types.',
    intro: 'Type your answer for each question. Each question type has its own level, so you can be strong in one area and still building in another.',
    subs, make: key => make(key.slice(6)),
    makeTest: (key, level) => make(key.slice(6), level),
    _make: make, _levels: id => SUBS[id].levels.length
  };
})();
