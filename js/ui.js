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
     data-field="name") and grade(values) -> {error} | {ok, marks:{name:bool}}. It may also
     supply onRender(root) (called once the form is on screen) and afterCheck(ok, result, root)
     (called after each check). A sound plays on every check: soft chime if right, soft tone if not. */
  MW.ui.session = function (root, cfg) {
    const results = [];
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
        '<div class="row"><strong>' + esc(cfg.title) + '</strong><span class="muted">Question ' + (n + 1) + ' of ' + cfg.count + '</span>' +
        '<span style="flex:1"></span><button type="button" id="quit">Quit</button></div>' +
        '<div class="progress"><span style="width:' + (n / cfg.count * 100) + '%"></span></div>' +
        '<div class="qlabel muted small">' + esc(q.label) + '</div>' +
        '<div class="qprompt">' + q.html + '</div>' + ans +
        '<div class="feedback" id="fb" role="status" aria-live="polite"></div>' +
        '<div class="row"><button type="button" class="primary" id="nextq" hidden>' + (lastQ ? 'See results' : 'Next') + '</button></div></div>';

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
          if (res && res.error) { const fb = root.querySelector('#fb'); fb.className = 'feedback bad'; fb.textContent = res.error; return; }
          finish(res.ok, res);
        });
        const first = form.querySelector('[data-f]');
        if (first) first.focus({ preventScroll: true });
        if (q.onRender) q.onRender(root);                       // lets a question wire up its own controls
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
      MW.store.record(q.key, q.d, ok ? 1 : 0);
      results.push({ key: q.key, ok });
      if (MW.sound) MW.sound.play(ok);                          // quiet chime or soft low tone
      const fb = root.querySelector('#fb');
      fb.className = 'feedback ' + (ok ? 'good' : 'bad') + (q.fullFeedback ? ' full' : '');
      fb.innerHTML = '<strong>' + (ok ? 'Correct!' : 'Not quite.') + '</strong> ' + q.explain(ok, picked);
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
        root.querySelectorAll('#f input, #f select, #f button').forEach(b => { b.disabled = true; });
        Object.keys(picked.marks || {}).forEach(name => {
          const el = root.querySelector('[data-field="' + name + '"]');
          if (el) el.classList.add(picked.marks[name] ? 'ok' : 'bad');
        });
      } else {
        root.querySelector('#ans').disabled = true;
        root.querySelectorAll('#f button').forEach(b => { b.disabled = true; });
      }
      if (q.afterCheck) q.afterCheck(ok, picked, root);         // e.g. redraw the graph with the answers marked
      const nb = root.querySelector('#nextq'); nb.hidden = false; nb.focus();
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
    results.forEach(r => { (by[r.key] = by[r.key] || { n: 0, ok: 0 }); by[r.key].n += 1; if (r.ok) by[r.key].ok += 1; });
    let h = '<table class="table"><thead><tr><th scope="col">Type</th><th scope="col">This round</th><th scope="col">Level</th></tr></thead><tbody>';
    Object.keys(by).forEach(k => {
      const meta = MW.registry.get(k), it = MW.store.get(k);
      h += '<tr><td>' + esc(meta ? meta.label : k) + '</td><td>' + by[k].ok + ' of ' + by[k].n + '</td><td>' +
        MW.ui.meter(it) + ' <span class="small">' + (it ? MW.ui.levelName(it.rating) : '') + '</span></td></tr>';
    });
    return h + '</tbody></table>';
  };

  // Skill-app shell: start screen with one row per question type, then sessions.
  MW.ui.skillApp = function (root, app, onExit) {
    const COUNT = 10;
    function start() {
      let rows = '';
      app.subs.forEach(s => {
        const it = MW.store.get(s.key);
        rows += '<div class="subrow"><div class="subinfo"><strong>' + esc(s.label) + '</strong>' +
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
        '<span class="muted small">' + COUNT + ' questions, a blend of every type. It starts easy and gets harder as you answer correctly.</span></div>' +
        '<h3>Practice one type</h3><div class="subrows">' + rows + '</div></div>';
      root.querySelector('#back').addEventListener('click', onExit);
      root.querySelector('#mixed').addEventListener('click', () => run(null));
      root.querySelectorAll('[data-sub]').forEach(b => b.addEventListener('click', () => run(b.dataset.sub)));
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
            const pool = app.subs.map(s => s.key).filter(k => k !== lastKey);
            key = MW.choice(pool);
          }
          lastKey = key;
          return app.make(key);
        },
        onFinish(results) {
          const right = results.filter(r => r.ok).length;
          root.innerHTML = '<div class="card"><h2>Round complete</h2><p><strong>' + right + ' of ' + results.length + '</strong> correct.</p>' +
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
