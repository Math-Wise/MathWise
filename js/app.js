// Home page (review at the top, then skills, then concepts) and hash routing.
(function () {
  'use strict';
  const MW = window.MW, esc = MW.esc;
  const app = document.getElementById('app');
  const SKILL_ORDER = ['arithmetic', 'estimation', 'equivalence'];

  function reviewCard() {
    const s = MW.review.status();
    let lastLine;
    if (!s.last) lastLine = 'Last completed: not yet';
    else if (s.daysAgo === 0) lastLine = 'Last completed: today (' + MW.niceDate(s.last) + ')';
    else if (s.daysAgo === 1) lastLine = 'Last completed: yesterday (' + MW.niceDate(s.last) + ')';
    else lastLine = 'Last completed: ' + MW.niceDate(s.last) + ' (' + s.daysAgo + ' days ago)';

    const due = !s.doneToday;
    let body;
    if (!s.available) {
      body = '<p>Review brings back things you have practiced, spaced out over days so they stick. Try a skill below first, then come back.</p>' +
        '<button type="button" class="primary" disabled>Start today’s review</button>';
    } else {
      body = '<p>' + MW.review.COUNT + ' mixed questions from skills and concepts you have practiced, with the ones due or shaky coming up more often.</p>' +
        '<button type="button" class="primary" data-go="review">' + (due ? 'Start today’s review' : 'Do an extra review') + '</button>';
    }
    return '<section class="card review ' + (due ? 'review-due' : 'review-done') + '" aria-labelledby="rv-h">' +
      '<div class="row"><h2 id="rv-h" style="margin:0">Daily review</h2>' +
      '<span class="pill ' + (due ? 'pill-due' : 'pill-done') + '">' + (due ? 'Ready for today' : 'Done for today ✓') + '</span></div>' +
      '<p class="muted">' + esc(lastLine) + '</p>' + body + '</section>';
  }

  function skillCard(a) {
    return '<section class="card skill-card"><h3>' + esc(a.title) + '</h3><p class="muted">' + esc(a.blurb) + '</p>' +
      '<button type="button" class="primary" data-go="' + a.id + '" aria-label="Practice ' + esc(a.title) + '">Practice</button></section>';
  }

  function conceptsSection() {
    let h = '';
    MW.concepts.TOPICS.forEach(topic => {
      const list = MW.concepts.LIST.filter(c => c.topic === topic.id);
      if (!list.length) {                                             // a topic waiting for its first lesson
        h += '<details class="topic"><summary><strong>' + esc(topic.name) + '</strong> <span class="muted small">Coming soon</span></summary><p class="topic-empty muted">Lessons for this topic are on the way.</p></details>';
        return;
      }
      let items = '';
      list.forEach(c => {
        const prog = MW.concepts.progress(c.id);
        const ready = MW.concepts.isReady(c.id);
        items += '<li><button type="button" class="concept-link' + (c.bonus ? ' bonus' : '') + '" data-go="concept/' + c.id + '">' +
          '<span class="c-title">' + esc(c.title) + '</span>' +
          (c.bonus ? '<span class="bonus-chip">Bonus</span>' : '') +
          (c.variant ? '<span class="tag-chip">' + esc(c.variant) + '</span>' : '') +
          '<span class="c-status small muted">' + (ready ? (prog.length ? prog.map(p => (c.tiers.length > 1 ? p.tier + ' ' : '') + p.correct + '/' + p.attempts + (c.tiers.length > 1 ? '' : ' correct')).join(' · ') : 'Ready') : 'Coming soon') + '</span>' +
          '</button></li>';
      });
      const main = list.filter(c => !c.bonus).length;
      h += '<details class="topic"><summary><strong>' + esc(topic.name) + '</strong> <span class="muted small">' + main + (main === 1 ? ' lesson' : ' lessons') + (main < list.length ? ' + ' + (list.length - main) + ' bonus' : '') + '</span></summary><ul class="concepts">' + items + '</ul></details>';
    });
    return h;
  }

  function home() {
    app.innerHTML =
      reviewCard() +
      '<h2 class="section-h">Skills</h2>' +
      '<p class="muted section-p">Quick, adaptive practice that builds the fluency every math course depends on.</p>' +
      '<div class="grid">' + SKILL_ORDER.map(id => skillCard(MW.apps[id])).join('') + '</div>' +
      '<h2 class="section-h">Concepts</h2>' +
      '<p class="muted section-p">Each lesson starts with its objective, then helps you reach it and practice. Lessons are being added topic by topic.</p>' +
      conceptsSection();
  }

  function route() {
    const h = location.hash.replace(/^#\/?/, '');
    const parts = h.split('/');
    const exit = () => { if (location.hash && location.hash !== '#') location.hash = ''; else route(); };
    window.scrollTo(0, 0);
    if (parts[0] === 'review') { MW.review.start(app, exit); return; }
    if (MW.apps[parts[0]]) { MW.ui.skillApp(app, MW.apps[parts[0]], exit); return; }
    if (parts[0] === 'concept' && parts[1]) { MW.concepts.open(app, parts[1], exit); return; }
    home();
  }

  app.addEventListener('click', e => {
    const b = e.target.closest('[data-go]');
    if (b) location.hash = '#/' + b.dataset.go;
  });
  document.getElementById('home-link').addEventListener('click', e => { e.preventDefault(); if (location.hash) location.hash = ''; else route(); });
  window.addEventListener('hashchange', route);

  const soundBtn = document.getElementById('sound-btn');
  const paintSound = () => {
    const on = MW.sound.enabled();
    soundBtn.textContent = 'Sound: ' + (on ? 'on' : 'off');
    soundBtn.setAttribute('aria-pressed', String(on));
  };
  soundBtn.addEventListener('click', () => {
    MW.sound.setEnabled(!MW.sound.enabled());
    paintSound();
    if (MW.sound.enabled()) MW.sound.play(true);          // a quick preview of the volume
  });
  paintSound();

  document.getElementById('export-btn').addEventListener('click', () => {
    const blob = new Blob([MW.store.exportJSON()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'mathwise-progress.json'; a.click();
    URL.revokeObjectURL(a.href);
  });
  document.getElementById('reset-btn').addEventListener('click', () => {
    if (confirm('Erase all your MathWise progress on this device? This cannot be undone.')) { MW.store.reset(); route(); }
  });
  // Donation link: set DONATE_URL to your Ko-fi / GitHub Sponsors / Open Collective page.
  const DONATE_URL = '';
  const dl = document.getElementById('donate-link');
  if (DONATE_URL) { dl.href = DONATE_URL; dl.target = '_blank'; dl.rel = 'noopener'; }
  else { dl.addEventListener('click', e => { e.preventDefault(); alert('Donation page coming soon — thank you!'); }); }

  route();
})();
