/* Pixel art, drawn in code. Shapes are painted small, then every pixel is made
   fully solid or fully clear so the edges stay crisp when scaled up. */

window.MAXILLION_SPRITES = (() => {
  function sprite(w, h, draw) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d", { willReadFrequently: true });
    draw(g);
    const img = g.getImageData(0, 0, w, h);
    for (let i = 3; i < img.data.length; i += 4) img.data[i] = img.data[i] > 110 ? 255 : 0;
    g.putImageData(img, 0, 0);
    return c;
  }
  const rect = (g, color, ...boxes) => { g.fillStyle = color; for (const b of boxes) g.fillRect(...b); };
  const path = (g, color, d) => { g.fillStyle = color; g.fill(new Path2D(d)); };
  const line = (g, color, d, width = 1) => { g.strokeStyle = color; g.lineWidth = width; g.stroke(new Path2D(d)); };
  const oval = (g, color, x, y, rx, ry = rx) => { g.fillStyle = color; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };

  /* ---------- Maxwell ---------- */

  // Drawn from his Pike Place photo: round glasses (black frames), navy jacket, camera, thumbs up.
  const INK = {
    R: "#f0405f", r: "#b3213f", q: "#ff8ea2", W: "#ffffff", w: "#c9d6ea", K: "#1d1824", k: "#25243f",
    S: "#f8c9a0", s: "#dd9f77", P: "#ff9d94", E: "#5a3a28", M: "#a8484a", G: "#1d1824", L: "#ffe0c2",
    B: "#4d549c", b: "#363b78", T: "#c9b594", c: "#9fd8ee", N: "#6f9fe0",
  };
  const HEAD = [
    ".........RRRRR..........",
    ".......RRqRRRRRR........",
    "......RqqRRRRRRRRR......",
    ".....RqqRRRRRRRRRRR.....",
    ".....RqRRRRRRRRRrRRr....",
    "...WWWWWWWWWWWWWWWrrr...",
    "...WWWWWWWWWWWWWWWWWW...",
    "...wwwwwwwwwwwwwwwWWW...",
    "....KKKKKKKKKKKKKK.w....",
    "...KKKKKKKKKKKKKKKK.....",
    "...KKSKKKKSKKKKSKKK.....",
    "...KSGGGGSSSSGGGGSK.....",
    "..SSGLLLLGSSGLLLLGSS....",
    "..sGGLEELGGGGLEELGGs....",
    "..SSGLEELGSSGLEELGSS....",
    "...SSGGGGSSSSGGGGSS.....",
    "...SPPSSSSSSSSSSPPS.....",
    "....SSSSSMSSMSSSSS......",
    ".....sSSSSMMSSSSs.......",
    "......ssSSSSSSss........",
  ];
  const REST = [
    "......BBBBssBBBB........",
    ".....BBBkBBBBkTBB.S.....",
    "....BBbBkBBBBkTbBSSS....",
    "....SSbBBKKKKTBbBSS.....",
    "......BTBKccKBBB........",
    "......TBBBBBBBBB........",
    ".....NNNNN..NNNNN.......",
    ".....NNNNN..NNNNN.......",
    "....WWWWWW..WWWWWW......",
  ];
  const KICK = [
    "......BBBBssBBBB........",
    "..SSBBBBkBBBBkTBBBSS....",
    "..SSBBBbkBBBBkTbBBSS....",
    ".......bBKKKKTb.........",
    "......BTBKccKBBB........",
    "......TBBBBBBBBB........",
    "......NNNNNNNNNN........",
    "......NNNNNNNNNN........",
    ".....WWWWW.WWWWW........",
  ];
  const BLINK = HEAD.map((row, i) => (i === 13 ? row.replaceAll("E", "L") : row));
  const pixels = (rows, ink = INK) => sprite(rows[0].length, rows.length, (g) => {
    rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ink[ch]) rect(g, ink[ch], [x, y, 1, 1]); }));
  });
  // Resting, kicking, blinking.
  const diver = [pixels([...HEAD, ...REST]), pixels([...HEAD, ...KICK]), pixels([...BLINK, ...REST])];

  /* ---------- The surface ---------- */

  const LIGHTS = ["#ffcf5a", "#ff5d8f", "#4de3ff", "#7dffb0"];
  const boatLights = [[8, 47], [20, 50], [32, 51], [44, 50], [56, 47], [68, 50], [80, 51], [92, 50], [104, 48], [116, 44]];
  const boat = sprite(132, 84, (g) => {
    rect(g, "#0b1526", [104, 4, 2, 34]); path(g, "#ff5d8f", "M88 5h16v10H88l4-5z");
    path(g, "#1d5a4c", "M12 40l8-13h-4l7-11h-3l5-9 5 9h-3l7 11h-4l8 13z"); path(g, "#2f8f6b", "M12 40l8-13h-4l7-11h-3l5-9v33z");
    rect(g, "#ffcf5a", [24, 4, 3, 3], [21, 25, 2, 2], [29, 34, 2, 2]); rect(g, "#ff5d8f", [27, 18, 2, 2], [17, 34, 2, 2]);
    rect(g, "#c9d6ea", [72, 19, 34, 22]); rect(g, "#e8f1ff", [72, 19, 24, 22]); rect(g, "#ffd97a", [77, 24, 7, 8], [88, 24, 7, 8]); rect(g, "#8d6a1c", [80, 24, 1, 8], [91, 24, 1, 8]);
    rect(g, "#7c2440", [69, 14, 40, 5]); rect(g, "#ffffff", [69, 12, 40, 3], [73, 11, 14, 2]);
    rect(g, "#ff5d8f", [110, 24, 8, 17]); rect(g, "#ffffff", [110, 28, 8, 4]);
    path(g, "#14284a", "M2 42h126l-9 24q-3 8-12 8H22q-9 0-12-8z"); path(g, "#0b1526", "M72 60h49l-3 7q-3 7-11 7H22q-8 0-11-7z");
    rect(g, "#e8f1ff", [1, 40, 128, 3]); rect(g, "#a93157", [5, 53, 118, 3]);
    line(g, "#050a14", "M3 44q13 12 26 6t27-4 26 4 26 0 18-7", 1);
  });
  const mountains = sprite(420, 80, (g) => {
    path(g, "#3c6ea3", "M0 80V48l34-20 22 14 38-36 32 28 26-14 40 30 34-24 22 18 46-42 38 34 30-18 36 28 22-14v48z");
    path(g, "#e8f1ff", "M94 6l20 18-8-1-5 6-7-7-7 9-5-5-7 5zM248 4l22 20-9-1-6 7-7-8-8 8-4-5-7 4zM34 28l12 8-7 1-5 5-6-6-8 2z");
    path(g, "#1f4676", "M0 80V60q30-16 60-6t60-8 64 10 60-12 62 10 58-10 56 12v24z");
    path(g, "#14305a", "M0 80V70q40-10 90-4t100-4 110 4 120-2v16z");
    rect(g, "#ffd97a", [30, 66, 1, 1], [38, 67, 1, 1], [76, 65, 1, 1], [84, 68, 1, 1], [150, 66, 1, 1], [161, 68, 1, 1], [226, 65, 1, 1], [240, 67, 1, 1], [312, 66, 1, 1], [330, 68, 1, 1], [380, 67, 1, 1]);
  });
  const cloud = sprite(64, 20, (g) => {
    rect(g, "#9fc6e6", [4, 11, 56, 6], [14, 5, 30, 8]); rect(g, "#dcecff", [4, 9, 52, 5], [14, 4, 26, 6], [20, 1, 14, 4], [42, 6, 9, 4]);
  });

  /* ---------- On the way down ---------- */

  const kelp = (color, h) => sprite(44, h, (g) => {
    let x = 22;
    for (let y = h; y > 6; y -= 4) {
      const lean = Math.round(Math.sin(y / 17) * 3);
      rect(g, color, [x + lean, y - 4, 3, 5]);
      const reach = Math.min(17, 5 + (h - Math.abs(y - h * 0.62)) / 9);
      if (y % 12 < 4) path(g, color, `M${x + lean} ${y}l${-reach} -7 0 -4 3 2 ${reach} 6z`);
      else if (y % 12 < 8) path(g, color, `M${x + lean + 2} ${y}l${reach} -8 0 -4 -3 2 ${-reach} 7z`);
    }
    path(g, color, "M21 10l3-10 3 10z");
  });
  const smallFish = sprite(12, 5, (g) => rect(g, "#071225", [0, 0, 1, 5], [1, 1, 1, 3], [2, 2, 2, 1], [4, 1, 6, 3], [5, 0, 4, 5], [10, 2, 2, 1]));
  const shark = sprite(84, 34, (g) => {
    path(g, "#081a33", "M0 6l12 9q22-9 40-7l4-8 7 9q15 3 21 11-9 7-26 7l-9 7-3-7q-22 0-34-7L0 31l5-13z");
    rect(g, "#4de3ff", [72, 15, 2, 2]); path(g, "#0f2c50", "M50 24q16 0 28-3-8 5-22 5z"); line(g, "#0f2c50", "M58 14v7M61 14v7M64 15v6", 1);
  });
  // A cartoon jellyfish: a see-through pink dome with magenta spots. Four frames of wiggle.
  const jelly = [0, 1, 2, 3].map((frame) => {
    const c = sprite(44, 58, (g) => {
      const arms = (color, w) => [11, 18, 25, 32].forEach((x, k) => {
        for (let y = 28; y < 56 - (k % 3 ? 0 : 5); y++) rect(g, color, [x + Math.round(Math.sin(y / 3.6 - frame * Math.PI / 2 + k) * 2) - (w > 2 ? 1 : 0), y, w, 1]);
      });
      arms("#cf4b92", 4); arms("#ff9bcf", 2);
      const dome = "M3 25Q3 3 22 3T41 25Q41 32 34 32H10Q3 32 3 25z";
      path(g, "#cf4b92", dome); path(g, "#ff9bcf", "M5 25Q5 5 22 5T39 25Q39 30 33 30H11Q5 30 5 25z"); path(g, "#ffb9de", "M7 23Q8 7 22 7q7 0 11 4-17-1-22 15-4 1-4-3z");
      oval(g, "#d8458f", 27, 11, 4.4, 3.2); oval(g, "#d8458f", 14, 15, 3.4, 3); oval(g, "#d8458f", 23, 22, 4.6, 3.6); oval(g, "#d8458f", 34, 21, 2.8, 3.4); oval(g, "#d8458f", 11, 25, 2.4, 2);
      rect(g, "#ffffff", [13, 8, 5, 1], [10, 10, 3, 1], [9, 11, 1, 2]);
    });
    const g = c.getContext("2d"), img = g.getImageData(0, 0, c.width, c.height);
    for (let i = 3; i < img.data.length; i += 4) if (img.data[i]) img.data[i] = 218;
    g.putImageData(img, 0, 0);
    return c;
  });  const whale = sprite(170, 70, (g) => {
    path(g, "#173e6b", "M6 38Q14 12 58 9t82 20q12-2 18-14l11-6q-2 11-9 17 7 5 9 15-13-2-20-9-22 25-82 27Q12 61 6 38z");
    path(g, "#255a91", "M12 30Q26 13 60 12t74 17q-40-9-74-6t-48 7z"); path(g, "#8fb9dd", "M8 43q34 8 76 3-8 12-30 12-36 0-46-15z");
    line(g, "#4f7dab", "M12 48q30 7 66 2M20 52q24 6 50 1", 1); rect(g, "#050a14", [30, 36, 3, 3]); rect(g, "#ffffff", [30, 36, 1, 1]);
    path(g, "#0f2c50", "M62 48q-1 14 16 19 1-10-5-20z");
    path(g, "#ff3f63", "M88 11q8 24-3 47l-9 1q10-26 3-49z"); rect(g, "#ffffff", [82, 18, 8, 3], [84, 28, 8, 3], [83, 38, 8, 3], [80, 48, 8, 3]); path(g, "#c22548", "M78 57l9-1 2 13-9 1z");
  });
  const squid = sprite(56, 118, (g) => {
    line(g, "#8a2f55", "M18 60q-16 16-7 32t-5 24M24 62q-7 20-1 34t-4 20M31 62q7 20 1 34t5 20M38 60q15 16 7 32t6 24", 3.2);
    line(g, "#c94f7c", "M27 62q2 24-1 50", 2.4);
    path(g, "#8a2f55", "M28 0L12 24 4 32l10 2q-1 16 5 28h18q6-12 5-28l10-2-8-8z"); path(g, "#c94f7c", "M28 2L15 26q-2 20 5 34h6z");
    oval(g, "#ffe9b0", 19, 54, 4); oval(g, "#ffe9b0", 37, 54, 4); rect(g, "#050a14", [18, 53, 3, 3], [36, 53, 3, 3]);
  });
  const angler = sprite(86, 60, (g) => {
    line(g, "#3a5f8c", "M46 18Q36 2 18 8t-6 10", 1.6);
    path(g, "#10284a", "M16 38Q18 14 46 14q18 0 24 11l14-9q-3 9-2 15 0 8 3 17l-15-8Q62 56 44 56 18 56 16 38z"); path(g, "#1c4272", "M24 26q10-10 26-9 12 2 17 9-24-5-43 0z");
    path(g, "#050a14", "M14 37q16 4 34 0-6 14-22 14-11-3-12-14z");
    path(g, "#e8f1ff", "M15 37h33l-2 1-2 6-3-5-3 6-3-6-3 7-3-7-3 6-3-6-3 5zM20 48l2-5 3 7 2-5 3 6 2-5 3 5 3-6 2 3-9 6z");
    oval(g, "#e8f1ff", 38, 25, 4.6); rect(g, "#050a14", [35, 24, 3, 3]); rect(g, "#a93157", [9, 18, 6, 3]); oval(g, "#ff5d8f", 12, 25, 5.4); rect(g, "#ffffff", [9, 22, 2, 2]);
  });
  const wreck = sprite(190, 76, (g) => {
    path(g, "#0c1f3a", "M0 34l14-6h150l26-14-12 38q-3 24-14 24H20Q6 76 0 34z"); path(g, "#15325a", "M14 28h150l26-14-4 12-24 12H4l-2-4z");
    rect(g, "#0c1f3a", [44, 14, 76, 14], [58, 2, 10, 14], [82, 0, 10, 16], [106, 4, 10, 12]); rect(g, "#a93157", [58, 4, 10, 3], [82, 2, 10, 3], [106, 6, 10, 3]);
    rect(g, "#ffd97a", [50, 19, 3, 3], [66, 19, 3, 3], [98, 19, 3, 3], [36, 44, 3, 3], [84, 44, 3, 3], [132, 44, 3, 3]); rect(g, "#050a14", [58, 19, 3, 3], [76, 19, 3, 3], [52, 44, 3, 3], [68, 44, 3, 3], [100, 44, 3, 3], [116, 44, 3, 3]);
  });
  const treeLights = [[42, 26], [34, 38], [51, 42], [27, 56], [44, 58], [60, 60], [21, 76], [38, 80], [55, 78], [68, 82]];
  const tree = sprite(88, 104, (g) => {
    rect(g, "#4a2f2b", [40, 86, 9, 16]);
    path(g, "#1c6650", "M44 10L64 38h-7l15 24h-8l17 27H7l17-27h-8l15-24h-7z"); path(g, "#2f9a72", "M44 10L24 38h7L16 62h8L7 89h30L44 62z");
    path(g, "#ffcf5a", "M44 0l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z"); rect(g, "#fff0b8", [43, 5, 2, 8]);
  });
  const gifts = sprite(70, 30, (g) => {
    rect(g, "#a93157", [2, 8, 28, 22]); rect(g, "#ff5d8f", [2, 8, 20, 22]); rect(g, "#ffcf5a", [12, 8, 5, 22]); path(g, "#ffcf5a", "M14 8Q3-2 4 5t10 3q10 4 10-3T14 8z");
    rect(g, "#1597bd", [38, 14, 24, 16]); rect(g, "#4de3ff", [38, 14, 17, 16]); rect(g, "#ffffff", [38, 20, 24, 3], [47, 14, 3, 16]);
  });

  /* ---------- Surprises ---------- */

  // A dark edge, so something stands out from what is behind it.
  const outlined = (color, art) => {
    const c = document.createElement("canvas"), g = c.getContext("2d");
    c.width = art.width + 2; c.height = art.height + 2;
    for (const [x, y] of [[0, 1], [2, 1], [1, 0], [1, 2]]) g.drawImage(art, x, y);
    g.globalCompositeOperation = "source-in"; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = "source-over"; g.drawImage(art, 1, 1);
    return c;
  };
  // The Odyssey: a black-hulled Greek ship. Its deck is at y = 50, and there is room to stand at x = 84.
  const ship = sprite(142, 66, (g) => {
    rect(g, "#5a3a24", [46, 2, 3, 48]); rect(g, "#7b5333", [46, 2, 1, 48]); rect(g, "#5a3a24", [16, 6, 62, 2]);
    path(g, "#cdb78c", "M18 8h58q6 16-2 32H21q-7-16-3-32z"); path(g, "#efe2c0", "M18 8h48q5 16-2 32H21q-7-16-3-32z");
    path(g, "#a8392f", "M17 14q-2 4-2 8h63q0-4-1-8zM16 29q0 4 2 7h59q1-3 2-7z"); // Sail stripes
    line(g, "#3a271a", "M47 3L8 48M48 3l72 44", 1);
    path(g, "#1b1620", "M4 32q-6 4 0 8 2 14 14 24h92q14-4 20-14l12-2-10-4q-2-8-8-10 2 8-2 12-52 6-104 2-10-4-9-12 3-6 5-4z");
    path(g, "#2f2733", "M10 48q50 7 108 0l-1 4q-54 6-105 0z"); rect(g, "#c98a3b", [14, 57, 96, 1]);
    oval(g, "#efe2c0", 118, 53, 4, 2.6); rect(g, "#1b1620", [118, 52, 2, 3]); // The painted eye on the bow
  });

  // Science World in Vancouver, as itself and dressed up as a soccer ball, as it was for the World Cup.
  const dome = [false, true].map((ball) => {
    const D = 60, c = document.createElement("canvas"), g = c.getContext("2d"); c.width = c.height = D;
    const img = g.createImageData(D, D), P = 1.618, SPOTS = [[0, 1, P], [0, 1, -P], [0, -1, P], [0, -1, -P], [1, P, 0], [1, -P, 0], [-1, P, 0], [-1, -P, 0], [P, 0, 1], [P, 0, -1], [-P, 0, 1], [-P, 0, -1]].map((p) => p.map((n) => n / 1.902));
    for (let py = 0; py < D; py++) for (let x = 0; x < D; x++) {
      const u = (x + 0.5) / (D / 2) - 1, v = (py + 0.5) / (D / 2) - 1, rr = u * u + v * v;
      if (rr > 1) continue;
      const z = Math.sqrt(1 - rr), a = Math.atan2(u, z) * 3.2, b = Math.asin(v) * 3.4, light = 0.62 + 0.42 * Math.max(0, z * 0.7 - u * 0.35 - v * 0.45);
      const cell = (n) => n - Math.floor(n), edge = Math.min(cell(a + b / 2), cell(b), cell(a - b / 2)) < 0.13;
      const facet = 0.9 + 0.1 * Math.sin(Math.floor(a + b / 2) * 5 + Math.floor(b) * 3 + Math.floor(a - b / 2) * 7);
      let color = [196, 208, 222];
      if (ball) {
        const near = SPOTS.map(([a1, b1, c1], i) => [a1 * (u * 0.94 + z * 0.34) + b1 * v + c1 * (z * 0.94 - u * 0.34), i]).sort((m, n) => n[0] - m[0]);
        const paint = [[208, 40, 54], [22, 128, 78], [34, 78, 178]][[0, 1, 2, 2, 1, 0, 2, 0, 2, 1, 0, 1][near[0][1]]]; // Red, green and blue for the three host countries
        color = near[0][0] > 0.93 ? paint : near[0][0] - near[1][0] < 0.035 ? [120, 134, 170] : [250, 250, 252];
      }
      const k = light * (ball ? 0.97 + facet * 0.03 : facet) * (edge ? (ball ? 0.9 : 0.72) : 1);
      img.data.set([...color.map((n) => Math.min(255, n * k)), 255], (py * D + x) * 4);
    }
    g.putImageData(img, 0, 0);
    return c;
  });
  // A stubby little spaceship, flat on top so there is room to ride it.
  const pod = outlined("#0c2417", sprite(66, 28, (g) => {
    path(g, "#c8562f", "M8 8L1 1h9l9 7zM14 20l-8 7h10l9-6z"); path(g, "#f08a35", "M6 13Q8 4 24 4h20q16 1 20 10-6 9-22 9H22Q8 23 6 13z"); path(g, "#ffb765", "M11 9q4-4 13-4h20q9 0 14 5-24-3-47-1z");
    oval(g, "#7a3a24", 46, 13, 5.4, 5); oval(g, "#bff5ff", 46, 13, 4, 3.6); oval(g, "#7a3a24", 32, 14, 3.4, 3.2); oval(g, "#bff5ff", 32, 14, 2.2, 2); rect(g, "#fff3e0", [14, 17, 30, 2]); rect(g, "#56657d", [2, 10, 5, 8]);
  }));
  // The building under it: white and red panels on one side, dark glass with the sign on the other.
  const scienceWorld = sprite(78, 24, (g) => {
    rect(g, "#e9edf3", [0, 7, 42, 17]); rect(g, "#c3ccd9", [0, 7, 42, 1], [0, 15, 42, 1]);
    for (let i = 0; i < 7; i++) rect(g, "#cf3140", [i * 6 + (i % 2), 8, 3, 7]);
    for (let i = 0; i < 8; i++) rect(g, "#ffdf97", [2 + i * 5, 17, 3, 5]);
    rect(g, "#f4f6fa", [40, 0, 38, 24]); rect(g, "#1c2740", [42, 2, 34, 15]); rect(g, "#31456b", [42, 2, 34, 1]);
    const FONT = { S: "011100010001110", C: "011100100100011", I: "111010010010111", E: "111100110100111", N: "110101101101101", W: "101101101111101", O: "010101101101010", R: "110101110101101", L: "100100100100111", D: "110101101101110" };
    [["SCIENCE", 45, 4], ["WORLD", 49, 10]].forEach(([word, x, y]) => [...word].forEach((c, i) => [...FONT[c]].forEach((on, n) => { if (on === "1") rect(g, "#ffffff", [x + i * 4 + (n % 3), y + Math.floor(n / 3), 1, 1]); })));
    rect(g, "#ffdf97", [43, 18, 6, 6], [51, 18, 6, 6], [59, 18, 6, 6], [67, 18, 8, 6]);
  });
  const trophy = sprite(15, 16, (g) => {
    line(g, "#93a4bd", "M4 2H1q0 6 4 6M11 2h3q0 6-4 6", 1.4);
    path(g, "#c3cfe0", "M3 0h9q0 9-3 10v2h2v2H4v-2h2v-2Q3 9 3 0z"); rect(g, "#ffffff", [4, 1, 2, 6]); rect(g, "#93a4bd", [10, 1, 1, 6]); rect(g, "#1b3a6b", [3, 13, 9, 3]); rect(g, "#ffd166", [6, 14, 3, 1]);
  });

  /* ---------- One small creature per tier ---------- */

  const tiers = {
    plankton: sprite(22, 22, (g) => {
      line(g, "#6b7fa3", "M6 7L2 2M16 7l4-5M5 12H0M17 12h5M7 16l-4 5M15 16l4 5", 1.4);
      oval(g, "#6b7fa3", 11, 11.5, 6, 6.6); oval(g, "#8fa3c4", 10.5, 10.5, 5, 5.4); rect(g, "#dbe5f5", [7, 7, 3, 1]);
      rect(g, "#050a14", [8, 11, 2, 2], [13, 11, 2, 2]);
    }),
    // A clownfish in glasses.
    tooClever: sprite(34, 22, (g) => {
      path(g, "#c96f1c", "M23 11l9-8-1 8 1 8z"); path(g, "#c96f1c", "M11 5l6-5 5 6zM13 17l4 5 4-6z");
      oval(g, "#c96f1c", 14, 11.5, 12, 7); oval(g, "#ff9f43", 13.5, 10.8, 11, 5.8);
      rect(g, "#ffffff", [15, 5, 3, 13], [23, 7, 2, 8]); rect(g, "#050a14", [4, 7, 5, 5], [10, 7, 5, 5], [9, 9, 1, 1]);
      rect(g, "#ffffff", [5, 8, 3, 3], [11, 8, 3, 3]); rect(g, "#050a14", [5, 9, 2, 2], [11, 9, 2, 2], [6, 14, 4, 1]);
    }),
    schooler: sprite(32, 20, (g) => {
      path(g, "#1597bd", "M21 10l10-7-2 7 2 7z"); path(g, "#1597bd", "M11 4l5-4 4 5zM12 15l4 5 4-6z");
      oval(g, "#1597bd", 13, 10, 11.5, 6.2); oval(g, "#4de3ff", 12.5, 9.4, 10.5, 5); rect(g, "#c9f7ff", [9, 5, 8, 1], [15, 8, 1, 5], [18, 8, 1, 4]);
      rect(g, "#ffffff", [5, 7, 3, 3]); rect(g, "#050a14", [5, 8, 2, 2]);
    }),
    // A red squid.
    rare: sprite(28, 36, (g) => {
      line(g, "#b52f37", "M9 21q-6 6-3 13M12 22q-3 6-1 13M16 22q3 6 1 13M19 21q6 6 3 13", 2.2);
      path(g, "#b52f37", "M14 0l9 9 4 3-5 1v9q-8 4-16 0v-9l-5-1 4-3z"); path(g, "#ff5252", "M14 1l7 9v11q-7 3-13 0V10z"); rect(g, "#ffb0b0", [10, 7, 2, 4]);
      rect(g, "#ffffff", [9, 15, 3, 3], [16, 15, 3, 3]); rect(g, "#050a14", [10, 16, 2, 2], [17, 16, 2, 2]);
    }),
    // A purple anglerfish with its lamp lit.
    deepCut: sprite(40, 32, (g) => {
      line(g, "#7657cf", "M22 9Q18 0 9 3T5 8", 1.6); oval(g, "#fff0b8", 5, 10, 3.4); rect(g, "#ffffff", [4, 8, 2, 2]);
      path(g, "#6a4bc4", "M28 19l11-8-2 9 2 9z"); oval(g, "#6a4bc4", 19, 20, 13, 10.5); oval(g, "#9d7bff", 19, 18.5, 11.5, 8.4); rect(g, "#d3c4ff", [16, 11, 7, 1]);
      path(g, "#050a14", "M6 21h14q-1 7-7 7t-7-7z"); path(g, "#ffffff", "M7 21h12l-1 3-2-2-2 3-2-3-2 3-1-2z"); rect(g, "#ffffff", [18, 14, 4, 4]); rect(g, "#050a14", [18, 15, 2, 3]);
    }),
    // The golden one.
    maxillion: sprite(38, 34, (g) => {
      path(g, "#fff0b8", "M9 6l4 4 5-7 5 7 4-4-1 8H10z"); rect(g, "#ff5d8f", [17, 10, 2, 2]);
      line(g, "#c29a2e", "M10 25l-4 6M15 28l-3 6M20 29l-1 5M26 28l3 5", 1.6); line(g, "#ffe39a", "M8 19Q2 16 1 8M10 17Q6 11 7 7", 1.2);
      path(g, "#c29a2e", "M6 20q3-7 14-7 13 0 15 9 1 6-4 10l-5 2 2-5q-2 1-8 1-12-1-14-10z"); path(g, "#ffd166", "M8 19q3-5 12-5 12 1 13 8-11-5-25-3z");
      line(g, "#94731c", "M19 15v13M24 16v12M29 18v9", 1); rect(g, "#ffffff", [10, 18, 3, 3]); rect(g, "#050a14", [10, 19, 2, 2]);
    }),
  };

  return { diver, ship, dome, scienceWorld, pod, trophy, boat, boatLights, mountains, cloud, kelp, smallFish, shark, jelly, whale, squid, angler, wreck, tree, treeLights, gifts, tiers, LIGHTS };
})();
