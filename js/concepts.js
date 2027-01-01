// Concept catalog. Each concept belongs to a topic and has an easy and a hard tier.
// A concept that comes back at a deeper level is listed again with a `variant` label and an
// extendsId pointing at the earlier version. The start of each id (a1-, g-, bc-...) is left over
// from when lessons were grouped by course. Do not rename ids: saved progress uses them.
// Entries without a lesson file show a "coming soon" page; to
// build a real lesson, call MW.concepts.register(id, {...}) from its own file (see the
// comment at the bottom). Progress per tier is stored under the key concept:<id>:<tier>.
(function () {
  'use strict';
  const MW = window.MW, esc = MW.esc;

  const TOPICS = [
    { id: 'functions', name: 'Functions' },
    { id: 'linear', name: 'Linear Functions' },
    { id: 'quadratic', name: 'Quadratic Functions' },
    { id: 'complex', name: 'Complex Numbers' },
    { id: 'poly', name: 'Higher Degree Polynomials' },
    { id: 'rational', name: 'Rational Functions' },
    { id: 'radical', name: 'Radical Functions' },
    { id: 'explog', name: 'Exponential and Log Functions' },
    { id: 'linalg', name: 'Linear Algebra' },
    { id: 'geometry', name: 'Geometry' },
    { id: 'trig', name: 'Trigonometry' },
    { id: 'calculus', name: 'Calculus' },
    { id: 'sequences', name: 'Sequences and Series' }
  ];

  // [id, topic, title, variant?, extendsId?]
  const RAW = [
    ['a1-functions', 'functions', 'Function notation and evaluating functions'],
    ['p-transformations', 'functions', 'Function transformations'],
    ['p-inverse', 'functions', 'Inverse functions'],

    ['a1-linear-eq', 'linear', 'Solving linear equations'],
    ['a1-slope-intercept', 'linear', 'Graphing lines in slope-intercept form'],
    ['a1-inequalities', 'linear', 'Solving and graphing linear inequalities'],
    ['a1-systems', 'linear', 'Solving systems of equations'],

    ['a1-quad-characteristics', 'quadratic', 'Introducing the Characteristics of Quadratics', '', '', ['skill']],   // one adaptive skill
    ['a1-quad-forms', 'quadratic', 'Introducing Standard Form and Factored Form', '', '', ['skill']],
    ['a1-factoring', 'quadratic', 'Factoring trinomials', 'Leading coefficient 1'],
    ['a2-factoring', 'quadratic', 'Factoring trinomials', 'Leading coefficient not 1, and grouping', 'a1-factoring'],
    ['a1-complete-square', 'quadratic', 'Completing the square', 'Leading coefficient 1'],
    ['a2-complete-square', 'quadratic', 'Completing the square', 'Leading coefficient not 1, and vertex form', 'a1-complete-square'],
    ['a1-quadratic-formula', 'quadratic', 'The quadratic formula', 'Introduction'],
    ['a2-quadratic-formula', 'quadratic', 'The quadratic formula', 'Discriminant and complex solutions', 'a1-quadratic-formula'],

    ['a2-complex', 'complex', 'Complex numbers'],

    ['a2-polynomials', 'poly', 'Polynomial division and the remainder theorem'],

    ['a2-rational-eq', 'rational', 'Rational equations'],

    ['a2-radical-eq', 'radical', 'Radical equations'],

    ['a1-exponent-rules', 'explog', 'Exponent rules and scientific notation'],
    ['a2-exponential', 'explog', 'Exponential growth and decay'],
    ['a2-logs', 'explog', 'Logarithms and their properties'],
    ['p-log-eq', 'explog', 'Logarithm and exponential equations', 'Solving equations', 'a2-logs'],

    ['a2-sequences', 'sequences', 'Arithmetic and geometric sequences'],
    ['bc-series-tests', 'sequences', 'Series convergence tests'],
    ['bc-taylor', 'sequences', 'Taylor and Maclaurin series'],

    ['g-angles', 'geometry', 'Angle relationships'],
    ['g-pythagorean', 'geometry', 'The Pythagorean theorem'],
    ['g-coordinate', 'geometry', 'Distance and midpoint in the plane'],
    ['g-congruence', 'geometry', 'Triangle congruence'],
    ['g-similarity', 'geometry', 'Similar triangles and scale factor'],
    ['g-area-volume', 'geometry', 'Area, surface area and volume'],
    ['g-circles', 'geometry', 'Circles: arcs, sectors and chords'],
    ['p-conics', 'geometry', 'Conic sections'],

    ['g-right-trig', 'trig', 'Right-triangle trigonometry', 'Sine, cosine and tangent ratios'],
    ['p-unit-circle', 'trig', 'The unit circle'],
    ['p-right-trig-any', 'trig', 'Trig functions of any angle', 'Extends right-triangle trig', 'g-right-trig'],
    ['p-trig-graphs', 'trig', 'Graphs of trigonometric functions'],
    ['p-trig-identities', 'trig', 'Trig identities and equations'],
    ['p-polar', 'trig', 'Polar coordinates'],

    ['ab-limits', 'calculus', 'Limits'],
    ['bc-limits', 'calculus', 'Limits', "L'Hôpital's rule and indeterminate forms", 'ab-limits'],
    ['ab-continuity', 'calculus', 'Continuity'],
    ['ab-derivative-def', 'calculus', 'The definition of the derivative'],
    ['ab-power-rule', 'calculus', 'The power rule and basic derivatives'],
    ['ab-product-quotient', 'calculus', 'Product and quotient rules'],
    ['ab-chain', 'calculus', 'The chain rule'],
    ['ab-implicit', 'calculus', 'Implicit differentiation'],
    ['ab-related-rates', 'calculus', 'Related rates'],
    ['ab-optimization', 'calculus', 'Optimization'],
    ['bc-parametric', 'calculus', 'Parametric and polar derivatives'],
    ['ab-riemann', 'calculus', 'Riemann sums and the definite integral'],
    ['ab-ftc', 'calculus', 'The Fundamental Theorem of Calculus'],
    ['ab-u-sub', 'calculus', 'u-substitution'],
    ['ab-area-volume', 'calculus', 'Area and volume with integrals'],
    ['bc-by-parts', 'calculus', 'Integration by parts'],
    ['bc-partial-fractions', 'calculus', 'Partial fractions'],
    ['bc-improper', 'calculus', 'Improper integrals'],
    ['bc-arc-length', 'calculus', 'Arc length and area in polar coordinates'],
    ['bc-euler', 'calculus', "Euler's method and slope fields"],

    ['p-vectors', 'linalg', 'Vectors']
  ];

  // What the student should be able to do after the lesson, shown before it starts.
  // Add one here for each lesson as it is built.
  const OBJECTIVES = {
    'a1-quad-characteristics': 'You should be able to name and identify the characteristics of a quadratic graph.',
    'a1-quad-forms': 'You will be able to recognize quadratics in standard or factored form and identify some of the characteristics.'
  };

  const LIST = RAW.map(r => ({ id: r[0], topic: r[1], title: r[2], variant: r[3] || '', extendsId: r[4] || '', tiers: r[5] || ['easy', 'hard'], objective: OBJECTIVES[r[0]] || '' }));
  const BY_ID = {};
  LIST.forEach(c => { BY_ID[c.id] = c; });
  const modules = {};

  function progress(id) {
    const c = BY_ID[id], out = [];
    c.tiers.forEach(t => {
      const it = MW.store.get('concept:' + id + ':' + t);
      if (it && it.attempts) out.push({ tier: t, attempts: it.attempts, correct: it.correct });
    });
    return out;
  }

  function label(c) { return c.title + (c.variant ? ' — ' + c.variant : ''); }

  const topicName = c => TOPICS.find(t => t.id === c.topic).name;
  // The objective box for the top of a lesson's opening screen.
  function objectiveHTML(id) {
    const o = BY_ID[id].objective;
    return o ? '<div class="objective"><strong>Objective</strong><p>' + esc(o) + '</p></div>' : '';
  }

  function placeholder(root, c, onExit) {
    const ext = c.extendsId && BY_ID[c.extendsId];
    root.innerHTML =
      '<div class="card"><div class="row"><h2 style="margin:0">' + esc(c.title) + '</h2><span style="flex:1"></span>' +
      '<button type="button" id="back">← Home</button></div>' +
      '<p class="muted">' + esc(topicName(c)) + (c.variant ? ' · ' + esc(c.variant) : '') + '</p>' +
      objectiveHTML(c.id) +
      '<p class="note"><strong>This lesson is coming soon.</strong> It will follow four steps:</p>' +
      '<ol class="steps"><li><strong>Objective:</strong> what you should be able to do by the end.</li>' +
      '<li><strong>Learn</strong> the idea with an interactive tool chosen for that objective.</li>' +
      '<li><strong>Worked example</strong> showing how to solve it.</li>' +
      '<li><strong>Practice</strong> with similar problems at an easy tier and a hard tier.</li></ol>' +
      '<p class="muted small">Your results on each tier (easy and hard) will be tracked here and fed into your daily review.</p>' +
      (ext ? '<p class="small">This builds on <strong>' + esc(label(ext)) + '</strong>.</p>' : '') +
      '</div>';
    root.querySelector('#back').addEventListener('click', onExit);
  }

  MW.concepts = {
    TOPICS, LIST, BY_ID, label, progress, topicName, objectiveHTML,
    isReady: id => !!modules[id],
    open(root, id, onExit) {
      const c = BY_ID[id];
      if (!c) { onExit(); return; }
      if (modules[id]) modules[id].start(root, onExit); else placeholder(root, c, onExit);
    },
    // A finished lesson registers like this (one file per concept):
    //   MW.concepts.register('a1-complete-square', {
    //     start(root, onExit) { /* opening screen with MW.concepts.objectiveHTML(id), then the lesson */ },
    //     makeQuestion(tier) { /* returns a question object for 'easy' or 'hard' (see ui.js) */ }
    //   });
    // Each tier is then tracked and available to the daily review automatically. A concept
    // can instead be one adaptive skill: give it a sixth entry ['skill'] in RAW above and its
    // makeQuestion decides the difficulty itself (as the quadratics lesson does).
    register(id, mod) {
      const c = BY_ID[id];
      if (!c) throw new Error('Unknown concept ' + id);
      modules[id] = mod;
      c.tiers.forEach(t => MW.registry.add({
        key: 'concept:' + id + ':' + t, label: label(c) + (c.tiers.length > 1 ? ' (' + t + ')' : ''), group: 'Concepts',
        make: () => {
          const q = mod.makeQuestion(t);
          q.key = 'concept:' + id + ':' + t;
          return q;
        }
      }));
    }
  };
})();
