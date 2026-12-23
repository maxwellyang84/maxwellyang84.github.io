/* Underwater sound effects, all made here from tones and filtered noise. Browsers only
   allow sound after a tap, which is how every dive starts. */

window.MAXILLION_SOUND = (() => {
  let ctx = null;
  let out = null; // Everything goes through here, so muting works mid-sound
  let echo = null; // Notes also go here, for a watery tail
  let hiss = null;
  let muted = false;
  try { muted = localStorage.getItem("maxillion:muted") === "1"; } catch { /* private mode */ }

  function setUp() {
    try { navigator.audioSession.type = "ambient"; } catch { /* only iPhones have this: play alongside other apps */ }
    ctx = new AudioContext();
    out = ctx.createGain();
    out.gain.value = muted ? 0 : 1;
    const limit = ctx.createDynamicsCompressor();
    out.connect(limit).connect(ctx.destination);
    echo = ctx.createDelay(1);
    echo.delayTime.value = 0.21;
    const dull = ctx.createBiquadFilter(), again = ctx.createGain(), wet = ctx.createGain();
    dull.type = "lowpass"; dull.frequency.value = 1300; again.gain.value = 0.42; wet.gain.value = 0.38;
    echo.connect(dull).connect(again).connect(echo);
    dull.connect(wet).connect(out);
    hiss = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = hiss.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }

  // Phones stop the sound when the player leaves, and may only bring it back during a tap.
  // Sometimes it claims to be running with its clock stopped, and then only a new one will do.
  let clock = null; // Where the clock stood when the player came back
  function wake() {
    if (muted) return;
    try {
      const stopped = ctx && clock !== null && (ctx.state !== "running" || ctx.currentTime === clock);
      clock = null;
      if (stopped) { ctx.close().catch(() => {}); ctx = null; }
      if (!ctx) setUp();
      if (ctx.state !== "running") ctx.resume().catch(() => {});
    } catch { /* no sound available */ }
  }
  for (const type of ["touchend", "click", "keydown"]) addEventListener(type, wake, true);
  const back = () => {
    if (document.hidden || !ctx) return;
    clock = ctx.currentTime;
    if (!muted) ctx.resume().catch(() => {}); // Some phones allow it straight away
  };
  document.addEventListener("visibilitychange", back);
  addEventListener("pageshow", back);

  // One tone, sliding from `freq` to `to`.
  function tone(freq, at, length, { type = "triangle", to = freq, volume = 0.12, attack = 0.006, wet = true } = {}) {
    const start = ctx.currentTime + at, osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    osc.frequency.exponentialRampToValueAtTime(to, start + length);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(gain).connect(out);
    if (wet) gain.connect(echo);
    osc.start(start);
    osc.stop(start + length + 0.02);
  }

  // Rushing water: noise through a filter that moves through `path`, loudest `peak` of the way in.
  function water(at, length, { path, volume, peak = 0.1, type = "lowpass", q = 0.8 }) {
    const start = ctx.currentTime + at, src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
    src.buffer = hiss; src.loop = true;
    filter.type = type; filter.Q.value = q;
    filter.frequency.setValueAtTime(path[0], start);
    path.slice(1).forEach((f, i) => filter.frequency.exponentialRampToValueAtTime(f, start + length * (i + 1) / (path.length - 1)));
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + length * peak);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    src.connect(filter).connect(gain).connect(out);
    src.start(start, Math.random());
    src.stop(start + length + 0.02);
  }

  const run = (notes, at, gap, length, options) => notes.forEach((f, i) => tone(f, at + i * gap, length, options));
  const bubbles = (at, count, volume = 0.05) => {
    for (let i = 0; i < count; i++) { const f = 380 + Math.random() * 520; tone(f, at + i * 0.07 + Math.random() * 0.05, 0.09, { type: "sine", to: f * 1.7, volume }); }
  };
  // Hitting a depth: a thud, a puff of water, then the tier's own chime. Deeper lands heavier.
  const land = (weight, chime) => () => {
    tone(95 + weight * 40, 0, 0.35 + weight * 0.35, { type: "sine", to: 34, volume: 0.28 + weight * 0.24, wet: false });
    water(0, 0.35 + weight * 0.5, { path: [900 + weight * 1600, 160], volume: 0.1 + weight * 0.12, peak: 0.03 });
    chime(0.13);
  };

  const GATES = [294, 392, 494, 587];
  const EFFECTS = {
    // Starting out, and moving on to the next question
    dive: () => { water(0, 1.1, { path: [300, 1100, 220], volume: 0.1, peak: 0.35 }); tone(196, 0, 0.5, { to: 147, volume: 0.1 }); tone(294, 0.2, 0.5, { to: 220, volume: 0.08 }); bubbles(0.25, 4); },
    // The long drop after an answer: a plop, a splash, then a rush that swells and fades with his speed
    fall: (secs) => {
      tone(260, 0, 0.09, { type: "sine", to: 780, volume: 0.2 });
      water(0.05, 0.5, { path: [2600, 500], volume: 0.16, peak: 0.04, type: "bandpass" });
      tone(330, 0.08, Math.min(1.3, secs * 0.45), { type: "sine", to: 62, volume: 0.2, wet: false });
      water(0.1, secs, { path: [160, 420, 1500, 700, 180], volume: 0.17, peak: 0.52 });
      tone(48, 0.2, secs, { type: "sine", to: 40, volume: 0.13, attack: secs * 0.5, wet: false });
      bubbles(0.2, 5, 0.04);
    },
    gate: (i) => { tone(GATES[i], 0, 0.42, { volume: 0.15 }); tone(GATES[i] * 2, 0, 0.18, { type: "sine", volume: 0.05 }); },
    fix: () => run([494, 659], 0, 0.09, 0.14, { type: "sine", volume: 0.1 }),
    wrong: () => { run([196, 147], 0, 0.11, 0.18, { volume: 0.16 }); water(0, 0.16, { path: [500, 160], volume: 0.06 }); },
    tick: () => tone(1175, 0, 0.07, { type: "sine", volume: 0.07 }),
    nothing: () => { run([247, 208, 156], 0, 0.17, 0.32, { volume: 0.12 }); water(0.1, 0.9, { path: [420, 120], volume: 0.06, peak: 0.3 }); },
    plankton: land(0.1, (at) => run([330, 294], at, 0.12, 0.24, { volume: 0.1 })),
    schooler: land(0.35, (at) => run([392, 494, 587], at, 0.1, 0.34)),
    rare: land(0.6, (at) => { run([392, 494, 587, 784], at, 0.09, 0.45); tone(196, at, 0.9, { volume: 0.09 }); }),
    deepCut: land(0.85, (at) => { run([440, 554, 659, 880, 1109], at, 0.09, 0.55); [220, 330].forEach((f) => tone(f, at, 1.2, { volume: 0.08 })); }),
    maxillion: land(1, (at) => {
      run([523, 659, 784, 1047, 784, 1047, 1319], at, 0.1, 0.5, { volume: 0.14 });
      [262, 392, 523, 659].forEach((f) => tone(f, at + 0.72, 1.9, { volume: 0.08, attack: 0.05 }));
      run([2093, 2637, 3136, 2637, 3136, 4186], at + 0.8, 0.11, 0.3, { type: "sine", volume: 0.035 });
    }),
  };

  return {
    play(name, detail) {
      if (muted || document.hidden) return;
      try {
        if (!ctx) setUp();
        ctx.resume().catch(() => {});
        EFFECTS[name](detail);
      } catch { /* no sound available */ }
    },
    get muted() { return muted; },
    toggle() {
      muted = !muted;
      out?.gain.setValueAtTime(muted ? 0 : 1, ctx.currentTime);
      try { localStorage.setItem("maxillion:muted", muted ? "1" : "0"); } catch { /* private mode */ }
      return muted;
    },
  };
})();
