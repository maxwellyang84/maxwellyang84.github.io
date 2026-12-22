/* Tiny chip-tune effects. Browsers only allow sound after a tap, which is how every dive starts. */

window.MAXILLION_SOUND = (() => {
  let ctx = null;
  let muted = false;
  try { muted = localStorage.getItem("maxillion:muted") === "1"; } catch { /* private mode */ }

  function note(freq, at, length, { type = "square", to = freq, volume = 0.05 } = {}) {
    const start = ctx.currentTime + at;
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    osc.frequency.exponentialRampToValueAtTime(to, start + length);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + length);
  }

  const run = (notes, gap, length, options) => notes.forEach((f, i) => note(f, i * gap, length, options));
  const EFFECTS = {
    dive: () => { note(520, 0, 0.5, { to: 90, type: "triangle", volume: 0.12 }); run([700, 900, 1150], 0.09, 0.07, { type: "sine" }); },
    wrong: () => run([190, 140], 0.09, 0.12),
    tick: () => note(880, 0, 0.05, { volume: 0.03 }),
    nothing: () => run([260, 220, 165], 0.14, 0.2),
    plankton: () => run([330, 392], 0.1, 0.14),
    tooClever: () => run([392, 370, 349], 0.11, 0.15),
    schooler: () => run([392, 494, 587], 0.09, 0.14),
    rare: () => run([392, 494, 587, 784], 0.09, 0.16),
    deepCut: () => run([440, 554, 659, 880, 1109], 0.08, 0.18),
    maxillion: () => run([523, 659, 784, 1047, 784, 1047, 1319], 0.09, 0.24),
  };

  return {
    play(name) {
      if (muted) return;
      try {
        ctx ??= new AudioContext();
        ctx.resume();
        EFFECTS[name]();
      } catch { /* no sound available */ }
    },
    get muted() { return muted; },
    toggle() {
      muted = !muted;
      try { localStorage.setItem("maxillion:muted", muted ? "1" : "0"); } catch { /* private mode */ }
      return muted;
    },
  };
})();
