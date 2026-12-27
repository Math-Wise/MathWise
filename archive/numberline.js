// Number-line estimation. A number appears; the student places it on an unmarked line.
// Score is based on percent absolute error (|guess - truth| / line length), which is
// the standard measure in number-line research. Item difficulty feeds an Elo rating.
(function () {
  const MW = window.MW;
  const ID = 'numberline';
  const ROUND = 10;

  function gcd(a, b) { return b ? gcd(b, a % b) : a; }

  const ITEMS = [
    { id: 'int10',   d: 800,  lo: 0,   hi: 10,    ticks: [0, 10],
      gen: () => { const v = MW.rand(1, 9); return { v, label: String(v) }; } },
    { id: 'int20',   d: 900,  lo: 0,   hi: 20,    ticks: [0, 20],
      gen: () => { const v = MW.rand(1, 19); return { v, label: String(v) }; } },
    { id: 'int100',  d: 1000, lo: 0,   hi: 100,   ticks: [0, 100],
      gen: () => { const v = MW.rand(3, 97); return { v, label: String(v) }; } },
    { id: 'neg10',   d: 1050, lo: -10, hi: 10,    ticks: [-10, 0, 10],
      gen: () => { let v = 0; while (v === 0) v = MW.rand(-9, 9); return { v, label: String(v) }; } },
    { id: 'int1000', d: 1100, lo: 0,   hi: 1000,  ticks: [0, 1000],
      gen: () => { const v = MW.rand(11, 989); return { v, label: String(v) }; } },
    { id: 'frac01',  d: 1150, lo: 0,   hi: 1,     ticks: [0, 1],
      gen: () => {
        const den = [2, 3, 4, 5, 6, 8, 10, 12][MW.rand(0, 7)];
        let num = MW.rand(1, den - 1);
        while (gcd(num, den) !== 1) { num = MW.rand(1, den - 1); }
        return { v: num / den, label: num + '/' + den };
      } },
    { id: 'dec01',   d: 1250, lo: 0,   hi: 1,     ticks: [0, 1],
      gen: () => { const n = MW.rand(3, 97); return { v: n / 100, label: (n / 100).toFixed(2) }; } },
    { id: 'frac05',  d: 1300, lo: 0,   hi: 5,     ticks: [0, 5],
      gen: () => {
        const den = [2, 3, 4, 5, 8][MW.rand(0, 4)];
        let num = MW.rand(den + 1, 5 * den - 1);
        while (gcd(num, den) !== 1) { num = MW.rand(den + 1, 5 * den - 1); }
        return { v: num / den, label: num + '/' + den };
      } },
    { id: 'int10000', d: 1350, lo: 0,  hi: 10000, ticks: [0, 10000],
      gen: () => { const v = MW.rand(101, 9899); return { v, label: String(v) }; } }
  ];

  function scoreFromError(pae) {          // pae: 0..1 fraction of the line
    return Math.max(0, Math.min(1, 1 - (pae - 0.02) / 0.18));
  }

  function start(root, onExit) {
    const sk = MW.store.skill(ID);
    const state = { n: 0, startRating: sk.rating, rating: sk.rating, total: 0, item: null, q: null, guess: null, done: false };

    const W = 700, H = 150, PAD = 40, Y = 80;
    const xOf = (v, it) => PAD + ((v - it.lo) / (it.hi - it.lo)) * (W - 2 * PAD);
    const vOf = (x, it) => it.lo + ((x - PAD) / (W - 2 * PAD)) * (it.hi - it.lo);

    function next() {
      state.item = MW.pick(ITEMS, state.rating);
      state.q = state.item.gen();
      state.guess = null;
      state.done = false;
      render();
    }

    function render() {
      const it = state.item;
      root.innerHTML =
        '<div class="card">' +
        '<div class="row"><strong>Number line</strong><span class="muted">Question ' + (state.n + 1) + ' of ' + ROUND + '</span>' +
        '<span style="flex:1"></span><button type="button" id="quit">Quit</button></div>' +
        '<div class="progress"><span style="width:' + (state.n / ROUND * 100) + '%"></span></div>' +
        '<p class="prompt">Where does <strong>' + state.q.label + '</strong> go?</p>' +
        '<p class="muted small">Click or tap the line. Keyboard: focus the line, use ← → to move, Enter to check.</p>' +
        '<svg class="nl" id="nl" viewBox="0 0 ' + W + ' ' + H + '" tabindex="0" role="application" ' +
        'aria-label="Number line from ' + it.lo + ' to ' + it.hi + '"></svg>' +
        '<div class="row"><button type="button" class="primary" id="check" disabled>Check</button>' +
        '<button type="button" id="nextq" hidden>Next</button></div>' +
        '<p class="feedback" id="fb"></p></div>';
      drawLine();
      const svg = root.querySelector('#nl');
      svg.addEventListener('pointerdown', onPointer);
      svg.addEventListener('keydown', onKey);
      root.querySelector('#check').addEventListener('click', check);
      root.querySelector('#nextq').addEventListener('click', advance);
      root.querySelector('#quit').addEventListener('click', onExit);
      svg.focus({ preventScroll: true });
    }

    function drawLine() {
      const it = state.item, svg = root.querySelector('#nl');
      let s = '<line class="axis" x1="' + PAD + '" y1="' + Y + '" x2="' + (W - PAD) + '" y2="' + Y + '"/>';
      for (const t of it.ticks) {
        const x = xOf(t, it);
        s += '<line class="tick" x1="' + x + '" y1="' + (Y - 14) + '" x2="' + x + '" y2="' + (Y + 14) + '"/>' +
             '<text x="' + x + '" y="' + (Y + 38) + '" text-anchor="middle">' + t + '</text>';
      }
      if (state.guess !== null) {
        const gx = xOf(state.guess, it);
        s += '<circle class="guess" cx="' + gx + '" cy="' + Y + '" r="9"/>';
      }
      if (state.done) {
        const tx = xOf(state.q.v, it);
        s += '<line class="tick" style="stroke:var(--good)" x1="' + tx + '" y1="' + (Y - 28) + '" x2="' + tx + '" y2="' + (Y + 28) + '"/>' +
             '<circle class="truth" cx="' + tx + '" cy="' + Y + '" r="6"/>' +
             '<text x="' + tx + '" y="' + (Y - 36) + '" text-anchor="middle">' + state.q.label + '</text>';
      }
      svg.innerHTML = s;
    }

    function setGuess(v) {
      const it = state.item;
      state.guess = Math.max(it.lo, Math.min(it.hi, v));
      root.querySelector('#check').disabled = false;
      drawLine();
    }
    function onPointer(e) {
      if (state.done) return;
      const svg = root.querySelector('#nl'), r = svg.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width * W;
      setGuess(vOf(x, state.item));
    }
    function onKey(e) {
      if (state.done) { if (e.key === 'Enter') advance(); return; }
      const it = state.item, step = (it.hi - it.lo) / 100;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        const base = state.guess === null ? (it.lo + it.hi) / 2 : state.guess;
        setGuess(base + (e.key === 'ArrowRight' ? step : -step));
      } else if (e.key === 'Enter' && state.guess !== null) { check(); }
    }

    function check() {
      if (state.guess === null || state.done) return;
      const it = state.item;
      const pae = Math.abs(state.guess - state.q.v) / (it.hi - it.lo);
      const score = scoreFromError(pae);
      state.rating = MW.elo.update(state.rating, it.d, score);
      MW.store.record(ID, state.rating, score);
      state.total += score;
      state.done = true;
      drawLine();
      const pct = Math.round(pae * 100);
      const fb = root.querySelector('#fb');
      if (pae <= 0.03) { fb.className = 'feedback good'; fb.textContent = 'Spot on! You were within ' + Math.max(pct, 1) + '% of the line.'; }
      else if (pae <= 0.10) { fb.className = 'feedback good'; fb.textContent = 'Close — off by about ' + pct + '% of the line. The green mark is the exact spot.'; }
      else { fb.className = 'feedback bad'; fb.textContent = 'Off by about ' + pct + '% of the line. The green mark is the exact spot. Try anchoring to the ends and the middle.'; }
      root.querySelector('#check').hidden = true;
      const nb = root.querySelector('#nextq'); nb.hidden = false; nb.classList.add('primary'); nb.focus();
    }

    function advance() {
      state.n += 1;
      if (state.n >= ROUND) {
        MW.ui.summary(root, {
          title: 'Number line — round complete',
          line: 'Average accuracy: ' + Math.round(state.total / ROUND * 100) + '%',
          start: state.startRating, end: state.rating,
          again: () => start(root, onExit), exit: onExit
        });
      } else { next(); }
    }

    next();
  }

  MW.numberline = { id: ID, title: 'Number line estimation', blurb: 'Place numbers on an unmarked line. Builds number sense and magnitude estimation.', start };
})();
