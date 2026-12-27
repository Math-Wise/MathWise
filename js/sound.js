// Small feedback sounds, generated in the browser (no audio files). They are deliberately
// quiet: the loudest tone peaks at about 5% of full volume. Correct is a soft two-note rising
// chime; wrong is one soft low tone that slides down a little (a gentle "boop", not a buzzer).
// Browsers only allow audio after a click or key press, which pressing Check provides.
// The on/off choice is remembered in its own storage key so "Reset my progress" does not touch it.
(function () {
  'use strict';
  const MW = window.MW;
  const KEY = 'mathwise.sound';
  const VOLUME = 0.05;                       // peak gain of the correct chime (0 to 1)
  let ctx = null, on = null;

  function readOn() {
    if (on !== null) return on;
    try { on = localStorage.getItem(KEY) !== 'off'; } catch (e) { on = true; }
    return on;
  }
  function audio() {
    if (!ctx) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return null;
      try { ctx = new Ctor(); } catch (e) { return null; }
    }
    if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) { /* ignore */ } }
    return ctx;
  }
  function tone(c, start, freq, dur, peak, endFreq) {
    const osc = c.createOscillator(), gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, start + dur);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(peak, start + 0.02);           // soft attack, no click
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);          // gentle fade
    osc.connect(gain); gain.connect(c.destination);
    osc.start(start); osc.stop(start + dur + 0.03);
  }

  MW.sound = {
    VOLUME,
    enabled: readOn,
    setEnabled(value) {
      on = !!value;
      try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) { /* ignore */ }
    },
    play(correct) {
      if (!readOn()) return;
      const c = audio();
      if (!c) return;
      const t = c.currentTime + 0.01;
      if (correct) { tone(c, t, 660, 0.16, VOLUME); tone(c, t + 0.12, 880, 0.24, VOLUME); }
      else tone(c, t, 233, 0.32, VOLUME * 1.1, 175);
    }
  };
})();
