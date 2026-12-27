// Daily review: a mixed set drawn from every skill type and concept tier the student
// has practiced. Items that are overdue (spaced repetition) or recently shaky come up
// more often. Completing a full set marks today as done.
(function () {
  'use strict';
  const MW = window.MW;
  const COUNT = 12;

  const practicedKeys = () => MW.registry.keys().filter(k => MW.store.has(k));

  function chooseKeys(n) {
    const keys = practicedKeys();
    if (!keys.length) return [];
    const now = Date.now();
    const weights = keys.map(k => {
      const it = MW.store.get(k);
      const overdue = (now - (it.due || now)) / 86400000;         // days past due (negative = not yet)
      const recent = it.history.slice(-8);
      const acc = recent.length ? recent.reduce((s, h) => s + h.s, 0) / recent.length : 0.5;
      return { k, w: Math.max(0.2, 1 + overdue * 1.5 + (1 - acc) * 2) };
    });
    const cap = Math.ceil(n / Math.min(keys.length, n)) + 1;
    const used = {}, out = [];
    while (out.length < n) {
      const pool = weights.filter(x => (used[x.k] || 0) < cap);
      if (!pool.length) break;
      let t = Math.random() * pool.reduce((s, x) => s + x.w, 0), pick = pool[pool.length - 1];
      for (const x of pool) { t -= x.w; if (t <= 0) { pick = x; break; } }
      used[pick.k] = (used[pick.k] || 0) + 1;
      out.push(pick.k);
    }
    // Spread repeats of the same item apart.
    const mixed = MW.shuffle(out);
    for (let i = 1; i < mixed.length; i++) {
      if (mixed[i] === mixed[i - 1]) {
        const j = mixed.findIndex((k, idx) => idx > i && k !== mixed[i] && k !== mixed[i - 1]);
        if (j > -1) { const t = mixed[i]; mixed[i] = mixed[j]; mixed[j] = t; }
      }
    }
    return mixed;
  }

  MW.review = {
    COUNT,
    status() {
      const rv = MW.store.review(), keys = practicedKeys();
      return {
        last: rv.last, doneToday: rv.last === MW.today(),
        daysAgo: rv.last ? MW.daysSince(rv.last) : null,
        available: keys.length > 0, count: keys.length
      };
    },
    start(root, onExit) {
      const keys = chooseKeys(COUNT);
      if (!keys.length) {
        root.innerHTML = '<div class="card"><h2>Daily review</h2><p>Practice a skill first. Your review is built from what you have already practiced.</p>' +
          '<button type="button" class="primary" id="home">Back to home</button></div>';
        root.querySelector('#home').addEventListener('click', onExit);
        return;
      }
      MW.ui.session(root, {
        title: 'Daily review', count: keys.length,
        next(i) {
          const meta = MW.registry.get(keys[i]);
          const q = meta.make();
          q.label = meta.group + ' · ' + meta.label;
          return q;
        },
        onFinish(results) {
          MW.store.completeReview();
          const right = results.filter(r => r.ok).length;
          root.innerHTML = '<div class="card"><h2>Review complete ✓</h2><p><strong>' + right + ' of ' + results.length + '</strong> correct. Nice work — today’s review is done.</p>' +
            MW.ui.breakdown(results) +
            '<div class="row"><button type="button" class="primary" id="home">Back to home</button></div></div>';
          root.querySelector('#home').addEventListener('click', onExit);
          root.querySelector('#home').focus();
        },
        onExit
      });
    }
  };
})();
