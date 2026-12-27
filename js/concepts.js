// Concept catalog. Each concept belongs to a course and has an easy and a hard tier.
// A concept that returns in a later course is listed again with a `variant` label and
// `extends` pointing at the earlier version. All entries are placeholders for now; to
// build a real lesson, call MW.concepts.register(id, {...}) from its own file (see the
// comment at the bottom). Progress per tier is stored under the key concept:<id>:<tier>.
(function () {
  'use strict';
  const MW = window.MW, esc = MW.esc;

  const COURSES = [
    { id: 'alg1', name: 'Algebra 1' },
    { id: 'geo', name: 'Geometry' },
    { id: 'alg2', name: 'Algebra 2' },
    { id: 'pre', name: 'Precalculus' },
    { id: 'ab', name: 'Calculus AB' },
    { id: 'bc', name: 'Calculus BC' }
  ];

  // [id, course, title, variant?, extendsId?]
  const RAW = [
    ['a1-linear-eq', 'alg1', 'Solving linear equations'],
    ['a1-inequalities', 'alg1', 'Solving and graphing linear inequalities'],
    ['a1-slope-intercept', 'alg1', 'Graphing lines in slope-intercept form'],
    ['a1-systems', 'alg1', 'Solving systems of equations'],
    ['a1-exponent-rules', 'alg1', 'Exponent rules and scientific notation'],
    ['a1-functions', 'alg1', 'Function notation and evaluating functions'],
    ['a1-quad-characteristics', 'alg1', 'Introducing the Characteristics of Quadratics', '', '', ['skill']],   // one adaptive skill
    ['a1-factoring', 'alg1', 'Factoring trinomials', 'Leading coefficient 1'],
    ['a1-quadratic-formula', 'alg1', 'The quadratic formula', 'Introduction'],
    ['a1-complete-square', 'alg1', 'Completing the square', 'Leading coefficient 1'],

    ['g-angles', 'geo', 'Angle relationships'],
    ['g-pythagorean', 'geo', 'The Pythagorean theorem'],
    ['g-coordinate', 'geo', 'Distance and midpoint in the plane'],
    ['g-congruence', 'geo', 'Triangle congruence'],
    ['g-similarity', 'geo', 'Similar triangles and scale factor'],
    ['g-area-volume', 'geo', 'Area, surface area and volume'],
    ['g-circles', 'geo', 'Circles: arcs, sectors and chords'],
    ['g-right-trig', 'geo', 'Right-triangle trigonometry', 'Sine, cosine and tangent ratios'],

    ['a2-complete-square', 'alg2', 'Completing the square', 'Leading coefficient not 1, and vertex form', 'a1-complete-square'],
    ['a2-factoring', 'alg2', 'Factoring trinomials', 'Leading coefficient not 1, and grouping', 'a1-factoring'],
    ['a2-quadratic-formula', 'alg2', 'The quadratic formula', 'Discriminant and complex solutions', 'a1-quadratic-formula'],
    ['a2-complex', 'alg2', 'Complex numbers'],
    ['a2-polynomials', 'alg2', 'Polynomial division and the remainder theorem'],
    ['a2-rational-eq', 'alg2', 'Rational equations'],
    ['a2-radical-eq', 'alg2', 'Radical equations'],
    ['a2-exponential', 'alg2', 'Exponential growth and decay'],
    ['a2-logs', 'alg2', 'Logarithms and their properties'],
    ['a2-sequences', 'alg2', 'Arithmetic and geometric sequences'],

    ['p-unit-circle', 'pre', 'The unit circle'],
    ['p-right-trig-any', 'pre', 'Trig functions of any angle', 'Extends right-triangle trig', 'g-right-trig'],
    ['p-trig-graphs', 'pre', 'Graphs of trigonometric functions'],
    ['p-trig-identities', 'pre', 'Trig identities and equations'],
    ['p-transformations', 'pre', 'Function transformations'],
    ['p-inverse', 'pre', 'Inverse functions'],
    ['p-log-eq', 'pre', 'Logarithm and exponential equations', 'Solving equations', 'a2-logs'],
    ['p-conics', 'pre', 'Conic sections'],
    ['p-polar', 'pre', 'Polar coordinates'],
    ['p-vectors', 'pre', 'Vectors'],

    ['ab-limits', 'ab', 'Limits'],
    ['ab-continuity', 'ab', 'Continuity'],
    ['ab-derivative-def', 'ab', 'The definition of the derivative'],
    ['ab-power-rule', 'ab', 'The power rule and basic derivatives'],
    ['ab-product-quotient', 'ab', 'Product and quotient rules'],
    ['ab-chain', 'ab', 'The chain rule'],
    ['ab-implicit', 'ab', 'Implicit differentiation'],
    ['ab-related-rates', 'ab', 'Related rates'],
    ['ab-optimization', 'ab', 'Optimization'],
    ['ab-riemann', 'ab', 'Riemann sums and the definite integral'],
    ['ab-ftc', 'ab', 'The Fundamental Theorem of Calculus'],
    ['ab-u-sub', 'ab', 'u-substitution'],
    ['ab-area-volume', 'ab', 'Area and volume with integrals'],

    ['bc-limits', 'bc', 'Limits', "L'Hôpital's rule and indeterminate forms", 'ab-limits'],
    ['bc-parametric', 'bc', 'Parametric and polar derivatives'],
    ['bc-by-parts', 'bc', 'Integration by parts'],
    ['bc-partial-fractions', 'bc', 'Partial fractions'],
    ['bc-improper', 'bc', 'Improper integrals'],
    ['bc-euler', 'bc', "Euler's method and slope fields"],
    ['bc-series-tests', 'bc', 'Series convergence tests'],
    ['bc-taylor', 'bc', 'Taylor and Maclaurin series'],
    ['bc-arc-length', 'bc', 'Arc length and area in polar coordinates']
  ];

  const LIST = RAW.map(r => ({ id: r[0], course: r[1], title: r[2], variant: r[3] || '', extendsId: r[4] || '', tiers: r[5] || ['easy', 'hard'] }));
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

  function placeholder(root, c, onExit) {
    const course = COURSES.find(x => x.id === c.course).name;
    const ext = c.extendsId && BY_ID[c.extendsId];
    root.innerHTML =
      '<div class="card"><div class="row"><h2 style="margin:0">' + esc(c.title) + '</h2><span style="flex:1"></span>' +
      '<button type="button" id="back">← Home</button></div>' +
      '<p class="muted">' + esc(course) + (c.variant ? ' · ' + esc(c.variant) : '') + '</p>' +
      '<p class="note"><strong>This lesson is coming soon.</strong> It will follow four steps:</p>' +
      '<ol class="steps"><li><strong>Introduce</strong> the problem and why it matters.</li>' +
      '<li><strong>Explore</strong> with an interactive tool before any rules are stated.</li>' +
      '<li><strong>Worked example</strong> showing how to solve it.</li>' +
      '<li><strong>Practice</strong> with similar problems at an easy tier and a hard tier.</li></ol>' +
      '<p class="muted small">Your results on each tier (easy and hard) will be tracked here and fed into your daily review.</p>' +
      (ext ? '<p class="small">This builds on <strong>' + esc(ext.title) + '</strong> from ' + esc(COURSES.find(x => x.id === ext.course).name) + '.</p>' : '') +
      '</div>';
    root.querySelector('#back').addEventListener('click', onExit);
  }

  MW.concepts = {
    COURSES, LIST, BY_ID, label, progress,
    isReady: id => !!modules[id],
    open(root, id, onExit) {
      const c = BY_ID[id];
      if (!c) { onExit(); return; }
      if (modules[id]) modules[id].start(root, onExit); else placeholder(root, c, onExit);
    },
    // A finished lesson registers like this (one file per concept):
    //   MW.concepts.register('a1-complete-square', {
    //     start(root, onExit) { /* intro, interactive explore, worked example, practice */ },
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
