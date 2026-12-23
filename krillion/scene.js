/* Paints the ocean. The art goes on a small canvas that CSS scales up into big
   pixels; the depth ruler and captions go on a second, full-size canvas. */

window.MAXILLION_SCENE = (() => {
  const ART = window.MAXILLION_SPRITES;
  const TOTAL = window.MAXILLION_GAME.prompts.length;
  const sea = document.getElementById("sea");
  const marks = document.getElementById("marks");
  const g = sea.getContext("2d");
  const m = marks.getContext("2d");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  let W, H, S, vw, vh, dpr;
  const state = { mode: "start", sunk: 0, party: null, partyOn: false, partyAt: 0, room: Infinity, left: 0, spot: null, moveAt: 0, fall: null, turn: 0, gates: null, landed: null, follow: null };
  const cam = { ready: false, surface: 0, diver: 0, sunk: 0, party: 0, bob: 3, rush: 0, speed: 0, dt: 0.03 };
  let bubbles = [];
  let last = 0;

  const rand = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const ramp = (stops, t) => {
    for (let i = 1; i < stops.length; i++) {
      if (t <= stops[i][0]) return mix(stops[i - 1][1], stops[i][1], (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0]));
    }
    return stops.at(-1)[1];
  };
  const rgb = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;
  const SKY = [[0, [18, 42, 99]], [0.45, [36, 92, 160]], [0.8, [98, 178, 219]], [1, [190, 235, 244]]];
  const WATER = [[0, [40, 124, 176]], [0.04, [30, 98, 150]], [0.14, [23, 74, 122]], [0.32, [16, 50, 92]], [0.55, [11, 32, 66]], [0.78, [8, 20, 46]], [1, [5, 11, 28]]];

  const near = ART.kelp("#061226", 130);
  const far = ART.kelp("#103358", 96);
  const jelly = { art: ART.jelly[0], frames: ART.jelly, bob: 1, glow: "255,120,190" };

  // x is a share of the width, at is a share of the full depth.
  const SIGHTS = [
    { art: far, x: 0.2, at: 0.045 }, { art: near, x: 0.05, at: 0.06 }, { art: far, x: 0.9, at: 0.05 }, { art: near, x: 0.97, at: 0.075 },
    { art: ART.shark, x: 0.2, at: 0.17, swim: 26 },
    { art: near, x: 0.1, at: 0.22 }, { art: far, x: 0.86, at: 0.21 },
    { ...jelly, x: 0.84, at: 0.27 }, { ...jelly, x: 0.14, at: 0.32 }, { ...jelly, x: 0.27, at: 0.36 },
    { art: ART.whale, x: 0.72, at: 0.44, swim: -30 },
    { art: ART.squid, x: 0.16, at: 0.57, bob: 1, glow: "201,79,124" }, { ...jelly, x: 0.88, at: 0.6 },
    { art: ART.wreck, x: 0.76, at: 0.7 },
    { art: ART.angler, x: 0.2, at: 0.8, swim: -14, glow: "255,93,143", lamp: [12, 25] },
    { ...jelly, x: 0.86, at: 0.87 },
    { art: far, x: 0.12, at: 0.12 }, { art: near, x: 0.95, at: 0.15 }, { art: near, x: 0.04, at: 0.29 }, { art: far, x: 0.9, at: 0.33 },
    { art: ART.shark, x: 0.7, at: 0.4, swim: -22 }, { ...jelly, x: 0.1, at: 0.49 }, { art: ART.squid, x: 0.85, at: 0.52, bob: 1, glow: "201,79,124" },
    { ...jelly, x: 0.2, at: 0.655 }, { ...jelly, x: 0.12, at: 0.745 }, { ...jelly, x: 0.26, at: 0.925 },
  ];

  const FACTS = [
    [200, "the sunlight zone ends"], [332, "deepest scuba dive ever"], [1000, "the midnight zone"], [1231, "Grouse Mountain, upside down"],
    [2181, "Whistler Mountain, upside down"], [2992, "deepest whale dive on record"], [3800, "the Titanic rests here"], [4000, "the abyssal zone"],
    [5959, "Mount Logan, upside down"], [6000, "the hadal zone"], [TOTAL * 1000, "the sea floor"],
  ].filter(([d], i, all) => d <= TOTAL * 1000 && (i === all.length - 1 || d < TOTAL * 1000 - 60));

  function resize() {
    vw = innerWidth; vh = innerHeight; dpr = Math.min(2, devicePixelRatio || 1);
    const before = [W, S];
    S = Math.max(2, Math.min(5, Math.round(Math.min(vw / 230, vh / 300))));
    W = sea.width = Math.ceil(vw / S); H = Math.ceil(vh / S);
    sea.height = H + 2; // One spare row above and below, so the whole sea can slide by part of a pixel
    Object.assign(sea.style, { top: -S + "px", width: W * S + "px", height: (H + 2) * S + "px" });
    marks.width = vw * dpr; marks.height = vh * dpr;
    // Phones change height whenever their bars or keyboard move. That must not restart the scene.
    if (before[0] !== W || before[1] !== S) cam.ready = false;
  }

  const step = () => H * 1.5; // How far 100 points sinks
  const targets = () => {
    const line = H * (vw < 760 ? 0.45 : 0.5);
    if (state.mode === "start") return { surface: line, diver: line - 52, bob: 3 };
    const surface = H * 0.17, usual = Math.max(H * 0.23, 34);
    if (state.mode !== "prompt") return { surface, diver: usual, bob: 3 };
    // Float up, sea and all, to stay between the progress dots and the question when a keyboard opens.
    const room = state.room / S, diver = Math.max(52 / S, Math.min(usual, room - 34));
    return { surface: surface + diver - usual, diver, bob: Math.max(0, Math.min(3, room - diver - 30)) };
  };
  /* Floating: he glides to a spot, hovers there a few seconds, then picks another. Places are boxes
     of [left, right, top, bottom] for his top left corner, and a straight line inside one is always clear. */
  function places(to) {
    const left = 14 / S, right = W - 82 / S - 24; // Clear of the ruler
    if (state.mode !== "prompt") {
      const low = Math.max(52 / S, Math.min(to.diver + 3, state.room / S - 32)), edge = low * S < 72 ? 112 / S : left, beside = state.left / S - 32;
      if (edge !== left && beside > left) return [[left, beside, 68 / S, Math.max(68 / S, to.diver + 3)]]; // Sideways phones: next to the title
      return [[edge, Math.max(edge, W - 24 - (edge === left ? 82 / S : edge)), Math.max(52 / S, low - 6), low]];
    }
    const low = Math.max(52 / S, state.room / S - 34), wide = low * S >= 66; // Room to pass under the two corner boxes?
    const high = Math.min(low, Math.max((wide ? 66 : 55) / S, to.surface - state.sunk * step() + 3));
    const boxes = [wide ? [left, right, high, low] : [112 / S, Math.max(112 / S, W - 112 / S - 24), high, low]];
    const edge = state.left / S; // On a wide screen he can also float down either side of the question
    if (edge - 32 > left) boxes.push([left, edge - 32, high, H * 0.6]);
    if (W - edge + 8 < right) boxes.push([W - edge + 8, right, high, H * 0.6]);
    return boxes;
  }
  const inside = ([x, y], [l, r, a, b]) => x >= l - 1 && x <= r + 1 && y >= a - 1 && y <= b + 1;
  function float(to, now) {
    const home = [W / 2 - 12, to.diver];
    if (["start", "dive"].includes(state.mode) || state.partyOn) { state.moveAt = now + 2.4; return (state.spot = home); }
    const boxes = places(to), here = [cam.x, cam.y];
    if (!boxes.some((b) => inside(state.spot, b))) { // The words or the keyboard have moved
      const [l, r, a, b] = boxes[0];
      state.spot = [Math.min(r, Math.max(l, state.spot[0])), Math.min(b, Math.max(a, state.spot[1]))];
    }
    if (now > state.moveAt) {
      const open = boxes.filter((b) => inside(here, b)), [l, r, a, b] = (open.length ? open : boxes)[Math.floor(Math.random() * (open.length || 1))];
      let x = l + Math.random() * (r - l);
      if (Math.abs(x - cam.x) < (r - l) * 0.3) x = x < (l + r) / 2 ? r - (x - l) * 0.5 : l + (r - x) * 0.5; // Far enough to notice
      state.spot = [x, a + Math.random() * (b - a)];
      state.moveAt = now + 4 + Math.random() * 3.5;
    }
    return state.spot;
  }
  const put = (art, x, y, flip) => {
    x = Math.round(x); y = Math.round(y);
    if (y > H || y + art.height < 0 || x > W || x + art.width < 0) return false;
    if (!flip) g.drawImage(art, x, y);
    else { g.save(); g.translate(x + art.width, y); g.scale(-1, 1); g.drawImage(art, 0, 0); g.restore(); }
    return true;
  };
  const glow = (x, y, r, color, a) => {
    const light = g.createRadialGradient(x, y, 0, x, y, r);
    light.addColorStop(0, `rgba(${color},${a})`); light.addColorStop(1, `rgba(${color},0)`);
    g.fillStyle = light; g.fillRect(x - r, y - r, r * 2, r * 2);
  };
  const px = (color, x, y, w = 1, h = 1) => { g.fillStyle = color; g.fillRect(Math.round(x), Math.round(y), w, h); };

  /* Surprises for certain answers. cam.party goes from 0 to 1 as one arrives, and back as it leaves. */

  // The Whitecaps' playoff theme: Maxwell climbs to the summit, where a flag and the cup are waiting.
  const climb = { at: 1, takes: 2.4, slope: 0.8 };
  function mountain(age, mid, peak) {
    const cap = Math.min(30, (H * 0.5 - peak) * 0.55), up = peak + (1 - cam.party) * H;
    const done = Math.min(1, Math.max(0, age - climb.at - climb.takes) / 0.6);
    if (done) glow(mid, up - 14, 90, "255,214,120", 0.5 * done);
    for (let y = Math.max(0, Math.floor(up)); y < H; y++) {
      const d = y - up, wide = Math.round(5 + d * climb.slope + Math.sin(d / 7) * 2), ridge = Math.round(mid + 2 + Math.sin(d / 9) * 4 + d * 0.08);
      const x = Math.round(mid - wide);
      px("#1f4676", x, y, ridge - x, 1); px("#122c52", ridge, y, mid + wide - ridge, 1);
      if (d < cap * 1.5) for (let i = x; i < mid + wide; i++) { // Snow with a ragged lower edge
        if (d < cap + Math.abs(((i - mid + 600) % 13) - 6) * 1.5 - 5 + Math.sin(i / 5) * 3) px(i < ridge ? "#eef5ff" : "#b4c9e4", i, y);
      }
    }
  }
  function climber(age, base, peak, mid) { // Where he stands: out to the foot of the slope, up it in hops, and on the top
    const foot = Math.max(20, H * 0.5 - peak), go = Math.min(1, age / climb.at), p = Math.min(1, Math.max(0, (age - climb.at) / climb.takes));
    const y = peak + foot * (1 - p) - 29, x = mid - 12 - foot * climb.slope * (1 - p);
    const hop = p > 0 && p < 1 ? Math.abs(Math.sin(p * Math.PI * 8)) * 4 : p === 1 ? Math.max(0, Math.sin(age * 6)) * 3 : 0;
    const spot = [base[0] + (x - base[0]) * go, base[1] + (y - base[1]) * go - hop];
    return spot.map((v, i) => Math.round(base[i] + (v - base[i]) * (state.partyOn ? 1 : cam.party)));
  }
  function summit(t, age, mid, peak, dx, dy) {
    const since = age - climb.at - climb.takes;
    if (since < 0) return;
    const down = (1 - cam.party) * H, x = mid - 19, y = Math.round(peak + 4 + down), tall = Math.round(Math.min(1, since / 0.4) * 36);
    px("#dfe8f5", x, y - tall, 1, tall);
    for (let i = 0; i < 17; i++) { // The flag, in the club's colours
      const wave = Math.round(Math.sin(t * 5 - i / 3) * 1.4 * (i / 12));
      ["#12284c", "#ffffff", "#8fc3ea"].forEach((c, k) => px(c, x - 1 - i, y - tall + k * 4 + wave, 1, 4));
    }
    put(ART.trophy, dx + 4, dy - 15 - Math.max(0, 1 - since / 0.4) * 24);
    for (let i = 0; i < 46; i++) { // Confetti
      const fall = since * (14 + rand(i) * 16) - rand(i + 5) * 40;
      if (fall > 0) px(["#8fc3ea", "#ffffff", "#ffd166", "#4f7fc0"][i % 4], mid + (rand(i + 20) - 0.5) * W * 0.95 + Math.sin(t * 2 + i) * 4, fall % (H * 0.48) + down, 2, (t * 5 + i) % 2 < 1 ? 1 : 2);
    }
  }

  // For the scenes above water: a sky over everything down to `to`. Colours run from top to bottom.
  function sky(to, colors) {
    const fade = g.createLinearGradient(0, 0, 0, to);
    colors.forEach((c, i) => fade.addColorStop(i / (colors.length - 1), c));
    g.globalAlpha = Math.min(1, cam.party * 1.1); g.fillStyle = fade; g.fillRect(0, 0, W, to); g.globalAlpha = 1;
  }
  const smooth = (n) => { n = Math.min(1, Math.max(0, n)); return n * n * (3 - 2 * n); };

  // A desert at night, until the sun comes up all at once.
  const BURNS = 1.5;
  function sunburst(t, age, mid, feet) {
    const lit = smooth((age - BURNS) / 0.25), cool = smooth((age - BURNS - 1) / 2.4), down = (1 - cam.party) * H, x = Math.round(Math.max(18, mid - 64)), y = feet - 3 + down;
    const warm = (a, b) => rgb(mix(a, b, lit));
    sky(feet + 12, [warm([3, 3, 8], [58, 22, 34]), warm([5, 5, 12], [150, 66, 38]), warm([8, 7, 14], [247, 170, 86])]);
    if (age > BURNS - 0.7) { // A spark on the horizon, then a huge sun climbing over the dunes
      const r = 1 + lit * 25, up = y - lit * 16 - cool * 6;
      glow(x, up, 14 + lit * 120, "255,226,170", 0.35 + lit * 0.55);
      if (lit) for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + t * 0.12; for (let n = r + 5; n < r + 11 + (i % 2) * 5; n++) px("#ffe3a0", x + Math.cos(a) * n, up + Math.sin(a) * n, 2, 2); }
      for (const [k, c] of [[1, "#ffd98a"], [0.8, "#fff3cf"], [0.55, "#ffffff"]]) { g.fillStyle = c; g.beginPath(); g.arc(x, up, r * k, 0, 7); g.fill(); }
    }
    const row = (i, sx) => Math.round(y + 4 + i * 16 - Math.sin(sx / (38 + i * 9) + i * 2.1) * (4 + i * 2) - (i ? 0 : 1));
    for (let i = 0; i < 6; i++) { // Dunes, darker towards the bottom so the words stay readable
      const face = [[196, 112, 58], [158, 84, 46], [118, 60, 38], [84, 42, 32], [58, 30, 28], [40, 22, 24]][i], edge = face.map((n) => Math.min(255, n * 1.35));
      for (let sx = 0; sx < W; sx += 2) { const top = i ? row(i, sx) : Math.round(y + 3 + (Math.abs(sx - mid) < 24 ? 0 : Math.sin(sx / 21) * 2)); px(warm([10, 8, 14], edge), sx, top, 2, 1); px(warm([7, 6, 11], face), sx, top + 1, 2, H); }
    }
    if (lit) for (let i = 0; i < 40; i++) { const up = (t * (7 + rand(i) * 12) + rand(i + 9) * 200) % (feet + 20); px(i % 3 ? "#ffcf8a" : "#fff4d6", (rand(i + 30) * W + Math.sin(t + i) * 6 + t * 3) % W, y - up, 1, 1); }
    // One flash, over the whole page, that fades away slowly.
    if (!calm.matches) flash.style.opacity = state.partyOn ? lit * (1 - smooth((age - BURNS - 0.6) / 2)) * 0.97 : 0;
  }
  const flash = document.createElement("div");
  flash.style.cssText = "position:fixed;inset:0;z-index:9;background:#fffdf4;opacity:0;pointer-events:none";
  document.body.append(flash);

  // The Odyssey. The ship comes in from the left at sunset and he hops aboard.
  const BOARDS = 2.2;
  function voyage(t, age, mid, feet) {
    const down = (1 - cam.party) * H * 0.5, sea = feet + 8 + down, sun = Math.round(W * 0.16);
    sky(sea + 4, ["#1d1740", "#6b2f5c", "#d8605a", "#ffb765"]);
    g.globalAlpha = cam.party; glow(sun, sea - 6, 60, "255,214,140", 0.7); g.fillStyle = "#ffe6a8"; g.beginPath(); g.arc(sun, sea - 6, 11, 0, 7); g.fill(); g.globalAlpha = 1;
    for (let x = 0; x < W; x++) { const h = Math.max(0, Math.sin(x / 31 + 1) * 9 + Math.sin(x / 11) * 3 - 1); if (h > 0) px("#4a2550", x, sea - h, 1, h + 6); } // Islands
    const bob = Math.round(Math.sin(t * 1.5) * 1.5), left = Math.round(mid - 84 - (1 - smooth(age / BOARDS)) * (W + 30)), top = feet - 50 + bob + down;
    const swell = (x, k) => Math.round(sea + k * 5 + Math.sin(x / (9 + k * 4) + t * (1.8 - k * 0.5) + k) * 1.8);
    for (let x = 0; x < W; x++) px("#7a3a64", x, swell(x, -0.4), 1, 12);
    put(ART.ship, left, top);
    for (let i = 0; i < 8; i++) { // Oars
      const stroke = Math.sin(t * 2.6 + i * 0.12), ox = left + 26 + i * 11, oy = top + 56;
      for (let n = 0; n < 11; n++) px(n > 8 ? "#d9b27c" : "#8a5f3a", ox - n * (0.5 + stroke * 0.5), oy + n * 0.9, n > 8 ? 2 : 1, 1);
    }
    for (const [k, crest, body] of [[0.6, "#ffb98a", "#4b2a5c"], [2, "#b0648a", "#33204f"], [4, "#6d4a86", "#1d1a42"]]) for (let x = 0; x < W; x++) { const y = swell(x, k); px(crest, x, y, 1, 1); px(body, x, y + 1, 1, H); }
    for (let i = 0; i < 14; i++) px("#ffd9a0", sun + Math.sin(i * 2.3 + t * 1.4) * (3 + i), sea + 6 + i * 2, 4 + (i % 3) * 2, 1); // Sun on the water
  }

  // Canada at the World Cup, in the summer when Science World was dressed up as a soccer ball.
  function falseCreek(t, age, mid, feet) {
    const down = (1 - cam.party) * H, y = feet + down, cx = Math.round(mid - 62), r = 30, cy = y - 41;
    sky(feet + 6, ["#0b1534", "#24437c", "#7f86bd", "#f0b08c"]);
    g.globalAlpha = cam.party; put(ART.mountains, mid - 190, y - 78); g.globalAlpha = 1;
    for (let i = 0, x = mid + 22; x < W; i++) { const w = 9 + Math.round(rand(i + 61) * 8), h = 14 + rand(i + 71) * 26; px("#1c2f5e", x, y - h, w, h); for (let k = 0; k < 6; k++) if (rand(k + i * 7) > 0.4) px("#ffd98c", x + 2 + (k % 2) * 4, y - h + 3 + (k >> 1) * 5, 2, 2); x += w + 1; }
    px("#0a1836", 0, y, W, H); // The water, with the ball reflected in it
    const wrap = Math.max(0, Math.min(1, (age - 1.3) / 1.1)), cut = Math.round(wrap * 60);
    g.save(); g.globalAlpha = 0.28; g.translate(0, 2 * y + 6); g.scale(1, -1); g.drawImage(ART.dome[1], 0, 0, Math.max(1, cut), 60, cx - r, cy - r, Math.max(1, cut), 60); g.restore();
    for (let i = 0; i < 26; i++) px("rgba(150,185,235,.3)", (rand(i) * W + t * 2) % W, y + 7 + rand(i + 5) * 60, 5 + rand(i + 8) * 9, 1);
    if (wrap) glow(cx, cy, 52, "255,255,255", 0.3 * wrap);
    put(ART.dome[0], cx - r, cy - r); if (cut) { g.drawImage(ART.dome[1], 0, 0, cut, 60, cx - r, cy - r, cut, 60); if (cut < 60) px("#ffffff", cx - r + cut, cy - Math.sqrt(Math.max(0, r * r - (cut - r) ** 2)), 1, 2 * Math.sqrt(Math.max(0, r * r - (cut - r) ** 2))); }
    for (let i = 0; i < 18; i++) if (Math.floor(t * 2.4 + rand(i) * 9) % 3 === 0) { const a = rand(i + 2) * 6.3, d = Math.sqrt(rand(i + 12)) * 26; px("#ffffff", cx + Math.cos(a) * d, cy + Math.sin(a) * d, 1, 1); }
    put(ART.scienceWorld, cx - 28, y - 24);
    px("#8f9cb5", 0, y, W, 3); px("#55627f", 0, y + 3, W, 2); // The seawall
    if (wrap === 1) for (let i = 0; i < 40; i++) { const fall = (age - 2.4) * (14 + rand(i) * 16) - rand(i + 5) * 40; if (fall > 0) px(i % 2 ? "#ffffff" : "#ff4d5a", rand(i + 20) * W + Math.sin(t * 2 + i) * 4, fall % (feet - 6) + down, 2, (t * 5 + i) % 2 < 1 ? 1 : 2); }
  }

  // Space, until a green glow washes over everything. He rides a little ship across the clouds.
  function clouds(t, age, mid, feet) {
    const wash = smooth((age - 0.5) / 1.8), down = (1 - cam.party) * H, tint = (a, b) => rgb(mix(a, b, wash));
    sky(H, [tint([4, 5, 16], [6, 60, 38]), tint([6, 8, 22], [40, 170, 92]), tint([5, 8, 18], [10, 66, 44]), tint([4, 6, 14], [4, 26, 20])]);
    for (let i = 0; i < 50; i++) px(wash > 0.6 && i % 2 ? "#b9ffd0" : "#e8f1ff", (rand(i + 3) * W - t * (3 + rand(i) * 5) + W * 40) % W, rand(i + 40) * feet, 1, 1);
    glow(W * 0.5, feet - 10, W * 0.6, "150,255,170", 0.45 * wash);
    for (let i = 0; i < 5; i++) { // Banks of cloud, the nearest ones fastest and darkest
      const face = [[72, 206, 120], [44, 160, 94], [24, 112, 70], [12, 72, 48], [6, 42, 32]][i], top = feet + 16 + i * 14 + down;
      for (let x = 0; x < W; x += 2) { const s = x + t * (8 + i * 7), y = Math.round(top - Math.abs(Math.sin(s / (19 + i * 5) + i)) * (7 + i) - Math.sin(s / 47) * 3); px(tint([12, 16, 34], face.map((n) => Math.min(255, n * 1.3 + 14))), x, y, 2, 2); px(tint([8, 11, 26], face), x, y + 2, 2, H); }
    }
  }
  const podAt = (t, age) => (1 - smooth(age / 1.2)) * 50 + Math.sin(t * 1.8) * 2;

  // An arena where all the colour drains away: sweeping spotlights, pennants and paper streamers.
  function arena(t, age, mid, feet) {
    const down = (1 - cam.party) * H, y = feet + down;
    sky(feet + 4, ["#050505", "#161616", "#3a3a3a"]);
    for (let row = 0; row < 7; row++) for (let x = 0; x < W; x += 5) { // Curved stands, full of people
      const top = y - 14 - row * 7 - ((x - mid) / W) ** 2 * (30 + row * 10), n = rand(row * 131 + x); px(row % 2 ? "#4a4a4a" : "#2a2a2a", x, top, 5, 7); if (n > 0.35) px(n > 0.72 ? "#f4f4f4" : "#9a9a9a", x + 1, top + 1 - Math.max(0, Math.sin(t * 4 + n * 30)), 3, 4);
    }
    for (let i = 0; i < 9; i++) { const x = (i + 0.5) * W / 9, top = y - 72 - ((x - mid) / W) ** 2 * 100; px("#d8d8d8", x, top, 1, 24); for (let n = 0; n < 11; n++) px(n % 4 < 2 ? "#ffffff" : "#111111", x + 1 + n, top + Math.sin(t * 4 + i - n / 3) + n * 0.25, 1, Math.max(1, 7 - n * 0.6)); }
    px("#f2f2f2", 0, y - 12, W, 11); for (let x = 0; x < W; x += 12) px("#111111", x, y - 12, 6, 11);
    const sand = g.createLinearGradient(0, y, 0, y + 56); sand.addColorStop(0, "#f7f7f7"); sand.addColorStop(0.4, "#8a8a8a"); sand.addColorStop(1, "#0d0d0d"); g.fillStyle = sand; g.fillRect(0, y - 1, W, H);
    for (const s of [-1, 1]) { const from = mid + s * W * 0.46, to = mid + Math.sin(t * 0.9 + s) * 14 * Math.max(0, 1 - age / 5); g.fillStyle = `rgba(255,255,255,${0.16 * cam.party})`; g.beginPath(); g.moveTo(from - 2, 0); g.lineTo(from + 2, 0); g.lineTo(to + 26, y + 6); g.lineTo(to - 26, y + 6); g.fill(); }
    px("rgba(0,0,0,.35)", mid - 11, y - 1, 22, 2);
    for (let i = 0; i < 30; i++) { const fall = (t * (12 + rand(i) * 12) + rand(i + 9) * 300) % feet; px(i % 3 ? "#ffffff" : "#161616", rand(i + 20) * W + Math.sin(t * 2 + i) * 6, fall + down, 1, 4); }
  }
  function drain() { // Takes the colour out of everything drawn so far, Maxwell included
    g.save(); g.globalCompositeOperation = "saturation"; g.globalAlpha = cam.party; g.fillStyle = "#808080"; g.fillRect(0, 0, W, H); g.restore();
  }

  // Each surprise: what goes behind Maxwell, what goes beside him, and how he moves.
  const SHOWS = {
    summit: { behind: (t, age, mid, feet) => mountain(age, mid, feet), beside: summit, stand: (age, base, mid, feet) => climber(age, base, feet, mid), kicks: (age) => age < climb.at + climb.takes },
    sunburst: { behind: sunburst, stand: (age, base, mid) => [mid - 12, cam.diver] },
    arena: { behind: arena, beside: drain, stand: (age, base, mid) => [mid - 12, cam.diver] },
    clouds: {
      behind: (t, age, mid, feet) => { clouds(t, age, mid, feet); const y = feet - 4 + podAt(t, age); for (let i = 0; i < 9; i++) px(i % 2 ? "#fff3c4" : "#ffb347", mid - 36 - i * 2 - Math.random() * 3, y + 14 + (rand(i) - 0.5) * 6, 3, 2); put(ART.pod, mid - 34, y); },
      stand: (age, base, mid) => [mid - 12, cam.diver + (calm.matches ? 0 : podAt(performance.now() / 1000, age))],
    },
    ship: { behind: voyage, stand: (age, base, mid) => { const hop = smooth((age - BOARDS + 0.35) / 0.5), bob = Math.sin(performance.now() / 1000 * 1.5) * 1.5; return [mid - 12, cam.diver + (1 - hop) * 12 - Math.sin(hop * Math.PI) * 9 + bob]; }, kicks: (age) => age < BOARDS },
    dome: { behind: falseCreek, stand: (age, base, mid) => [mid - 8, cam.diver - (age > 2.4 ? Math.max(0, Math.sin(age * 6)) * 3 : 0)] },
  };

  function paint(t) {
    const since = state.landed ? t - state.landed.at : 9; // Seconds since the last landing, which jolts everything
    cam.kick = since < 1.2 && !calm.matches ? Math.exp(-5 * since) * Math.sin(since * 24) * (2 + state.landed.points * 0.05) : 0;
    // The sea is drawn on whole pixels, all moving together. The part of a pixel left over slides the canvas.
    const exact = cam.surface - cam.sunk * step() + cam.kick, surf = Math.round(exact);
    g.setTransform(1, 0, 0, 1, 0, 1);
    sea.style.transform = `translateY(${((exact - surf) * S).toFixed(2)}px)`;
    const deep = TOTAL * step();
    const at = (share) => surf + share * deep;

    if (surf > -4) {
      for (let y = 0; y < surf; y += 3) { g.fillStyle = rgb(ramp(SKY, y / surf)); g.fillRect(0, y, W, 3); }
      for (let i = 0; i < 40; i++) if (rand(i) * surf < surf * 0.45) px(i % 3 ? "#7fb2dd" : "#e8f1ff", rand(i + 50) * W, rand(i) * surf);
      glow(W * 0.84, surf * 0.24, 46, "255,236,180", 0.4);
      g.fillStyle = "#fff0c4"; g.beginPath(); g.arc(W * 0.84, surf * 0.24, 11, 0, 7); g.fill();
      g.fillStyle = "#e9cf8d"; g.fillRect(Math.round(W * 0.84) - 5, Math.round(surf * 0.24) - 3, 4, 3); g.fillRect(Math.round(W * 0.84) + 2, Math.round(surf * 0.24) + 3, 3, 3);
      for (let i = 0; i < 5; i++) put(ART.cloud, ((rand(i + 9) * (W + 140) + t * (2 + i)) % (W + 140)) - 70, surf * (0.08 + rand(i + 3) * 0.42));
      for (let x = -((W * 0.1) | 0); x < W; x += ART.mountains.width) put(ART.mountains, x, surf - 72);
    }

    for (let y = Math.max(0, Math.floor(surf)); y < H; y += 3) {
      const d = Math.max(0, (y - surf) / deep);
      g.fillStyle = rgb(ramp(WATER, Math.min(1, d))); g.fillRect(0, y, W, 3);
    }

    // Light shafts, strongest near the surface.
    const sun = Math.max(0, 1 - cam.sunk / (TOTAL * 0.42));
    if (sun > 0) {
      const top = Math.max(0, surf);
      for (let i = 0; i < 6; i++) {
        const x = W * (0.12 + i * 0.16) + Math.sin(t / 5 + i * 2) * 8, w = 8 + (i % 3) * 9;
        const shaft = g.createLinearGradient(0, top, 0, H);
        shaft.addColorStop(0, `rgba(150,225,255,${0.17 * sun})`); shaft.addColorStop(1, "rgba(150,225,255,0)");
        g.fillStyle = shaft; g.beginPath(); g.moveTo(x, top); g.lineTo(x + w, top);
        const lean = (x - W / 2) * 0.55; g.lineTo(x + w * 2.4 + lean, H); g.lineTo(x - w + lean, H); g.fill();
      }
    }

    // Trench walls close in as you go deeper. Two layers, the far one slower.
    for (const [layer, color, edge, speed, reach] of [[0, "#0d2a4e", "#143a66", 0.7, 1.35], [1, "#060f22", "#0d1f3d", 1, 1]]) {
      for (let y = Math.max(0, Math.floor(surf + 30)); y < H; y += 2) {
        const world = y - cam.surface + (cam.surface - surf) * speed;
        const d = Math.min(1, Math.max(0, (world - step() * 0.5) / deep));
        if (!d) continue;
        const row = Math.floor(world / 4);
        for (const side of [0, 1]) {
          const n = Math.sin(row * 0.11 + side * 9 + layer * 4) * 9 + Math.sin(row * 0.037 + side * 5) * 15 + rand(row + side * 999 + layer * 77) * 5;
          const w = Math.round((W * 0.04 + n * 0.5 + d * W * 0.12) * reach * Math.min(1, d * 5));
          if (w <= 0) continue;
          g.fillStyle = color; g.fillRect(side ? W - w : 0, y, w, 2);
          g.fillStyle = edge; g.fillRect(side ? W - w : w - 2, y, 2, 2);
        }
      }
    }

    for (let i = 0; i < 90; i++) {
      const y = (((rand(i) * H * 1.2 - cam.sunk * step() * (0.4 + rand(i + 7) * 0.6) + t * (1 + rand(i + 2) * 2)) % H) + H) % H;
      if (y > surf + 4) px(i % 6 ? "rgba(155,205,240,.35)" : "rgba(214,240,255,.8)", rand(i + 31) * W + Math.sin(t / 2 + i) * 2, y);
    }

    // Shoals drift past at every depth down to the dark.
    for (let i = 0; i < TOTAL * 9; i++) {
      const share = 0.012 + (i / (TOTAL * 9)) * 0.66, dir = i % 2 ? 1 : -1, span = W + 60;
      const x = ((((rand(i) * span + dir * t * (5 + rand(i + 4) * 7)) % span) + span) % span) - 30;
      put(ART.smallFish, x, at(share) + (rand(i + 8) - 0.5) * 60 + Math.sin(t + i) * 2, dir < 0);
    }

    SIGHTS.forEach((s, i) => {
      const x = W * s.x - s.art.width / 2 + (s.swim ? Math.sin(t / 7 + i) * Math.abs(s.swim) : 0);
      const y = at(s.at) + (s.bob ? Math.sin(t / 1.6 + i) * 6 : 0);
      if (y > H + 60 || y < -180) return;
      const flip = s.swim ? (Math.cos(t / 7 + i) < 0) === s.swim > 0 : false;
      if (s.glow) {
        const lx = s.lamp ? (flip ? s.art.width - s.lamp[0] : s.lamp[0]) : s.art.width / 2;
        glow(x + lx, y + (s.lamp ? s.lamp[1] : s.art.height * 0.35), s.lamp ? 34 : 12 + s.art.width * 0.6, s.glow, 0.3 + Math.sin(t * 2 + i) * 0.06);
      }
      put(s.frames ? s.frames[Math.floor(t * 4 + i) % s.frames.length] : s.art, x, y, flip);
      if (s.art === near || s.art === far) {
        // A rock ledge for the kelp to grow from.
        const color = s.art === near ? "#061226" : "#103358", foot = Math.round(y + s.art.height - 5), left = s.x < 0.5;
        const reach = (left ? x + s.art.width / 2 : W - x - s.art.width / 2) + 24;
        for (let r = 0; r < 26; r += 2) {
          const w = Math.round(reach * (1 - (r / 26) ** 2) - rand(r + i) * 5 - (r ? 0 : 7));
          if (w > 0) px(color, left ? 0 : W - w, foot + r, w, 2);
        }
      }
    });

    // Sea floor: presents at the end of a perfect dive, under a tree over the holidays.
    const floor = surf + deep + cam.floorGap;
    if (floor < H + 130) {
      for (let x = 0; x < W; x += 2) {
        const y = Math.round(floor + Math.sin(x / 23) * 4 + Math.sin(x / 9) * 2);
        px("#16365f", x, y, 2, 3); px("#0a1a34", x, y + 3, 2, H);
      }
      const tx = Math.round(W * (W < 200 ? 0.8 : 0.72)) - 44, ty = Math.round(floor - 98);
      glow(tx + 44, ty + 50, 84, "255,214,120", 0.26); put(ART.gifts, tx - 34, ty + 76);
      if (ART.season === "holidays") put(ART.tree, tx, ty);
      if (ART.season === "holidays") ART.treeLights.forEach(([x, y], i) => { const on = Math.floor(t * 1.6 + i) % 3; px(on ? ART.LIGHTS[i % 4] : "#24503f", tx + x, ty + y, 3, 3); if (on) glow(tx + x + 1, ty + y + 1, 7, "255,240,190", 0.35); });
      put(near, W * 0.08, floor - 118); put(near, W * 0.93 - 20, floor - 106);
    }

    // Boat, drawn behind the waterline.
    const mid = W / 2;
    if (surf > -30) {
      const bob = Math.round(Math.sin(t * 1.3) * 1.5), bx = Math.round(mid - 58), by = Math.round(surf - 64 + bob);
      put(ART.boat, bx, by);
      ART.boatLights.forEach(([x, y], i) => {
        const on = Math.floor(t * 2 + i) % 4 !== 0; px(on ? ART.LIGHTS[i % 4] : "#1b2b45", bx + x, by + y, 2, 3);
        if (on) glow(bx + x + 1, by + y + 1, 8, "255,230,180", 0.35);
      });
      for (let x = 0; x < W; x++) {
        const y = Math.round(surf + Math.sin(x / 9 + t * 1.6) * 1.6 + Math.sin(x / 23 - t) * 1.4);
        px("#c9f7ff", x, y); px("#5cc0e6", x, y + 1, 1, 2); px("rgba(35,110,165,.78)", x, y + 3, 1, 14);
      }
      // Snow in the cold months, petals in spring and leaves in autumn
      const drift = { holidays: ["#ffffff"], winter: ["#ffffff"], spring: ["#ffb9d2", "#ffdbe8"], autumn: ["#f08a35", "#d9552b", "#ffcf5a"] }[ART.season];
      if (drift) for (let i = 0; i < (drift.length > 1 ? 26 : 60); i++) {
        const y = (rand(i) * surf + t * (9 + rand(i + 5) * 9)) % Math.max(1, surf);
        px(drift[i % drift.length], (rand(i + 60) * W + Math.sin(t + i) * 5 + W) % W, y, i % 5 ? 1 : 2, i % 5 ? 1 : 2);
      }
    }

    // Falling fast: streaks of water rush past.
    if (cam.speed > 0.08) for (let i = 0; i < 34; i++) {
      const long = 4 + cam.speed * (10 + rand(i) * 26), y = H - ((rand(i + 5) * (H + 60) + cam.sunk * step() * (1.6 + rand(i + 9))) % (H + 60));
      g.globalAlpha = Math.min(0.5, cam.speed * 0.6) * (0.4 + rand(i + 2) * 0.6); px("#a9ecff", rand(i + 70) * W, y, 1, long); g.globalAlpha = 1;
    }

    // Maxwell.
    const swimming = state.mode !== "start", onPage = state.mode === "end";
    let dx = cam.x;
    let dy = cam.y + (swimming ? Math.sin(t * 1.3) * cam.bob : Math.round(Math.sin(t * 1.3) * 1.5)) + cam.kick + cam.speed * 9;
    cam.feet = dy + 29;
    const age = calm.matches ? 9 : t - state.partyAt, peak = Math.round(cam.diver + 29), party = cam.party > 0.01 ? SHOWS[state.party] : null;
    party?.behind(t, age, Math.round(mid), peak);
    if (party?.stand) { // Eases him into place, and back to swimming afterwards
      const base = [dx, dy], blend = state.party === "summit" ? 1 : cam.party;
      [dx, dy] = party.stand(age, base, Math.round(mid), peak).map((v, i) => Math.round(base[i] + (v - base[i]) * blend));
    }
    if (!party) flash.style.opacity = 0;
    if (swimming && !onPage) glow(dx + 11, dy + 14, 36, "120,220,255", 0.3);
    const kick = party?.stand ? party.kicks?.(age) && Math.floor(t * 7) % 2 : swimming && Math.floor(t * (Math.abs(cam.lean) > 1.5 ? 6 : 2.5)) % 2;
    if (since < 1.6 && !calm.matches) burst(since, dx + 12, dy + 16);
    const body = ART.diver[t % 4.3 < 0.16 ? 2 : (state.turn ? Math.floor(t * 12) % 2 : kick) ? 1 : 0];
    if (!swimming || party) put(body, dx, dy);
    party?.beside?.(t, age, Math.round(mid), peak, dx, dy);

    if (swimming && !onPage && !party?.stand && !calm.matches && Math.random() < (0.09 + cam.speed * 0.8) * cam.dt * 30) bubbles.push({ x: dx + 4 + Math.random() * 16, y: dy + 4, r: 1 + Math.random() * 1.6, w: Math.random() * 6 });
    g.lineWidth = 1; g.strokeStyle = "rgba(190,236,255,.85)";
    bubbles = bubbles.filter((b) => b.y > Math.max(-5, surf + 4));
    for (const b of bubbles) { b.y -= (0.7 + b.r * 0.2) * cam.dt * 30 + cam.rush * step(); g.beginPath(); g.arc(Math.round(b.x + Math.sin(t * 3 + b.w) * 2) + 0.5, Math.round(b.y) + 0.5, b.r, 0, 7); g.stroke(); }

    // Fill the spare rows from their neighbours.
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(sea, 0, 1, W, 1, 0, 0, W, 1); g.drawImage(sea, 0, H, W, 1, 0, H + 1, W, 1);

    drawMarks(exact);
    if (onPage) return drawStage(t, body);
    if (!swimming || party) return;
    // He goes on the sharp canvas, where he can glide, tilt and flip without jumping from pixel to pixel.
    m.save(); m.imageSmoothingEnabled = false;
    m.translate((dx + 12) * S, (dy + 15) * S);
    m.rotate(state.turn * Math.PI + (calm.matches ? 0 : (cam.lean + Math.sin(t * 1.1) * 1.7) * 0.06));
    m.drawImage(body, -12 * S, -15 * S, body.width * S, body.height * S);
    m.restore();
    if (state.fall !== null) state.follow?.((dx + 12) * S, (dy + 29) * S);
  }
  // On the results he floats in the page itself, so he scrolls with the words.
  function drawStage(t, body) {
    const c = state.stage, k = Math.min(3, S) * dpr, w = Math.round(36 * k), h = Math.round(44 * k);
    if (!c?.isConnected) return;
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; c.style.width = w / dpr + "px"; c.style.height = h / dpr + "px"; }
    const s = c.getContext("2d");
    s.setTransform(1, 0, 0, 1, 0, 0); s.clearRect(0, 0, w, h); s.imageSmoothingEnabled = false;
    s.translate(18 * k, (22 + Math.sin(t * 1.3) * 3) * k);
    s.rotate(calm.matches ? 0 : Math.sin(t * 1.1) * 0.1);
    s.drawImage(body, -12 * k, -15 * k, body.width * k, body.height * k);
  }
  // The landing: a ring, and a splash of the tier's colour that gets bigger with the points.
  function burst(since, x, y) {
    const { points, tier } = state.landed, color = GLOWS[tier], fade = Math.max(0, 1 - since / 1.6), out = 1 - Math.exp(-3.2 * since);
    glow(x, y, 40 + points * 0.7, color, 0.75 * Math.max(0, 1 - since / 0.7));
    g.lineWidth = 2;
    for (let i = 0; i < (points >= 60 ? 3 : 1); i++) { const s = since - i * 0.13; if (s <= 0 || s > 0.8) continue; g.strokeStyle = `rgba(${color},${0.85 * (1 - s / 0.8)})`; g.beginPath(); g.ellipse(x, y, 8 + s * (60 + points), 5 + s * (34 + points * 0.6), 0, 0, 7); g.stroke(); }
    for (let i = 0; i < 10 + points * 0.6; i++) {
      const a = rand(i + 3) * 6.283, d = out * (20 + rand(i + 8) * (30 + points * 0.7));
      px(i % 4 ? `rgba(${color},${fade})` : `rgba(255,255,255,${fade})`, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8 + since * since * 9, i % 3 ? 2 : 1, i % 3 ? 2 : 1);
    }
  }
  const GLOWS = { plankton: "143,163,196", schooler: "77,227,255", rare: "255,82,82", deepCut: "157,123,255", maxillion: "255,209,102" };

  function drawMarks(surf) {
    m.setTransform(dpr, 0, 0, dpr, 0, 0);
    m.clearRect(0, 0, vw, vh);
    if (state.mode === "start" || state.mode === "end") return;
    // 0 m sits level with the diver when the dive begins.
    const eye = (cam.diver + 14 + cam.kick) * S;
    const y0 = eye + (surf - cam.surface) * S;
    const metre = (step() * S) / 1000;
    const right = vw - 14;
    m.textBaseline = "middle"; m.font = `${vw < 600 ? 15 : 18}px VT323, monospace`;
    m.strokeStyle = m.fillStyle = "rgba(155,185,222,.75)"; m.lineWidth = 2;
    const end = Math.min(vh - 58, y0 + TOTAL * 1000 * metre);
    m.beginPath(); m.moveTo(right, Math.max(0, y0)); m.lineTo(right, end); m.stroke();
    m.textAlign = "right";
    for (let d = Math.max(0, Math.floor(-y0 / metre / 20) * 20); d <= TOTAL * 1000 && y0 + d * metre < vh - 58; d += 20) {
      const y = Math.round(y0 + d * metre), big = d % 100 === 0;
      m.fillRect(right - (big ? 15 : 7), y - 1, big ? 15 : 7, 2);
      if (big && Math.abs(y - eye) > 15) m.fillText(d + "m", right - 21, y);
    }
    drawGates(eye);
    m.fillStyle = "#ff5d8f"; m.fillText("YOU", right - 26, eye); m.fillRect(right - 22, eye - 1, 22, 2);
    m.beginPath(); m.moveTo(vw, eye - 7); m.lineTo(vw - 10, eye); m.lineTo(vw, eye + 7); m.fill();
    if (vw < 1240) return;
    m.font = "22px VT323, monospace"; m.fillStyle = "rgba(174,205,240,.9)";
    FACTS.forEach(([d, text], i) => {
      const y = y0 + d * metre;
      if (y < 110 || y > vh + 20) return;
      const left = i % 2 === 0;
      m.textAlign = left ? "left" : "right";
      const label = `${text}, ${d.toLocaleString("en-CA")}m`;
      // Faint while he floats in front of it
      const wide = m.measureText(label).width + 50, start = left ? 34 : vw - 76 - wide, him = cam.x * S;
      const apart = Math.max(start - him - 24 * S, him - start - wide, Math.abs(y - (cam.y + 14) * S) - 24 * S);
      m.globalAlpha = Math.max(0, Math.min(1, apart / 50));
      m.fillText(label, left ? 84 : vw - 124, y);
      m.fillRect(left ? 34 : vw - 116, y, 40, 2);
      m.globalAlpha = 1;
    });
  }

  // A line in the water for every tier below where this dive began. Each lights up as he passes it.
  function drawGates(eye) {
    const { gates } = state, now = performance.now() / 1000;
    if (!gates) return;
    const show = Math.min(1, (now - gates.at) / 0.35) * (gates.gone ? Math.max(0, 1 - (now - gates.gone) / 0.35) : 1);
    if (!show) return;
    const left = Math.max(20, vw / 2 - 330), right = Math.min(vw - 78, vw / 2 + 330);
    m.save();
    for (const gate of gates.list) {
      const y = Math.round(eye + ((gates.from + gate.points) / 100 - cam.sunk) * step() * S);
      if (y <= eye + 3) gate.lit ??= now;
      if (y < 74 || y > vh + 20) continue;
      const flash = gate.lit ? Math.max(0, 1 - (now - gate.lit) / 0.7) : 0;
      m.globalAlpha = show * (gate.lit ? 0.55 + flash * 0.45 : 0.6);
      m.fillStyle = `rgb(${GLOWS[gate.tier]})`;
      const thick = 2 + flash * 3;
      if (gate.lit) m.fillRect(left, y - thick / 2, right - left, thick);
      else for (let x = left; x < right; x += 12) m.fillRect(x, y - 1, 6, 2);
      if (flash) { m.globalAlpha *= flash * 0.3; m.fillRect(left, y - 9, right - left, 18); m.globalAlpha = show; }
      m.textAlign = "right"; m.fillText(`${gate.name.toUpperCase()} · ${gate.points}`, right, y - 12);
    }
    m.restore();
  }

  function frame(now) {
    const t = calm.matches ? 1.2 : now / 1000;
    const dt = Math.min(0.1, (now - last) / 1000 || 0.016);
    last = now;
    const to = targets();
    if (!cam.ready || calm.matches) Object.assign(cam, to, { sunk: state.fall ?? state.sunk, ready: true, rush: 0, speed: 0, x: W / 2 - 12, y: to.diver, lean: 0 }), (state.spot = [cam.x, cam.y]), (state.moveAt = now / 1000 + 1.5);
    else {
      const ease = 1 - Math.exp(-dt * 2.4), before = cam.sunk;
      for (const k of ["surface", "diver", "bob"]) cam[k] += (to[k] - cam[k]) * ease;
      const [x, y] = float(to, now / 1000), glide = 1 - Math.exp(-dt * (state.mode === "dive" ? 5 : 2.4));
      cam.lean += (Math.max(-3.5, Math.min(3.5, (x - cam.x) * 0.09)) - cam.lean) * (1 - Math.exp(-dt * 6));
      cam.x += (x - cam.x) * glide; cam.y += (y - cam.y) * glide;
      cam.sunk = state.fall ?? cam.sunk + (state.sunk - cam.sunk) * ease;
      cam.rush = Math.abs(cam.sunk - before); cam.dt = dt;
      cam.speed += (Math.min(1, state.fall === null ? 0 : cam.rush / dt * 2.4) - cam.speed) * (1 - Math.exp(-dt * 9));
    }
    const wanted = state.partyOn && state.mode === "reveal" ? 1 : 0;
    if (!wanted) state.partyOn = false;
    cam.party = calm.matches ? wanted : cam.party + (wanted - cam.party) * (1 - Math.exp(-dt * (wanted ? 3.2 : 6)));
    // The floor meets the flippers after a perfect dive.
    cam.floorGap = to.diver + 30 - cam.surface;
    paint(t);
    if (calm.matches) setTimeout(() => requestAnimationFrame(frame), 250);
    else requestAnimationFrame(frame);
  }

  addEventListener("resize", resize);
  resize();
  requestAnimationFrame(frame);

  return {
    mode(name) { state.mode = name; },
    stage(canvas) { state.stage = canvas; },
    // A dive: begin() sets out the tier lines, fall() is called every frame, land() ends it.
    begin(points, tiers, follow) { state.follow = follow; state.landed = null; state.fall = cam.sunk; state.gates = { from: points, at: performance.now() / 1000, list: tiers }; },
    // `turn` goes from 0, upright, to 1, head first. `follow` is told where his feet are, in step with the drawing.
    fall(sunk, turn) { state.fall = sunk; state.turn = turn; },
    land(points, tier) { const at = performance.now() / 1000; Object.assign(state, { fall: null, turn: 0, landed: { points, tier, at } }); if (state.gates) state.gates.gone = at; },
    feet() { return [(cam.x + 12) * S, cam.feet * S]; },
    room(box) { state.room = box.top; state.left = box.left; }, // Where the words are, so he stays out from behind them
    sink(sunk, animate) { state.sunk = sunk; if (!animate) { cam.ready = false; Object.assign(state, { fall: null, turn: 0, gates: null, landed: null }); } },
    party(name) { state.partyOn = !!name; if (name) { Object.assign(state, { party: name, partyAt: performance.now() / 1000 }); cam.party = 0; } },
    paint(now) { last = now - 100; cam.ready = false; frame(now); },
  };
})();
