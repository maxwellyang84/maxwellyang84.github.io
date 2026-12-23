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

  /* ---------- The time of year ---------- */

  // Add ?now=2027-07-01T21:30 to the address to see the site at another time.
  const asked = new Date(new URLSearchParams(location.search).get("now") ?? NaN);
  const now = () => (isNaN(asked) ? new Date() : asked);
  const month = now().getMonth();
  const season = month === 11 || (month === 0 && now().getDate() < 6) ? "holidays"
    : month < 2 ? "winter" : month < 5 ? "spring" : month < 8 ? "summer" : "autumn";

  /* ---------- Maxwell ---------- */

  // Drawn from his Pike Place photo: round glasses (black frames), navy jacket, camera, thumbs up.
  const INK = {
    R: "#f0405f", r: "#b3213f", q: "#ff8ea2", W: "#ffffff", w: "#c9d6ea", K: "#1d1824", k: "#25243f",
    S: "#f8c9a0", s: "#dd9f77", P: "#ff9d94", E: "#5a3a28", M: "#a8484a", G: "#1d1824", L: "#ffe0c2",
    B: "#4d549c", b: "#363b78", T: "#c9b594", c: "#9fd8ee", N: "#6f9fe0",
    U: "#1f6fb5", u: "#17568f", V: "#35a873", v: "#23804f", Y: "#f2b632", y: "#c98a1c", O: "#d9822b", o: "#a4541b",
  };
  const HAIR = [
    "........................",
    "........................",
    "........KKKKKK..........",
    "......KKkKKKKKKK........",
    ".....KkkKKKKKKKKK.......",
    "....KKkKKKKKKKKKKK......",
    "...KKKKKKKKKKKKKKKK.....",
    "...KKKKKKKKKKKKKKKK.....",
    "...KKKKKKKKKKKKKKKK.....",
  ];
  // What he wears on his head. Over the holidays it is the Santa hat drawn below.
  const HATS = {
    winter: [ // A knitted hat
      "........WWWW............",
      "........WWww............",
      ".......UUUUUUU..........",
      ".....UUuUUuUUuUU........",
      "....UUuUUuUUuUUuUU......",
      "...VVVVVVVVVVVVVVVV.....",
      "...VvVvVvVvVvVvVvVv.....",
      "...VVVVVVVVVVVVVVVV.....",
      "...KKKKKKKKKKKKKKKK.....",
    ],
    spring: HAIR,
    summer: [ // A cap
      "........................",
      "........................",
      ".......YYYYYYYY.........",
      ".....YYYYYYyYYYYY.......",
      "....YYYYYYYyYYYYYY......",
      "...YYYYYYYYyYYYYYYY.....",
      "...YYYYYYYYYYYYYYYYYYY..",
      "...KKKKKKKyyyyyyyyyyyy..",
      "...KKKKKKKKKKKKKKKK.....",
    ],
    autumn: HAIR,
  };
  const SCARF = ["......OOoOOOoOOO........", ".....BooOooOooOBTB.S...."];
  const dress = (rows) => rows.map((row, i) => HATS[season]?.[i] ?? (season === "autumn" ? SCARF[i - 20] : null) ?? row);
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
  const diver = [pixels(dress([...HEAD, ...REST])), pixels(dress([...HEAD, ...KICK])), pixels(dress([...BLINK, ...REST]))];

  /* ---------- The surface ---------- */

  const LIGHTS = ["#ffcf5a", "#ff5d8f", "#4de3ff", "#7dffb0"];
  const boatLights = [[8, 47], [20, 50], [32, 51], [44, 50], [56, 47], [68, 50], [80, 51], [92, 50], [104, 48], [116, 44]];
  const boat = sprite(132, 84, (g) => {
    rect(g, "#0b1526", [104, 4, 2, 34]); path(g, "#ff5d8f", "M88 5h16v10H88l4-5z");
    if (season !== "holidays") { // A parasol, where the Christmas tree goes
      rect(g, "#c9d6ea", [23, 14, 2, 27]); path(g, "#ff5d8f", "M4 22Q8 8 24 7T44 22z"); path(g, "#ffffff", "M12 22Q14 9 24 7 21 12 20 22zM28 22Q27 12 24 7 34 9 36 22z"); rect(g, "#a93157", [4, 21, 40, 2]);
    } else {
    path(g, "#1d5a4c", "M12 40l8-13h-4l7-11h-3l5-9 5 9h-3l7 11h-4l8 13z"); path(g, "#2f8f6b", "M12 40l8-13h-4l7-11h-3l5-9v33z");
    rect(g, "#ffcf5a", [24, 4, 3, 3], [21, 25, 2, 2], [29, 34, 2, 2]); rect(g, "#ff5d8f", [27, 18, 2, 2], [17, 34, 2, 2]);
    }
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
  // A small cartoon jellyfish: a see-through pink dome with magenta spots. Four frames of wiggle.
  const jelly = [0, 1, 2, 3].map((frame) => {
    const c = sprite(20, 27, (g) => {
      [4, 9, 14].forEach((x, k) => {
        for (let y = 13; y < (k === 1 ? 26 : 23); y++) rect(g, y % 5 ? "#e873b1" : "#cf4b92", [x + Math.round(Math.sin(y / 2.4 - frame * Math.PI / 2 + k)), y, 2, 1]);
      });
      path(g, "#cf4b92", "M1 11Q1 1 10 1T19 11Q19 15 16 15H4Q1 15 1 11z"); path(g, "#ff9bcf", "M2 11Q2 2 10 2T18 11Q18 14 15 14H5Q2 14 2 11z");
      rect(g, "#d8458f", [11, 4, 3, 2], [6, 7, 2, 2], [10, 10, 3, 2], [15, 9, 2, 2], [4, 11, 2, 1]); rect(g, "#ffffff", [6, 4, 2, 1], [5, 5, 1, 1]);
    });
    const g = c.getContext("2d"), img = g.getImageData(0, 0, c.width, c.height);
    for (let i = 3; i < img.data.length; i += 4) if (img.data[i]) img.data[i] = 195;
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

  /* ---------- One small shape per tier, in the tier's own colour ---------- */

  const fish = ["..###...#", ".#####.##", "#########", ".#####.##", "..###...#"];
  const school = Array.from({ length: 14 }, () => Array(17).fill("."));
  [[2, 0], [8, 4], [0, 9]].forEach(([x, y]) => fish.forEach((row, j) => [...row].forEach((c, i) => { if (c === "#") school[y + j][x + i] = c; })));
  const MARKS = {
    plankton: ["....###......", "...#...#.....", "..#.#...#....", "..#.....#....", "..#.....#.##.", "...#...#.#..#", "....###..#..#", "..........##.", ".##..........", "#..#.........", "#..#.........", ".##.........."],
    schooler: school.map((row) => row.join("")),
    rare: ["......#......", ".....###.....", "....#####....", "...#######...", "..#########..", "....#####....", "....#####....", "....#####....", "....#####....", ".....###.....", "....#####....", "...#.#.#.#...", "..#..#.#..#..", "..#.#...#.#..", "...#.#.#.#...", "..#..#.#..#..", "..+..+.+..+.."],
    deepCut: ["....#####....", "..#########..", ".###########.", ".###########.", "#############", "#############", "##.##.#.##.##", ".#..#.#.#..#.", "..#.#..#.#..#", "..#..#.#..#..", ".#..#..#.#...", ".#..+.+..+...", "..+......+..."],
    maxillion: [".......#.......", ".......#.......", "......###......", "......###......", "###############", ".#############.", "..###########..", "...#########...", "....#######....", "....#######....", "...####.####...", "...###...###...", "..##.......##..", "..#.........#.."],
  };
  function mark(tier) {
    const rows = MARKS[tier];
    if (!rows) return "";
    const squares = rows.flatMap((row, y) => [...row.matchAll(/#+|\++/g)].map((run) => `M${run.index} ${y}h${run[0].length}v1h-${run[0].length}z`)).join("");
    return `<svg class="mark" viewBox="0 0 ${rows[0].length} ${rows.length}" style="aspect-ratio:${rows[0].length}/${rows.length}" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="${squares}"/></svg>`;
  }
  return { now, season, diver, ship, dome, scienceWorld, pod, trophy, boat, boatLights, mountains, cloud, kelp, smallFish, shark, jelly, whale, squid, angler, wreck, tree, treeLights, gifts, mark, LIGHTS };
})();
