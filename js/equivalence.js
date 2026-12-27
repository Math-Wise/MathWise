// Algebraic equivalence: "Are these two expressions always equal?"
// Every template has a left side plus a TRUE partner and a FALSE partner built from a
// common student mistake. Truth is never hard-coded: both sides are evaluated at several
// test values (non-integers, so denominators and logs stay defined), so the app can
// never mark a pair wrongly. For a non-equal pair the student sees a counterexample
// they can check by hand.
(function () {
  'use strict';
  const MW = window.MW, R = MW.rand, r = String.raw;
  const LETTER_PAIRS = [['a', 'b'], ['x', 'y'], ['u', 'v'], ['s', 't'], ['p', 'q']];
  const FAMILIES = {
    dist: { label: 'Signs & distributing', blurb: 'Negatives, parentheses and multiplying out.' },
    squares: { label: 'Squares & special products', blurb: '(a+b)², difference of squares, FOIL.' },
    rat: { label: 'Rational expressions', blurb: 'Simplifying, adding, multiplying and dividing, and building common denominators.' },
    exps: { label: 'Exponent & radical rules', blurb: 'Product, quotient and power rules; roots.' },
    logs: { label: 'Logarithm & exponential rules', blurb: 'Log of a product, quotient and power; e^x.' }
  };

  const TPL = [];
  // fn(c) -> { L:[tex,code], T:[tex,code], F:[tex,code], err }   (code uses p for the first variable, q for the second)
  function add(fam, d, opts, fn) { TPL.push({ fam, d, dom: opts.dom || 'any', ctr: opts.ctr || null, fn }); }
  const lgc = (b, x) => '(Math.log(' + x + ')/Math.log(' + b + '))';

  /* ---- Signs & distributing ---- */
  add('dist', 800, {}, c => ({ L: [r`-(${c.A}+${c.B})`, '-(p+q)'], T: [r`-${c.A}-${c.B}`, '-p-q'], F: [r`-${c.A}+${c.B}`, '-p+q'], err: 'Only negating the first term' }));
  add('dist', 850, {}, c => ({ L: [r`${c.a}(${c.A}+${c.B})`, `${c.a}*(p+q)`], T: [r`${c.a}${c.A}+${c.a}${c.B}`, `${c.a}*p+${c.a}*q`], F: [r`${c.a}${c.A}+${c.B}`, `${c.a}*p+q`], err: 'Multiplying only the first term in the parentheses' }));
  add('dist', 900, {}, c => ({ L: [r`(-${c.A})^{2}`, '(-p)**2'], T: [r`${c.A}^{2}`, 'p**2'], F: [r`-${c.A}^{2}`, '-(p**2)'], err: 'Treating (−a)² as −a²' }));
  add('dist', 950, {}, c => ({ L: [r`${c.a}(${c.A}-${c.b})`, `${c.a}*(p-${c.b})`], T: [r`${c.a}${c.A}-${c.a * c.b}`, `${c.a}*p-${c.a * c.b}`], F: [r`${c.a}${c.A}-${c.b}`, `${c.a}*p-${c.b}`], err: 'Forgetting to multiply the subtracted term' }));
  add('dist', 1000, {}, c => ({ L: [r`-(${c.A}-${c.b})`, `-(p-${c.b})`], T: [r`-${c.A}+${c.b}`, `-p+${c.b}`], F: [r`-${c.A}-${c.b}`, `-p-${c.b}`], err: 'Not flipping the sign of the second term' }));
  add('dist', 1050, {}, c => ({ L: [r`${c.a}-(${c.A}+${c.B})`, `${c.a}-(p+q)`], T: [r`${c.a}-${c.A}-${c.B}`, `${c.a}-p-q`], F: [r`${c.a}-${c.A}+${c.B}`, `${c.a}-p+q`], err: 'Distributing the minus sign to only the first term' }));
  add('dist', 1100, {}, c => ({ L: [r`(${c.A}+${c.a})(${c.A}+${c.b})`, `(p+${c.a})*(p+${c.b})`], T: [r`${c.A}^{2}+${c.a + c.b}${c.A}+${c.a * c.b}`, `p**2+${c.a + c.b}*p+${c.a * c.b}`], F: [r`${c.A}^{2}+${c.a * c.b}`, `p**2+${c.a * c.b}`], err: 'Multiplying only the first and last terms (skipping the middle)' }));

  /* ---- Squares & special products ---- */
  add('squares', 950, {}, c => ({ L: [r`(${c.A}+${c.B})^{2}`, '(p+q)**2'], T: [r`${c.A}^{2}+2${c.A}${c.B}+${c.B}^{2}`, 'p**2+2*p*q+q**2'], F: [r`${c.A}^{2}+${c.B}^{2}`, 'p**2+q**2'], err: 'Dropping the middle term: (a + b)² ≠ a² + b²' }));
  add('squares', 1000, {}, c => ({ L: [r`(${c.A}-${c.B})^{2}`, '(p-q)**2'], T: [r`${c.A}^{2}-2${c.A}${c.B}+${c.B}^{2}`, 'p**2-2*p*q+q**2'], F: [r`${c.A}^{2}-${c.B}^{2}`, 'p**2-q**2'], err: 'Squaring each term and dropping the middle term' }));
  add('squares', 1050, {}, c => ({ L: [r`(${c.A}+${c.B})(${c.A}-${c.B})`, '(p+q)*(p-q)'], T: [r`${c.A}^{2}-${c.B}^{2}`, 'p**2-q**2'], F: [r`${c.A}^{2}+${c.B}^{2}`, 'p**2+q**2'], err: 'Getting the sign wrong in a difference of squares' }));
  add('squares', 1100, {}, c => ({ L: [r`(${c.a}${c.A})^{2}`, `(${c.a}*p)**2`], T: [r`${c.a * c.a}${c.A}^{2}`, `${c.a * c.a}*p**2`], F: [r`${c.a}${c.A}^{2}`, `${c.a}*p**2`], err: 'Squaring the variable but not the coefficient' }));
  add('squares', 1150, {}, c => ({ L: [r`(${c.A}+${c.a})^{2}`, `(p+${c.a})**2`], T: [r`${c.A}^{2}+${2 * c.a}${c.A}+${c.a * c.a}`, `p**2+${2 * c.a}*p+${c.a * c.a}`], F: [r`${c.A}^{2}+${c.a * c.a}`, `p**2+${c.a * c.a}`], err: 'Dropping the middle term' }));
  add('squares', 1200, {}, c => ({ L: [r`(${c.A}+${c.B})^{3}`, '(p+q)**3'], T: [r`${c.A}^{3}+3${c.A}^{2}${c.B}+3${c.A}${c.B}^{2}+${c.B}^{3}`, 'p**3+3*p**2*q+3*p*q**2+q**3'], F: [r`${c.A}^{3}+${c.B}^{3}`, 'p**3+q**3'], err: 'Cubing each term separately' }));
  add('squares', 1250, {}, c => ({ L: [r`(${c.A}+${c.B})^{2}-(${c.A}-${c.B})^{2}`, '(p+q)**2-(p-q)**2'], T: [r`4${c.A}${c.B}`, '4*p*q'], F: [r`2${c.A}${c.B}`, '2*p*q'], err: 'Losing track of the middle terms when expanding' }));

  /* ---- Simplifying rational expressions ---- */
  add('rat', 1000, {}, c => ({ L: [r`\frac{${c.a}${c.A}+${c.a * c.b}}{${c.a}}`, `(${c.a}*p+${c.a * c.b})/${c.a}`], T: [r`${c.A}+${c.b}`, `p+${c.b}`], F: [r`${c.A}+${c.a * c.b}`, `p+${c.a * c.b}`], err: 'Dividing only one term by the common factor' }));
  add('rat', 1050, {}, c => ({ L: [r`\frac{${c.A}+${c.a}}{${c.a}}`, `(p+${c.a})/${c.a}`], T: [r`\frac{${c.A}}{${c.a}}+1`, `p/${c.a}+1`], F: [r`${c.A}+1`, 'p+1'], err: 'Cancelling the ' + 'denominator with only one term' }));
  add('rat', 1100, {}, c => ({ L: [r`\frac{${c.a}}{${c.a}+${c.a}${c.A}}`, `${c.a}/(${c.a}+${c.a}*p)`], T: [r`\frac{1}{1+${c.A}}`, '1/(1+p)'], F: [r`\frac{1}{${c.a}+${c.A}}`, `1/(${c.a}+p)`], err: 'Cancelling a factor from only part of the denominator' }));
  add('rat', 1150, {}, c => ({ L: [r`\frac{${c.A}^{2}+${c.a}${c.A}}{${c.A}}`, `(p**2+${c.a}*p)/p`], T: [r`${c.A}+${c.a}`, `p+${c.a}`], F: [r`${c.A}+${c.a}${c.A}`, `p+${c.a}*p`], err: 'Cancelling from only the first term' }));
  add('rat', 1150, {}, c => ({ L: [r`\frac{${c.A}+${c.a}}{${c.A}+${c.b}}`, `(p+${c.a})/(p+${c.b})`], T: [r`\frac{(${c.A}+${c.a})(${c.A}+2)}{(${c.A}+${c.b})(${c.A}+2)}`, `((p+${c.a})*(p+2))/((p+${c.b})*(p+2))`], F: [r`\frac{${c.a}}{${c.b}}`, `${c.a}/${c.b}`], err: 'Cancelling the variable terms inside a sum' }));
  add('rat', 1200, {}, c => ({ L: [r`\frac{${c.A}^{2}-${c.a * c.a}}{${c.A}-${c.a}}`, `(p**2-${c.a * c.a})/(p-${c.a})`], T: [r`${c.A}+${c.a}`, `p+${c.a}`], F: [r`${c.A}-${c.a}`, `p-${c.a}`], err: 'Mis-factoring a difference of squares' }));
  add('rat', 1250, {}, c => ({ L: [r`\frac{${c.k}${c.A}+${c.k * c.a}}{${c.k}${c.A}+${c.k * c.b}}`, `(${c.k}*p+${c.k * c.a})/(${c.k}*p+${c.k * c.b})`], T: [r`\frac{${c.A}+${c.a}}{${c.A}+${c.b}}`, `(p+${c.a})/(p+${c.b})`], F: [r`\frac{${c.A}+${c.k * c.a}}{${c.A}+${c.k * c.b}}`, `(p+${c.k * c.a})/(p+${c.k * c.b})`], err: 'Cancelling a common factor from only some of the terms' }));
  add('rat', 1300, {}, c => ({ L: [r`\frac{${c.A}^{2}+${c.a + c.b}${c.A}+${c.a * c.b}}{${c.A}+${c.a}}`, `(p**2+${c.a + c.b}*p+${c.a * c.b})/(p+${c.a})`], T: [r`${c.A}+${c.b}`, `p+${c.b}`], F: [r`${c.A}+${c.a * c.b}`, `p+${c.a * c.b}`], err: 'Not factoring the numerator before cancelling' }));

  /* ---- Adding & subtracting rational expressions ---- */
  add('rat', 1050, {}, c => ({ L: [r`\frac{1}{${c.A}}+\frac{1}{${c.B}}`, '1/p+1/q'], T: [r`\frac{${c.A}+${c.B}}{${c.A}${c.B}}`, '(p+q)/(p*q)'], F: [r`\frac{2}{${c.A}+${c.B}}`, '2/(p+q)'], err: 'Adding the denominators as well as the numerators' }));
  add('rat', 1100, {}, c => ({ L: [r`\frac{${c.a}}{${c.A}}+\frac{${c.b}}{${c.A}}`, `${c.a}/p+${c.b}/p`], T: [r`\frac{${c.a + c.b}}{${c.A}}`, `${c.a + c.b}/p`], F: [r`\frac{${c.a + c.b}}{2${c.A}}`, `${c.a + c.b}/(2*p)`], err: 'Adding the denominators when they are already the same' }));
  add('rat', 1150, {}, c => ({ L: [r`\frac{${c.a}}{${c.A}}+\frac{${c.b}}{${c.B}}`, `${c.a}/p+${c.b}/q`], T: [r`\frac{${c.a}${c.B}+${c.b}${c.A}}{${c.A}${c.B}}`, `(${c.a}*q+${c.b}*p)/(p*q)`], F: [r`\frac{${c.a + c.b}}{${c.A}+${c.B}}`, `${c.a + c.b}/(p+q)`], err: 'Adding the tops and the bottoms' }));
  add('rat', 1200, {}, c => ({ L: [r`\frac{1}{${c.A}}-\frac{1}{${c.B}}`, '1/p-1/q'], T: [r`\frac{${c.B}-${c.A}}{${c.A}${c.B}}`, '(q-p)/(p*q)'], F: [r`\frac{${c.A}-${c.B}}{${c.A}${c.B}}`, '(p-q)/(p*q)'], err: 'Reversing the order of the subtraction in the numerator' }));
  add('rat', 1250, {}, c => ({ L: [r`\frac{${c.a}}{${c.A}+1}+\frac{${c.b}}{${c.A}-2}`, `${c.a}/(p+1)+${c.b}/(p-2)`], T: [r`\frac{${c.a}(${c.A}-2)+${c.b}(${c.A}+1)}{(${c.A}+1)(${c.A}-2)}`, `(${c.a}*(p-2)+${c.b}*(p+1))/((p+1)*(p-2))`], F: [r`\frac{${c.a + c.b}}{(${c.A}+1)(${c.A}-2)}`, `${c.a + c.b}/((p+1)*(p-2))`], err: 'Not scaling the numerators when building the common denominator' }));
  add('rat', 1300, {}, c => ({ L: [r`\frac{${c.a}}{${c.A}}-\frac{${c.b}}{${c.A}+1}`, `${c.a}/p-${c.b}/(p+1)`], T: [r`\frac{${c.a}(${c.A}+1)-${c.b}${c.A}}{${c.A}(${c.A}+1)}`, `(${c.a}*(p+1)-${c.b}*p)/(p*(p+1))`], F: [r`\frac{${c.a}(${c.A}+1)-${c.b}}{${c.A}(${c.A}+1)}`, `(${c.a}*(p+1)-${c.b})/(p*(p+1))`], err: 'Scaling only one of the two numerators' }));
  add('rat', 1350, {}, c => ({ L: [r`\frac{1}{${c.A}}-\frac{${c.A}-${c.b}}{${c.A}+1}`, `1/p-(p-${c.b})/(p+1)`], T: [r`\frac{${c.A}+1-${c.A}^{2}+${c.b}${c.A}}{${c.A}(${c.A}+1)}`, `(p+1-p**2+${c.b}*p)/(p*(p+1))`], F: [r`\frac{${c.A}+1-${c.A}^{2}-${c.b}${c.A}}{${c.A}(${c.A}+1)}`, `(p+1-p**2-${c.b}*p)/(p*(p+1))`], err: 'Not distributing the subtraction across the whole numerator' }));

  /* ---- Building common denominators (multiplying by 1) ---- */
  add('rat', 1100, {}, c => ({ L: [r`\frac{${c.a}}{${c.A}+1}`, `${c.a}/(p+1)`], T: [r`\frac{${c.a}(${c.A}+2)}{(${c.A}+1)(${c.A}+2)}`, `(${c.a}*(p+2))/((p+1)*(p+2))`], F: [r`\frac{${c.a}}{(${c.A}+1)(${c.A}+2)}`, `${c.a}/((p+1)*(p+2))`], err: 'Multiplying the denominator by the new factor but not the numerator' }));
  add('rat', 1150, {}, c => ({ L: [r`\frac{${c.a}}{${c.A}+1}`, `${c.a}/(p+1)`], T: [r`\frac{${c.a}(${c.A}-2)}{(${c.A}+1)(${c.A}-2)}`, `(${c.a}*(p-2))/((p+1)*(p-2))`], F: [r`\frac{${c.a}+${c.A}-2}{(${c.A}+1)(${c.A}-2)}`, `(${c.a}+p-2)/((p+1)*(p-2))`], err: 'Adding the new factor to the numerator instead of multiplying by it' }));
  add('rat', 1200, {}, c => ({ L: [r`\frac{${c.a}}{${c.A}}`, `${c.a}/p`], T: [r`\frac{${c.a}${c.B}}{${c.A}${c.B}}`, `(${c.a}*q)/(p*q)`], F: [r`\frac{${c.a}+${c.B}}{${c.A}+${c.B}}`, `(${c.a}+q)/(p+q)`], err: 'Adding the same thing to the top and bottom instead of multiplying both by it' }));
  add('rat', 1250, {}, c => ({ L: [r`\frac{${c.A}}{${c.A}+${c.a}}`, `p/(p+${c.a})`], T: [r`\frac{${c.A}(${c.A}-${c.b})}{(${c.A}+${c.a})(${c.A}-${c.b})}`, `(p*(p-${c.b}))/((p+${c.a})*(p-${c.b}))`], F: [r`\frac{${c.A}-${c.b}}{(${c.A}+${c.a})(${c.A}-${c.b})}`, `(p-${c.b})/((p+${c.a})*(p-${c.b}))`], err: 'Replacing the numerator with the new factor instead of multiplying by it' }));
  add('rat', 1300, {}, c => ({ L: [r`\frac{1}{${c.A}}+\frac{1}{${c.A}+${c.a}}`, `1/p+1/(p+${c.a})`], T: [r`\frac{(${c.A}+${c.a})+${c.A}}{${c.A}(${c.A}+${c.a})}`, `((p+${c.a})+p)/(p*(p+${c.a}))`], F: [r`\frac{2}{${c.A}(${c.A}+${c.a})}`, `2/(p*(p+${c.a}))`], err: 'Using a common denominator without scaling the numerators' }));

  /* ---- Multiplying & dividing rational expressions ---- */
  add('rat', 1000, {}, c => ({ L: [r`\frac{${c.a}}{${c.A}}\cdot\frac{${c.b}}{${c.B}}`, `(${c.a}/p)*(${c.b}/q)`], T: [r`\frac{${c.a * c.b}}{${c.A}${c.B}}`, `${c.a * c.b}/(p*q)`], F: [r`\frac{${c.a + c.b}}{${c.A}+${c.B}}`, `${c.a + c.b}/(p+q)`], err: 'Adding across instead of multiplying across' }));
  add('rat', 1100, {}, c => ({ L: [r`\frac{${c.a}}{${c.A}}\div\frac{${c.b}}{${c.B}}`, `(${c.a}/p)/(${c.b}/q)`], T: [r`\frac{${c.a}${c.B}}{${c.b}${c.A}}`, `(${c.a}*q)/(${c.b}*p)`], F: [r`\frac{${c.a * c.b}}{${c.A}${c.B}}`, `${c.a * c.b}/(p*q)`], err: 'Forgetting to flip the second fraction' }));
  add('rat', 1150, {}, c => ({ L: [r`\frac{${c.A}}{${c.A}+${c.a}}\cdot\frac{${c.A}+${c.a}}{${c.b}}`, `(p/(p+${c.a}))*((p+${c.a})/${c.b})`], T: [r`\frac{${c.A}}{${c.b}}`, `p/${c.b}`], F: [r`\frac{${c.A}+${c.a}}{${c.b}}`, `(p+${c.a})/${c.b}`], err: 'Cancelling the wrong factor' }));
  add('rat', 1200, {}, c => ({ L: [r`\frac{${c.A}^{2}-${c.a * c.a}}{${c.A}}\cdot\frac{${c.A}}{${c.A}+${c.a}}`, `((p**2-${c.a * c.a})/p)*(p/(p+${c.a}))`], T: [r`${c.A}-${c.a}`, `p-${c.a}`], F: [r`${c.A}+${c.a}`, `p+${c.a}`], err: 'Mis-factoring a difference of squares before cancelling' }));
  add('rat', 1250, {}, c => ({ L: [r`\frac{${c.A}+${c.a}}{${c.b}}\cdot\frac{${c.b}}{${c.A}}`, `((p+${c.a})/${c.b})*(${c.b}/p)`], T: [r`\frac{${c.A}+${c.a}}{${c.A}}`, `(p+${c.a})/p`], F: [r`1+${c.a}`, `1+${c.a}`], err: 'Cancelling a term in a sum instead of a factor' }));
  add('rat', 1300, {}, c => ({ L: [r`\frac{${c.A}^{2}-1}{${c.A}+2}\div\frac{${c.A}+1}{${c.A}+2}`, `((p**2-1)/(p+2))/((p+1)/(p+2))`], T: [r`${c.A}-1`, 'p-1'], F: [r`${c.A}+1`, 'p+1'], err: 'Cancelling the wrong factor after flipping' }));

  /* ---- Exponent & radical rules ---- */
  add('exps', 900, {}, c => ({ L: [r`${c.A}^{${c.n}}\cdot ${c.A}^{${c.m}}`, `p**${c.n}*p**${c.m}`], T: [r`${c.A}^{${c.n + c.m}}`, `p**${c.n + c.m}`], F: [r`${c.A}^{${c.n * c.m}}`, `p**${c.n * c.m}`], err: 'Multiplying the exponents instead of adding them' }));
  add('exps', 950, {}, c => ({ L: [r`(${c.A}^{${c.n}})^{${c.m}}`, `(p**${c.n})**${c.m}`], T: [r`${c.A}^{${c.n * c.m}}`, `p**${c.n * c.m}`], F: [r`${c.A}^{${c.n + c.m}}`, `p**${c.n + c.m}`], err: 'Adding the exponents instead of multiplying them' }));
  add('exps', 1000, {}, c => ({ L: [r`\frac{${c.A}^{${c.n + c.m}}}{${c.A}^{${c.m}}}`, `p**${c.n + c.m}/p**${c.m}`], T: [r`${c.A}^{${c.n}}`, `p**${c.n}`], F: [r`${c.A}^{${c.n + 2 * c.m}}`, `p**${c.n + 2 * c.m}`], err: 'Adding exponents when dividing' }));
  add('exps', 1050, {}, c => ({ L: [r`(${c.A}${c.B})^{${c.n}}`, `(p*q)**${c.n}`], T: [r`${c.A}^{${c.n}}${c.B}^{${c.n}}`, `p**${c.n}*q**${c.n}`], F: [r`${c.A}${c.B}^{${c.n}}`, `p*q**${c.n}`], err: 'Applying the exponent to only one factor' }));
  add('exps', 1100, {}, c => ({ L: [r`${c.A}^{-${c.n}}`, `p**(-${c.n})`], T: [r`\frac{1}{${c.A}^{${c.n}}}`, `1/p**${c.n}`], F: [r`-${c.A}^{${c.n}}`, `-(p**${c.n})`], err: 'Treating a negative exponent as a negative number' }));
  add('exps', 1150, { dom: 'pos' }, c => ({ L: [r`${c.a}^{${c.A}}\cdot ${c.a}^{${c.B}}`, `${c.a}**p*${c.a}**q`], T: [r`${c.a}^{${c.A}+${c.B}}`, `${c.a}**(p+q)`], F: [r`${c.a}^{${c.A}${c.B}}`, `${c.a}**(p*q)`], err: 'Multiplying the exponents instead of adding them' }));
  add('exps', 1150, { dom: 'pos' }, c => ({ L: [r`\sqrt{${c.A}${c.B}}`, 'Math.sqrt(p*q)'], T: [r`\sqrt{${c.A}}\sqrt{${c.B}}`, 'Math.sqrt(p)*Math.sqrt(q)'], F: [r`\sqrt{${c.A}}+\sqrt{${c.B}}`, 'Math.sqrt(p)+Math.sqrt(q)'], err: 'Turning a product under a root into a sum' }));
  add('exps', 1200, { dom: 'pos' }, c => ({ L: [r`\sqrt{${c.A}+${c.B}}`, 'Math.sqrt(p+q)'], T: [r`(${c.A}+${c.B})^{\frac{1}{2}}`, '(p+q)**0.5'], F: [r`\sqrt{${c.A}}+\sqrt{${c.B}}`, 'Math.sqrt(p)+Math.sqrt(q)'], err: 'Splitting a square root over a sum' }));
  add('exps', 1200, {}, c => ({ L: [r`2^{${c.A}}+2^{${c.A}}`, '2**p+2**p'], T: [r`2^{${c.A}+1}`, '2**(p+1)'], F: [r`4^{${c.A}}`, '4**p'], err: 'Adding the bases when adding like terms' }));
  add('exps', 1250, {}, c => ({ L: [r`\sqrt{${c.A}^{2}}`, 'Math.sqrt(p**2)'], T: [r`|${c.A}|`, 'Math.abs(p)'], F: [r`${c.A}`, 'p'], err: 'Forgetting the absolute value when taking a square root of a square' }));
  add('exps', 1250, {}, c => ({ L: [r`\frac{${c.A}^{${c.n + c.m}}+${c.A}^{${c.m}}}{${c.A}^{${c.m}}}`, `(p**${c.n + c.m}+p**${c.m})/p**${c.m}`], T: [r`${c.A}^{${c.n}}+1`, `p**${c.n}+1`], F: [r`${c.A}^{${c.n}}`, `p**${c.n}`], err: 'Cancelling from only one term of the numerator' }));
  add('exps', 1300, { dom: 'pos' }, c => ({ L: [r`\sqrt[3]{${c.A}^{2}}`, 'Math.cbrt(p**2)'], T: [r`${c.A}^{\frac{2}{3}}`, 'p**(2/3)'], F: [r`${c.A}^{\frac{3}{2}}`, 'p**1.5'], err: 'Flipping the fractional exponent' }));
  add('exps', 1350, { dom: 'pos' }, c => ({ L: [r`\frac{1}{\sqrt{${c.A}}}`, '1/Math.sqrt(p)'], T: [r`${c.A}^{-\frac{1}{2}}`, 'p**(-0.5)'], F: [r`${c.A}^{-2}`, 'p**(-2)'], err: 'Mixing up what a fractional exponent means' }));

  /* ---- Logarithm & exponential rules ---- */
  const lgPts = c => [[c.bs * c.bs, c.bs], [c.bs, c.bs * c.bs], [c.bs * c.bs * c.bs, c.bs], [c.bs * c.bs, c.bs * c.bs * c.bs], [c.bs * c.bs * c.bs, c.bs * c.bs]];
  add('logs', 1050, { dom: 'pos' }, c => ({ L: [r`\ln(e^{${c.A}})`, 'Math.log(Math.exp(p))'], T: [r`${c.A}`, 'p'], F: [r`\ln ${c.A}`, 'Math.log(p)'], err: 'Forgetting that ln and e^x undo each other' }));
  add('logs', 1100, { dom: 'pos', ctr: lgPts }, c => ({ L: [r`\log_{${c.bs}}(${c.A}${c.B})`, lgc(c.bs, 'p*q')], T: [r`\log_{${c.bs}}${c.A}+\log_{${c.bs}}${c.B}`, lgc(c.bs, 'p') + '+' + lgc(c.bs, 'q')], F: [r`\log_{${c.bs}}${c.A}\cdot\log_{${c.bs}}${c.B}`, lgc(c.bs, 'p') + '*' + lgc(c.bs, 'q')], err: 'Multiplying the logs instead of adding them' }));
  add('logs', 1150, { dom: 'pos', ctr: lgPts }, c => ({ L: [r`\log_{${c.bs}}${c.A}+\log_{${c.bs}}${c.B}`, lgc(c.bs, 'p') + '+' + lgc(c.bs, 'q')], T: [r`\log_{${c.bs}}(${c.A}${c.B})`, lgc(c.bs, 'p*q')], F: [r`\log_{${c.bs}}(${c.A}+${c.B})`, lgc(c.bs, 'p+q')], err: 'Turning a sum of logs into the log of a sum' }));
  add('logs', 1150, { dom: 'pos', ctr: lgPts }, c => ({ L: [r`\log_{${c.bs}}(${c.A}^{${c.n}})`, lgc(c.bs, 'p**' + c.n)], T: [r`${c.n}\log_{${c.bs}}${c.A}`, c.n + '*' + lgc(c.bs, 'p')], F: [r`(\log_{${c.bs}}${c.A})^{${c.n}}`, lgc(c.bs, 'p') + '**' + c.n], err: 'Raising the log to the power instead of moving the exponent out front' }));
  add('logs', 1200, { dom: 'pos', ctr: lgPts }, c => ({ L: [r`\log_{${c.bs}}\frac{${c.A}}{${c.B}}`, lgc(c.bs, 'p/q')], T: [r`\log_{${c.bs}}${c.A}-\log_{${c.bs}}${c.B}`, lgc(c.bs, 'p') + '-' + lgc(c.bs, 'q')], F: [r`\frac{\log_{${c.bs}}${c.A}}{\log_{${c.bs}}${c.B}}`, lgc(c.bs, 'p') + '/' + lgc(c.bs, 'q')], err: 'Dividing the logs instead of subtracting them' }));
  add('logs', 1200, {}, c => ({ L: [r`e^{${c.A}+${c.B}}`, 'Math.exp(p+q)'], T: [r`e^{${c.A}}e^{${c.B}}`, 'Math.exp(p)*Math.exp(q)'], F: [r`e^{${c.A}}+e^{${c.B}}`, 'Math.exp(p)+Math.exp(q)'], err: 'Adding the exponentials instead of multiplying them' }));
  add('logs', 1250, { dom: 'pos', ctr: lgPts }, c => ({ L: [r`\log_{${c.bs}}${c.A}-\log_{${c.bs}}${c.B}`, lgc(c.bs, 'p') + '-' + lgc(c.bs, 'q')], T: [r`\log_{${c.bs}}\frac{${c.A}}{${c.B}}`, lgc(c.bs, 'p/q')], F: [r`\log_{${c.bs}}(${c.A}-${c.B})`, lgc(c.bs, 'p-q')], err: 'Turning a difference of logs into the log of a difference' }));
  add('logs', 1250, { dom: 'pos' }, c => ({ L: [r`\log_{${c.bs}}${c.A}`, lgc(c.bs, 'p')], T: [r`\frac{\ln ${c.A}}{\ln ${c.bs}}`, 'Math.log(p)/Math.log(' + c.bs + ')'], F: [r`\frac{\ln ${c.bs}}{\ln ${c.A}}`, 'Math.log(' + c.bs + ')/Math.log(p)'], err: 'Flipping the change-of-base fraction' }));
  add('logs', 1300, { dom: 'pos' }, c => ({ L: [r`${c.n}\ln ${c.A}+${c.m}\ln ${c.B}`, `${c.n}*Math.log(p)+${c.m}*Math.log(q)`], T: [r`\ln(${c.A}^{${c.n}}${c.B}^{${c.m}})`, `Math.log(p**${c.n}*q**${c.m})`], F: [r`\ln(${c.n}${c.A}+${c.m}${c.B})`, `Math.log(${c.n}*p+${c.m}*q)`], err: 'Moving coefficients inside as multipliers instead of exponents' }));
  add('logs', 1350, { dom: 'pos', ctr: lgPts }, c => ({ L: [r`\log_{${c.bs}}(${c.A}^{${c.n}}${c.B})`, lgc(c.bs, 'p**' + c.n + '*q')], T: [r`${c.n}\log_{${c.bs}}${c.A}+\log_{${c.bs}}${c.B}`, c.n + '*' + lgc(c.bs, 'p') + '+' + lgc(c.bs, 'q')], F: [r`${c.n}\log_{${c.bs}}${c.A}\cdot\log_{${c.bs}}${c.B}`, c.n + '*' + lgc(c.bs, 'p') + '*' + lgc(c.bs, 'q')], err: 'Mixing up products and sums of logs' }));

  /* ---- evaluation machinery ---- */
  const PTS = {
    any: [[1.5, 0.7], [-2.3, 3.1], [4.2, -1.3], [2.6, 5.1], [-0.8, -3.7], [7.3, 1.9]],
    pos: [[1.5, 0.7], [2.3, 3.1], [4.2, 1.3], [2.6, 5.1], [0.8, 3.7], [7.3, 1.9]]
  };
  const CTR = {
    any: [[2, 3], [3, 2], [1, 2], [2, 1], [-1, 2], [4, -1], [5, 3], [3, 5], [-2, 3], [6, 2]],
    pos: [[2, 3], [3, 2], [4, 2], [2, 4], [8, 2], [5, 3], [1, 2], [6, 3]]
  };
  const compile = code => new Function('p', 'q', 'return (' + code + ')');
  const near = (x, y) => Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(x), Math.abs(y));
  const nice = x => { if (!isFinite(x)) return false; const f = MW.toFrac(x, 24); return !!f; };
  const valTex = x => {
    const f = MW.toFrac(x, 24);
    if (f) return MW.fracTex(f);
    return '\\approx ' + String(Number(x.toFixed(3)));
  };

  // Returns { equal, counter:{p,q,l,r}|null } or null if the template misbehaves for these numbers.
  function judge(Lc, Rc, dom, ctrList) {
    const fl = compile(Lc), fr = compile(Rc);
    let ok = 0, equal = true;
    for (const pt of PTS[dom]) {
      let x, y;
      try { x = fl(pt[0], pt[1]); y = fr(pt[0], pt[1]); } catch (e) { continue; }
      if (!isFinite(x) || !isFinite(y)) continue;
      ok += 1;
      if (!near(x, y)) equal = false;
    }
    if (ok < 3) return null;
    if (equal) return { equal: true, counter: null };
    let fallback = null;
    for (const pt of (ctrList || []).concat(CTR[dom])) {
      let x, y;
      try { x = fl(pt[0], pt[1]); y = fr(pt[0], pt[1]); } catch (e) { continue; }
      if (!isFinite(x) || !isFinite(y) || near(x, y)) continue;
      const cand = { p: pt[0], q: pt[1], l: x, r: y };
      if (nice(x) && nice(y)) return { equal: false, counter: cand };
      if (!fallback) fallback = cand;
    }
    return { equal: false, counter: fallback };
  }

  function build(fam, forceIdx) {
    const list = TPL.filter(t => t.fam === fam).sort((a, b) => a.d - b.d);
    const key = 'eq:' + fam;
    const tpl = forceIdx != null ? list[forceIdx] : MW.pickLevel(list, key);
    let best = null;
    for (let i = 0; i < 60; i++) {
      const pair = MW.choice(LETTER_PAIRS);
      const a = R(2, 9), b = R(2, 9);
      const c = { A: pair[0], B: pair[1], a, b, n: R(2, 5), m: R(2, 4), k: R(2, 4), bs: MW.choice([2, 3, 5]) };
      const o = tpl.fn(c);
      const wantEqual = Math.random() < 0.5;
      const other = wantEqual ? o.T : o.F;
      const j = judge(o.L[1], other[1], tpl.dom, tpl.ctr ? tpl.ctr(c) : null);
      if (!j) continue;
      const cand = { c, o, other, j };
      best = best || cand;
      if (j.equal === wantEqual) { best = cand; break; }
    }
    return { tpl, best };
  }

  function make(fam, forceIdx) {
    const { tpl, best } = build(fam, forceIdx);
    const { c, o, other, j } = best;
    const swap = Math.random() < 0.5;
    const left = swap ? other : o.L, right = swap ? o.L : other;
    const key = 'eq:' + fam;
    const html = '<p class="qtext">Are these two expressions equal for <em>every</em> value of the variables (where they are defined)?</p>' +
      '<div class="exprs"><div class="expr"><span class="lbl">Expression A</span>' + MW.tex(left[0]) + '</div>' +
      '<div class="expr"><span class="lbl">Expression B</span>' + MW.tex(right[0]) + '</div></div>';
    return {
      key, d: tpl.d, label: FAMILIES[fam].label, kind: 'choice', html,
      choices: ['Always equal', 'Not always equal'],
      choiceClasses: ['choice-yes', 'choice-no'],   // green / red buttons
      fullFeedback: true,                            // whole feedback message is green or red
      answerIndex: j.equal ? 0 : 1,
      explain: () => {
        const mistake = ' <span class="muted">Common mistake: ' + MW.esc(o.err) + '.</span>';
        if (j.equal) return 'They are equal, so these are two forms of the same expression.' + mistake;
        const k = j.counter;
        const lv = swap ? k.r : k.l, rv = swap ? k.l : k.r;
        const used = /q/.test(o.L[1] + other[1]) ? c.A + ' = ' + k.p + ',\\ ' + c.B + ' = ' + k.q : c.A + ' = ' + k.p;
        return 'They are not always equal. Try ' + MW.tex(used) + ': Expression A gives ' + MW.tex(valTex(lv)) + ' but Expression B gives ' + MW.tex(valTex(rv)) + '.' + mistake;
      },
      _equal: j.equal, _left: left, _right: right
    };
  }

  const subs = Object.keys(FAMILIES).map(f => ({ key: 'eq:' + f, label: FAMILIES[f].label, blurb: FAMILIES[f].blurb }));
  subs.forEach(s => MW.registry.add({ key: s.key, label: s.label, group: 'Algebraic equivalence', make: () => make(s.key.slice(3)) }));
  MW.apps.equivalence = {
    id: 'equivalence', title: 'Algebraic equivalence',
    blurb: 'Decide whether two expressions are always equal. Each question targets a classic mistake.',
    intro: 'Each question shows two expressions. Decide if they are equal for every value. Half are true and half contain a common mistake, so check the structure, not just the look.',
    subs, make: key => make(key.slice(3)),
    _make: make, _count: fam => TPL.filter(t => t.fam === fam).length
  };
})();
