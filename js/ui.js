// Shared UI: the question runner used by every app, and the skill-app shell
// (start screen with per-type levels, practice session, round summary).
(function () {
  'use strict';
  const MW = window.MW;
  const esc = MW.esc;
  MW.ui = MW.ui || {};

  MW.ui.levelName = r => (r < 850 ? 'Starting out' : r < 1000 ? 'Building' : r < 1150 ? 'Solid' : r < 1300 ? 'Strong' : 'Advanced');
  MW.ui.levelPct = r => Math.max(4, Math.min(100, Math.round((r - 700) / 800 * 100)));
  MW.ui.meter = item => {
    if (!item || !item.attempts) return '<span class="meter empty" aria-hidden="true"></span>';
    return '<span class="meter" role="img" aria-label="' + MW.ui.levelName(item.rating) + '"><span style="width:' + MW.ui.levelPct(item.rating) + '%"></span></span>';
  };

  /* Runs a fixed number of questions. A question looks like:
     { key, d, label, kind:'input'|'choice'|'form', html, choices?, answerIndex?, check?(str)->bool|null,
       explain(ok, picked)->html, placeholder?, symbols?, badInput? }
     A 'form' question supplies formHtml (inputs marked data-f="name", groups marked
     data-field="name") and grade(values) -> {error} | {pending} | {ok, marks:{name:bool}}. It may also
     supply onRender(root) (called once the form is on screen) and afterCheck(ok, result, root)
     (called after each check). showsWork: true means a miss shows a long worked solution. split: true puts the graph and the answers side by side. A sound plays on every check: soft chime if right, soft tone if not. */
  // cfg.weights (optional): how many questions each one counts as, such as [1, 1, 3]. The count, the
  // progress bar and the results all use it. A form question that counts as more than one can give part
  // of the credit by returning `missed` (how many parts were wrong) from grade: each one costs 1.
  MW.ui.session = function (root, cfg) {
    const results = [];
    const weight = i => (cfg.weights ? cfg.weights[i] : 1);
    const before = i => { let t = 0; for (let k = 0; k < i; k++) t += weight(k); return t; };
    const total = before(cfg.count);
    let misses = 0;            // wrong answers in a row, for lessons that offer a review (cfg.onReview)
    let n = 0, q = null, answered = false, timer = null;
    const AUTO_MS = 1200;      // pause before moving on after a correct typed answer

    function next() { q = cfg.next(n); answered = false; render(); }
    function advance() {
      clearTimeout(timer); timer = null;
      if (n === cfg.count - 1) cfg.onFinish(results); else { n += 1; next(); }
    }

    function render() {
      const lastQ = n === cfg.count - 1;
      let ans;
      if (q.kind === 'choice') {
        ans = '<div class="choices">' + q.choices.map((c, i) =>
          '<button type="button" class="choice ' + ((q.choiceClasses && q.choiceClasses[i]) || '') + '" data-i="' + i + '">' + c + '</button>').join('') + '</div>';
      } else if (q.kind === 'form') {
        ans = '<form id="f" class="qform" autocomplete="off">' + q.formHtml +
          '<div class="row"><button type="submit" class="primary">Check</button></div></form>';
      } else {
        const sym = (q.symbols || []).map(s => '<button type="button" class="sym" data-sym="' + s + '" aria-label="Insert ' + s + '">' + s + '</button>').join('');
        ans = '<form id="f" class="answer-form" autocomplete="off"><label class="sr" for="ans">Your answer</label>' +
          '<input id="ans" type="text" inputmode="text" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="' + esc(q.placeholder || 'Type your answer') + '">' +
          sym + '<button type="submit" class="primary">Check</button></form>';
      }
      root.innerHTML =
        '<div class="card">' +
        '<div class="row"><strong>' + esc(cfg.title) + '</strong><span class="muted">' + (weight(n) > 1 ? 'Questions ' + (before(n) + 1) + '\u2013' + before(n + 1) : 'Question ' + (before(n) + 1)) + ' of ' + total + '</span>' +
        '<span style="flex:1"></span><button type="button" id="quit">Quit</button></div>' +
        '<div class="progress"><span style="width:' + (before(n) / total * 100) + '%"></span></div>' +
        '<div class="qlabel muted small">' + esc(q.label) + '</div>' +
        '<div class="qbody' + (q.split ? ' split' : '') + '"><div class="qprompt">' + q.html + '</div><div class="qside">' + ans +
        '<div class="feedback" id="fb" role="status" aria-live="polite"></div>' +
        '<div class="row"><button type="button" class="primary" id="nextq" hidden>' + (lastQ ? 'See results' : 'Next') + '</button></div></div></div></div>';

      root.querySelector('#quit').addEventListener('click', () => { clearTimeout(timer); timer = null; cfg.onExit(); });
      root.querySelector('#nextq').addEventListener('click', advance);
      if (q.kind === 'choice') {
        root.querySelectorAll('.choice').forEach(b => b.addEventListener('click', () => {
          const i = +b.dataset.i;
          finish(i === q.answerIndex, i);
        }));
      } else if (q.kind === 'form') {
        const form = root.querySelector('#f');
        form.addEventListener('submit', e => {
          e.preventDefault();
          if (answered) return;
          const vals = {};
          form.querySelectorAll('[data-f]').forEach(el => { vals[el.dataset.f] = el.type === 'checkbox' ? el.checked : el.value; });
          const res = q.grade(vals);
          if (res && res.pending) return;                         // a step inside the question, not the final check
          if (res && res.error) { const fb = root.querySelector('#fb'); fb.className = 'feedback bad'; fb.textContent = res.error; return; }
          finish(res.ok, res);
        });
        const first = form.querySelector('[data-f]');
        if (first) first.focus({ preventScroll: true });
        if (q.onRender) q.onRender(root);                       // lets a question wire up its own controls
        // On a phone, start with the graph at the top so the answers fit under it.
        if (q.split && window.innerWidth < 720) root.querySelector('.qbody').scrollIntoView({ block: 'start' });
      } else {
        const input = root.querySelector('#ans');
        root.querySelectorAll('.sym').forEach(b => b.addEventListener('click', () => {
          input.value += b.dataset.sym; input.focus();
        }));
        root.querySelector('#f').addEventListener('submit', e => {
          e.preventDefault();
          if (answered) return;
          const res = q.check(input.value);
          const fb = root.querySelector('#fb');
          if (res === null) { fb.className = 'feedback bad'; fb.textContent = q.badInput || 'Please enter a number, like 12, -3.5, or 3/4.'; return; }
          finish(res, input.value);
        });
        input.focus({ preventScroll: true });
      }
    }

    function finish(ok, picked) {
      if (answered) return;
      answered = true;
      if (cfg.record !== false) MW.store.record(q.key, q.d, ok ? 1 : 0);   // a test-in saves its own results
      const w = weight(n), earned = ok ? w : w > 1 && picked && picked.missed ? Math.max(0, w - picked.missed) : 0;
      results.push({ key: q.key, d: q.d, ok, points: w, earned });
      if (MW.sound) MW.sound.play(ok);                          // quiet chime or soft low tone
      const fb = root.querySelector('#fb');
      fb.className = 'feedback ' + (ok ? 'good' : 'bad') + (q.fullFeedback ? ' full' : '');
      fb.innerHTML = '<strong>' + (ok ? 'Correct!' : 'Not quite.') + '</strong> ' + q.explain(ok, picked) +
        (w > 1 ? '<div class="counts small">This counts as ' + w + ' questions. You got <strong>' + earned + ' of ' + w + '</strong>.</div>' : '');
      if (q.kind === 'choice') {
        root.querySelectorAll('.choice').forEach(b => {
          b.disabled = true;
          const i = +b.dataset.i;
          if (q.choiceClasses) {
            // Buttons keep their own colors; show what was picked and what was right.
            if (i === picked) b.classList.add('picked');
            if (i === q.answerIndex) { b.classList.add('is-answer'); b.insertAdjacentHTML('afterbegin', '✓ '); }
            else b.classList.add('dim');
          } else if (i === q.answerIndex) b.classList.add('correct');
          else if (i === picked) b.classList.add('wrong');
        });
      } else if (q.kind === 'form') {
        // Mark each box group right or wrong (picked is the grade result {ok, marks}).
        root.querySelectorAll('#f input, #f select, #f button').forEach(b => { b.disabled = true; if (b.type === 'submit') b.classList.add('answered'); });
        Object.keys(picked.marks || {}).forEach(name => {
          const el = root.querySelector('[data-field="' + name + '"]');
          if (el) el.classList.add(picked.marks[name] ? 'ok' : 'bad');
        });
      } else {
        root.querySelector('#ans').disabled = true;
        root.querySelectorAll('#f button').forEach(b => { b.disabled = true; });
      }
      if (q.afterCheck) q.afterCheck(ok, picked, root);         // e.g. redraw the graph with the answers marked
      const nb = root.querySelector('#nextq'); nb.hidden = false;
      // A long worked solution: keep the student at the top of it instead of jumping down to the button.
      const stay = !ok && !!q.showsWork;
      if (stay && window.innerWidth < 720) fb.scrollIntoView({ block: 'start' });
      misses = ok ? 0 : misses + 1;
      if (cfg.onReview && misses >= 2) {
        misses = 0;
        nb.parentNode.insertAdjacentHTML('beforebegin', '<div class="confirm" id="offer"><p><strong>That is two in a row.</strong> Would you like to review the lesson? The answers you have given so far are already counted.</p>' +
          '<div class="row"><button type="button" class="primary" id="rv-yes">Review the lesson</button><button type="button" id="rv-no">Keep practicing</button></div></div>');
        nb.hidden = true;                                       // choose first; "Keep practicing" moves on
        root.querySelector('#rv-yes').addEventListener('click', cfg.onReview);
        root.querySelector('#rv-no').addEventListener('click', advance);
        root.querySelector('#rv-no').focus({ preventScroll: stay });
        return;
      }
      nb.focus({ preventScroll: stay });
      // Typed answers that are right move on by themselves; wrong ones wait so the
      // student can read the explanation. If the screen changed meanwhile, do nothing.
      if (ok && q.kind === 'input') {
        timer = setTimeout(() => { timer = null; if (nb.isConnected) advance(); }, AUTO_MS);
      }
    }

    next();
  };

  // Per-type breakdown of one round.
  MW.ui.breakdown = results => {
    const by = {};
    results.forEach(r => { (by[r.key] = by[r.key] || { n: 0, ok: 0 }); by[r.key].n += r.points || 1; by[r.key].ok += r.earned == null ? (r.ok ? 1 : 0) : r.earned; });
    let h = '<table class="table"><thead><tr><th scope="col">Type</th><th scope="col">This round</th><th scope="col">Level</th></tr></thead><tbody>';
    Object.keys(by).forEach(k => {
      const meta = MW.registry.get(k), it = MW.store.get(k);
      h += '<tr><td>' + esc(meta ? meta.label : k) + '</td><td>' + by[k].ok + ' of ' + by[k].n + '</td><td>' +
        MW.ui.meter(it) + ' <span class="small">' + (it ? MW.ui.levelName(it.rating) : '') + '</span></td></tr>';
    });
    return h + '</tbody></table>';
  };

  /* ---------------- unlocking ---------------- */
  // A question type with `needs` starts out faded. It unlocks for good when every type it needs
  // reaches Solid, or when the student passes a short test. Anything already practiced is open.
  const SOLID = 1000, TEST_LEVELS = [0, 0, 1, 1, 2], TEST_PASS = 4;
  const isSolid = key => { const it = MW.store.get(key); return !!it && it.rating >= SOLID; };
  const isOpen = s => !s.needs || !s.needs.length || MW.store.has(s.key) || MW.store.flag('unlock:' + s.key);
  // Unlocks whatever has been earned and returns the types that just opened.
  MW.ui.checkUnlocks = app => {
    const opened = app.subs.filter(s => !isOpen(s) && s.needs.every(isSolid));
    opened.forEach(s => MW.store.setFlag('unlock:' + s.key, true));
    return opened;
  };
  function needText(app, s) {
    const names = s.needs.map(k => app.subs.find(x => x.key === k).label);
    if (names.length === 1) return 'Unlocks when ' + names[0] + ' reaches Solid.';
    return 'Unlocks when ' + names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] + ' all reach Solid (' +
      s.needs.filter(isSolid).length + ' of ' + names.length + ' so far).';
  }

  // Skill-app shell: start screen with one row per question type, then sessions.
  MW.ui.skillApp = function (root, app, onExit) {
    const COUNT = 10;
    function start() {
      MW.ui.checkUnlocks(app);
      let rows = '';
      const anyLocked = app.subs.some(s => !isOpen(s));
      app.subs.forEach(s => {
        const it = MW.store.get(s.key);
        if (!isOpen(s)) {
          rows += '<div class="subrow locked"><div class="subinfo"><strong>' + esc(s.label) + '</strong>' +
            '<div class="muted small">' + esc(s.blurb) + '</div></div>' +
            '<div class="substat small muted">' + esc(needText(app, s)) + '</div>' +
            '<button type="button" data-test="' + s.key + '" aria-label="Test in to ' + esc(s.label) + '">Test in</button></div>';
          return;
        }
        const fresh = s.needs && s.needs.length && !MW.store.has(s.key);      // unlocked but not tried yet
        rows += '<div class="subrow' + (fresh ? ' fresh' : '') + '"><div class="subinfo"><strong>' + esc(s.label) + '</strong>' + (fresh ? ' <span class="pill pill-due">New</span>' : '') +
          '<div class="muted small">' + esc(s.blurb) + '</div></div>' +
          '<div class="substat">' + MW.ui.meter(it) + '<span class="small muted">' +
          (it ? MW.ui.levelName(it.rating) + ' · ' + it.attempts + ' answered' : 'Not started') + '</span></div>' +
          '<button type="button" data-sub="' + s.key + '">Practice</button></div>';
      });
      root.innerHTML =
        '<div class="card"><div class="row"><h2 style="margin:0">' + esc(app.title) + '</h2><span style="flex:1"></span>' +
        '<button type="button" id="back">← Home</button></div>' +
        '<p class="muted">' + esc(app.intro) + '</p>' +
        '<div class="row"><button type="button" class="primary" id="mixed">Start mixed practice</button>' +
        '<span class="muted small">' + COUNT + ' questions, a blend of every ' + (anyLocked ? 'unlocked ' : '') + 'type. It starts easy and gets harder as you answer correctly.</span></div>' +
        '<h3>Practice one type</h3>' +
        (anyLocked ? '<p class="muted small">Faded types unlock as you improve. Already know one? Test in: get ' + TEST_PASS + ' of ' + TEST_LEVELS.length + ' right.</p>' : '') +
        '<div class="subrows">' + rows + '</div>' +
        '<div class="note small"><strong>About these levels.</strong> They show your growth in MathWise activities. ' +
        'They are practice measures, not a standardized test, and are not yet compared with grade-level benchmarks.</div></div>';
      root.querySelector('#back').addEventListener('click', onExit);
      root.querySelector('#mixed').addEventListener('click', () => run(null));
      root.querySelectorAll('[data-sub]').forEach(b => b.addEventListener('click', () => run(b.dataset.sub)));
      root.querySelectorAll('[data-test]').forEach(b => b.addEventListener('click', () => testIn(b.dataset.test)));
    }

    // Five questions, easy to medium. Results count toward the student's level only if they pass,
    // so a missed test costs nothing.
    function testIn(key) {
      const s = app.subs.find(x => x.key === key), seen = {};
      MW.ui.session(root, {
        title: app.title + ' — ' + s.label + ' test', count: TEST_LEVELS.length, record: false,
        next(i) {
          let q;
          for (let t = 0; t < 30; t++) { q = app.makeTest(key, TEST_LEVELS[i]); if (!seen[q.html]) break; }
          seen[q.html] = true;
          return q;
        },
        onFinish(results) {
          const right = results.filter(r => r.ok).length, passed = right >= TEST_PASS;
          if (passed) {
            MW.store.setFlag('unlock:' + key, true);
            results.forEach(r => MW.store.record(r.key, r.d, r.ok ? 1 : 0));
          }
          root.innerHTML = '<div class="card"><h2>' + (passed ? esc(s.label) + ' unlocked ✓' : 'Not yet') + '</h2>' +
            '<p><strong>' + right + ' of ' + results.length + '</strong> correct. ' +
            (passed ? 'You tested in, so this type is open from now on.'
              : 'You need ' + TEST_PASS + ' to test in. This did not change your levels, and you can try again any time.') + '</p>' +
            (passed ? '' : '<p class="muted">' + esc(needText(app, s)) + '</p>') +
            '<div class="row"><button type="button" class="primary" id="go">' + (passed ? 'Practice ' + esc(s.label) : 'Try the test again') + '</button>' +
            '<button type="button" id="toapp">Back to ' + esc(app.title) + '</button></div></div>';
          root.querySelector('#go').addEventListener('click', () => (passed ? run(key) : testIn(key)));
          root.querySelector('#toapp').addEventListener('click', start);
          root.querySelector('#go').focus();
        },
        onExit: start
      });
    }

    function run(focusKey) {
      let lastKey = null;
      const focusMeta = focusKey && app.subs.find(s => s.key === focusKey);
      MW.ui.session(root, {
        title: app.title + (focusMeta ? ' — ' + focusMeta.label : ''),
        count: COUNT,
        next() {
          let key = focusKey;
          if (!key) {
            const pool = app.subs.filter(isOpen).map(s => s.key).filter(k => k !== lastKey);
            key = MW.choice(pool);
          }
          lastKey = key;
          return app.make(key);
        },
        onFinish(results) {
          const right = results.filter(r => r.ok).length, opened = MW.ui.checkUnlocks(app);
          root.innerHTML = '<div class="card"><h2>Round complete</h2><p><strong>' + right + ' of ' + results.length + '</strong> correct.</p>' +
            (opened.length ? '<p class="unlocked"><strong>New type unlocked:</strong> ' + esc(opened.map(s => s.label).join(', ')) + '</p>' : '') +
            MW.ui.breakdown(results) +
            '<div class="row"><button type="button" class="primary" id="again">Practice again</button>' +
            '<button type="button" id="toapp">Back to ' + esc(app.title) + '</button>' +
            '<button type="button" id="home">Home</button></div></div>';
          root.querySelector('#again').addEventListener('click', () => run(focusKey));
          root.querySelector('#toapp').addEventListener('click', start);
          root.querySelector('#home').addEventListener('click', onExit);
          root.querySelector('#again').focus();
        },
        onExit: start
      });
    }
    start();
  };
})();
