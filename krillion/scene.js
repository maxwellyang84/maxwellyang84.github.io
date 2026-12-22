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
  const state = { mode: "start", sunk: 0, tier: null, tierAt: 0 };
  const cam = { ready: false, surface: 0, diver: 0, sunk: 0 };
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
  const pink = ART.jelly("#ff9ec0", "#c94f7c");
  const cyan = ART.jelly("#a8f3ff", "#2f9dc4");

  // x is a share of the width, at is a share of the full depth.
  const SIGHTS = [
    { art: far, x: 0.2, at: 0.045 }, { art: near, x: 0.05, at: 0.06 }, { art: far, x: 0.9, at: 0.05 }, { art: near, x: 0.97, at: 0.075 },
    { art: ART.shark, x: 0.2, at: 0.17, swim: 26 },
    { art: near, x: 0.1, at: 0.22 }, { art: far, x: 0.86, at: 0.21 },
    { art: pink, x: 0.84, at: 0.27, bob: 1, glow: "255,120,170" }, { art: cyan, x: 0.14, at: 0.32, bob: 1, glow: "77,227,255" }, { art: pink, x: 0.27, at: 0.36, bob: 1, glow: "255,120,170" },
    { art: ART.whale, x: 0.72, at: 0.44, swim: -30 },
    { art: ART.squid, x: 0.16, at: 0.57, bob: 1, glow: "201,79,124" }, { art: cyan, x: 0.88, at: 0.6, bob: 1, glow: "77,227,255" },
    { art: ART.wreck, x: 0.76, at: 0.7 },
    { art: ART.angler, x: 0.2, at: 0.8, swim: -14, glow: "255,93,143", lamp: [12, 25] },
    { art: pink, x: 0.86, at: 0.87, bob: 1, glow: "255,120,170" },
  ];

  const FACTS = [
    [200, "the sunlight zone ends"], [332, "deepest scuba dive ever"], [1000, "the midnight zone"], [1231, "Grouse Mountain, upside down"],
    [2181, "Whistler Mountain, upside down"], [2992, "deepest whale dive on record"], [3800, "the Titanic rests here"], [4000, "the abyssal zone"],
    [5959, "Mount Logan, upside down"], [6000, "the hadal zone"], [TOTAL * 1000, "the sea floor"],
  ].filter(([d], i, all) => d <= TOTAL * 1000 && (i === all.length - 1 || d < TOTAL * 1000 - 60));

  function resize() {
    vw = innerWidth; vh = innerHeight; dpr = Math.min(2, devicePixelRatio || 1);
    S = Math.max(2, Math.min(5, Math.round(Math.min(vw / 230, vh / 300))));
    W = sea.width = Math.ceil(vw / S); H = sea.height = Math.ceil(vh / S);
    marks.width = vw * dpr; marks.height = vh * dpr;
    cam.ready = false;
  }

  const step = () => H * 0.85;
  const targets = () => {
    const line = H * (vw < 760 ? 0.45 : 0.5);
    if (state.mode === "start") return { surface: line, diver: line - 52 };
    return { surface: H * 0.17, diver: Math.max(H * 0.23, 34) };
  };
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

  function paint(t) {
    const surf = cam.surface - cam.sunk * step();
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
        const world = y - cam.surface + cam.sunk * step() * speed;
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
        glow(x + lx, y + (s.lamp ? s.lamp[1] : s.art.height * 0.35), s.lamp ? 34 : 46, s.glow, 0.3 + Math.sin(t * 2 + i) * 0.06);
      }
      put(s.art, x, y, flip);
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

    // Sea floor: the tree at the end of a perfect dive.
    const floor = surf + deep + cam.floorGap;
    if (floor < H + 130) {
      for (let x = 0; x < W; x += 2) {
        const y = Math.round(floor + Math.sin(x / 23) * 4 + Math.sin(x / 9) * 2);
        px("#16365f", x, y, 2, 3); px("#0a1a34", x, y + 3, 2, H);
      }
      const tx = Math.round(W * (W < 200 ? 0.8 : 0.72)) - 44, ty = Math.round(floor - 98);
      glow(tx + 44, ty + 50, 84, "255,214,120", 0.26); put(ART.tree, tx, ty); put(ART.gifts, tx - 34, ty + 76);
      ART.treeLights.forEach(([x, y], i) => { const on = Math.floor(t * 1.6 + i) % 3; px(on ? ART.LIGHTS[i % 4] : "#24503f", tx + x, ty + y, 3, 3); if (on) glow(tx + x + 1, ty + y + 1, 7, "255,240,190", 0.35); });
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
      for (let i = 0; i < 60; i++) {
        const y = (rand(i) * surf + t * (9 + rand(i + 5) * 9)) % Math.max(1, surf);
        px("#ffffff", (rand(i + 60) * W + Math.sin(t + i) * 5 + W) % W, y, i % 5 ? 1 : 2, i % 5 ? 1 : 2);
      }
    }

    // Maxwell.
    const swimming = state.mode !== "start";
    const dx = Math.round(mid - 12 + (swimming ? Math.sin(t / 1.7) * 3 : 0));
    const dy = Math.round(cam.diver + (swimming ? Math.sin(t * 1.3) * 3 : Math.round(Math.sin(t * 1.3) * 1.5)));
    if (swimming) glow(dx + 11, dy + 14, 36, "120,220,255", 0.3);
    if (state.tier && state.mode === "reveal") {
      const age = calm.matches ? 2 : t - state.tierAt, art = ART.tiers[state.tier], a = Math.min(1, age / 0.7);
      const orbit = (1 - a) ** 2 * W * 0.6;
      const tx = mid + 24 + orbit, ty = dy + 14 - art.height / 2 + Math.sin(t * 2) * 4;
      glow(tx + art.width / 2, ty + art.height / 2, 30, GLOWS[state.tier], 0.5); put(art, tx, ty);
    }
    put(ART.diver[t % 4.3 < 0.16 ? 2 : swimming && Math.floor(t * 2.5) % 2 ? 1 : 0], dx, dy);

    if (swimming && !calm.matches && Math.random() < 0.09 + Math.min(0.6, cam.rush * 2)) bubbles.push({ x: dx + 4 + Math.random() * 16, y: dy + 4, r: 1 + Math.random() * 1.6, w: Math.random() * 6 });
    g.lineWidth = 1; g.strokeStyle = "rgba(190,236,255,.85)";
    bubbles = bubbles.filter((b) => b.y > Math.max(-5, surf + 4));
    for (const b of bubbles) { b.y -= 0.7 + b.r * 0.2 + cam.rush * 60; g.beginPath(); g.arc(Math.round(b.x + Math.sin(t * 3 + b.w) * 2) + 0.5, Math.round(b.y) + 0.5, b.r, 0, 7); g.stroke(); }

    drawMarks(surf);
  }
  const GLOWS = { plankton: "143,163,196", tooClever: "255,159,67", schooler: "77,227,255", rare: "255,82,82", deepCut: "157,123,255", maxillion: "255,209,102" };

  function drawMarks(surf) {
    m.setTransform(dpr, 0, 0, dpr, 0, 0);
    m.clearRect(0, 0, vw, vh);
    if (state.mode === "start") return;
    // 0 m sits level with the diver when the dive begins.
    const eye = (targets().diver + 14) * S;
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
    m.fillStyle = "#ff5d8f"; m.fillText("YOU", right - 26, eye); m.fillRect(right - 22, eye - 1, 22, 2);
    m.beginPath(); m.moveTo(vw, eye - 7); m.lineTo(vw - 10, eye); m.lineTo(vw, eye + 7); m.fill();
    if (vw < (state.mode === "reveal" ? 900 : 1240)) return;
    m.font = "22px VT323, monospace"; m.fillStyle = "rgba(174,205,240,.9)";
    FACTS.forEach(([d, text], i) => {
      const y = y0 + d * metre;
      if (y < 110 || y > vh + 20) return;
      const left = i % 2 === 0;
      m.textAlign = left ? "left" : "right";
      const label = `${text}, ${d.toLocaleString("en-CA")}m`;
      m.fillText(label, left ? 84 : vw - 124, y);
      m.fillRect(left ? 34 : vw - 116, y, 40, 2);
    });
  }

  function frame(now) {
    const t = calm.matches ? 1.2 : now / 1000;
    const dt = Math.min(0.1, (now - last) / 1000 || 0.016);
    if (!calm.matches && now - last < 30) return requestAnimationFrame(frame);
    last = now;
    const to = targets();
    if (!cam.ready || calm.matches) Object.assign(cam, to, { sunk: state.sunk, ready: true, rush: 0 });
    else {
      const ease = 1 - Math.exp(-dt * 2.4), before = cam.sunk;
      for (const k of ["surface", "diver"]) cam[k] += (to[k] - cam[k]) * ease;
      cam.sunk += (state.sunk - cam.sunk) * ease;
      cam.rush = Math.abs(cam.sunk - before);
    }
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
    sink(sunk, animate) { state.sunk = sunk; if (!animate) cam.ready = false; },
    tier(name) { state.tier = ART.tiers[name] ? name : null; state.tierAt = performance.now() / 1000; },
    paint(now) { last = now - 100; cam.ready = false; frame(now); },
  };
})();
