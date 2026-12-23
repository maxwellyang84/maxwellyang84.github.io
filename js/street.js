/* The rainy street on the homepage. It is drawn once, small, in code; then a slice of it
   is copied to the page each frame and scaled up. Walking right goes back in time. */
{
  const W = 1780;     // length of the street
  const H = 150;      // height of the view
  const G = 116;      // where the ground starts
  const PIER = 1602;  // where the street meets the water
  const EDGE = 1656;  // end of the pier
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const make = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };
  let seed = 11; // Fixed, so the same windows are lit on every visit.
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  /* ---------- Drawing the street ---------- */

  const [world, g] = make(W, G);
  const r = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const GLYPH = { S: "111100111001111", T: "111010010010010", R: "110101110101101", I: "111010010010111", P: "111101111100100", E: "111100111100111", G: "111100101101111", N: "10011101101110011001", A: "111101111101101", F: "111100111100100", U: "101101101101111", L: "100100100100111", M: "1000111011101011000110001", H: "101101111101101", O: "111101101101111", C: "111100100100111", " ": "000000000000000" };
  const wide = (ch) => GLYPH[ch].length / 5; // Every letter is five pixels tall
  const write = (t, x, y, c, s = 1) => { for (const ch of t) { [...GLYPH[ch]].forEach((b, n) => b === "1" && r(c, x + n % wide(ch) * s, y + Math.floor(n / wide(ch)) * s, s, s)); x += (wide(ch) + 1) * s; } };
  const fir = (x, h) => {
    r("#3a2f2c", x - 1, G - 6, 3, 6);
    for (let i = 0; i < h; i++) { const w = 1 + Math.floor((i % 9) * .55 + i * .17); r("#2f5146", x - w, G - 5 - h + i, w * 2 + 1, 1); r("#3f6a59", x - w, G - 5 - h + i, w, 1); }
  };
  const lamp = (x) => {
    r("#2a3237", x, G - 46, 2, 46); r("#2a3237", x, G - 47, 12, 2); r("#fff1c4", x + 8, G - 45, 5, 2);
    for (let i = 0; i < 43; i++) { g.fillStyle = `rgba(255,226,150,${.2 - i * .0042})`; g.fillRect(x + 8 - i * .3, G - 43 + i, 5 + i * .6, 1); }
  };
  const pane = (x, y, on, w = 8, h = 7) => { r(on ? "#ffdf9a" : "#7f97a8", x, y, w, h); r(on ? "#f0b965" : "#6b8394", x, y + h - 2, w, 2); };

  // A real logo, on a small signboard if it has a board colour. Its soft edges are what keep it readable at this size.
  const sign = (src, x, y, w, h, board, edge) => {
    if (board) { r(edge, x, y, w + 8, h + 5); r(board, x, y, w + 8, h + 4); }
    const at = g.getTransform(), img = new Image();
    img.onload = () => {
      const [c, cg] = make(w, h);
      cg.imageSmoothingQuality = "high"; cg.drawImage(img, 0, 0, w, h);
      const px = cg.getImageData(0, 0, w, h);
      for (let i = 3; i < px.data.length; i += 4) px.data[i] = board ? (px.data[i] - 75) * 1.9 : (px.data[i] - 30) * 1.7; // Firmer edges, still a little soft
      cg.putImageData(px, 0, 0);
      g.save(); g.setTransform(at); g.drawImage(c, x + 4, y + 2); g.restore();
    };
    img.src = src;
  };
  const palm = (x, h) => {
    const top = G - h;
    for (let i = 0; i < h; i++) r(i % 4 ? "#8a7358" : "#6d5a45", x + Math.round(i / h * i / h * 3), G - 1 - i, 2, 1);
    for (const side of [-1, 1]) [[1, 0, .1], [.85, 4, .1], [.5, 6, .12], [.75, -2, .16]].forEach(([out, lift, fall], n) => {
      for (let i = 0; i < 12; i++) r(n % 2 ? "#3a6347" : "#557f57", Math.round(x + 3 + side * i * out), Math.round(top - lift * Math.min(1, i / 4) + i * i * fall), 2, 2 + Math.floor(i / 5));
    });
  };

  // A sign gantry at the start of each part of the street
  const gate = (text, x) => {
    const w = [...text].reduce((sum, ch) => sum + (wide(ch) + 1) * 2, 8);
    for (const p of [x + 3, x + w - 6]) { r("#59656b", p, 15, 3, G - 15); r("#7d898e", p, 15, 1, G - 15); r("#454f54", p - 1, G - 4, 5, 4); }
    r("#eef2ee", x, 19, w, 18); r("#24654a", x + 1, 20, w - 2, 16); write(text, x + 5, 23, "#ffffff", 2);
  };
  gate("FULL TIME", 4); gate("INTERNSHIPS", 322); gate("SCHOOL", 826);

  g.translate(50, 0);

  // Stripe, after its headquarters at Oyster Point: a white grid on columns, a dark atrium,
  // and a glass tower with a leaning frame
  palm(22, 50); palm(44, 64);
  const glass = (x, y, w, h, on) => { // Lit rooms have a ceiling light and desks; dark ones reflect the sky
    r(on ? "#ffdc95" : "#84a7ba", x, y, w, h);
    if (on) { r("#fff1c9", x, y + 1, w, 1); r("#edbb6d", x, y + h - 3, w, 3); }
    else for (let i = 0; i < h; i++) for (let j = 0; j < w; j++) if ((x + j + y + i) % 17 < 5) r("#a3c1ce", x + j, y + i, 1, 1);
    r(on ? "#c9955a" : "#5f8195", x, y, w, 1);
  };
  const louvre = (x, y, w, h) => { r("#98a2a6", x, y, w, h); for (let i = 1; i < w; i += 3) r("#88939a", x + i, y + 1, 1, h - 1); r("#b4bcbf", x, y, w, 1); };
  const shrub = (x, w) => { r("#3f6a4a", x, G - 6, w, 4); r("#3f6a4a", x + 1, G - 8, w - 3, 2); r("#5d8a5b", x + 1, G - 7, 3, 2); r("#5d8a5b", x + w - 5, G - 6, 3, 1); r("#8b857a", x - 1, G - 3, w + 2, 3); r("#a8a297", x - 1, G - 3, w + 2, 1); };
  const person = (x, y, c) => { r("#3b2f2a", x, y, 2, 2); r(c, x, y + 2, 2, 4); };
  louvre(68, 31, 45, 4); louvre(136, 16, 30, 5);

  // The white grid, two storeys to a frame
  r("#eef1f1", 62, 35, 57, 58);
  ["00110", "11100", "00011", "11110"].forEach((lights, floor) => {
    const y = 38 + floor * 13 + (floor > 1 ? 2 : 0);
    [...lights].forEach((on, bay) => { const x = 64 + bay * 11; glass(x, y, 9, 12, on === "1"); r(on === "1" ? "#d6a562" : "#6c8fa3", x + 4, y + 1, 1, 11); });
  });
  for (let bay = 0; bay < 5; bay++) for (const y of [50, 78]) r("#7d929e", 64 + bay * 11, y, 9, 1);
  for (let i = 0; i < 6; i++) r("#cdd5d8", 63 + i * 11, 38, 1, 53);
  r("#ffffff", 62, 35, 57, 1); r("#cdd5d8", 62, 64, 57, 1); r("#b9c3c8", 62, 92, 57, 1);
  person(88, 44, "#5a6f9c"); person(67, 57, "#a8584a"); person(101, 72, "#5f7d56"); person(78, 85, "#6b5b8c");

  // The lobby behind its columns, violet at one end
  r("#ffdf9a", 62, 93, 57, 23); r("#5a4a3c", 62, 93, 57, 3); for (let x = 63; x < 98; x += 3) r("#8a6a48", x, 94, 2, 2);
  r("#c4905a", 64, 99, 13, 14); for (let x = 65; x < 77; x += 3) r("#a87545", x, 99, 1, 14);
  r("#b9a5f5", 98, 96, 21, 20); r("#d8ccff", 98, 96, 21, 4); r("#8f78dc", 98, 112, 21, 4); r("#dba765", 62, 113, 36, 3);
  for (const x of [82, 90]) { r("#5a4a3c", x, 96, 1, 3); r("#fffbe6", x - 1, 99, 3, 2); }
  r("#7a5a3c", 81, 108, 12, 6); r("#9a7550", 80, 107, 14, 1); person(86, 101, "#4a5f8c"); person(104, 108, "#4b3f78"); person(113, 107, "#6a4b6e");
  for (const x of [62, 79, 97, 117]) { r("#f6f8f8", x, 93, 2, 23); r("#c5ced2", x + 1, 93, 1, 23); }
  shrub(66, 11); shrub(101, 13);

  // The atrium, with the stairs that run up the middle of the building
  r("#343941", 119, 39, 13, 77); r("#4c525c", 119, 39, 13, 1); r("#ffd98f", 121, 42, 9, 56); r("#fff1c9", 121, 42, 9, 2);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) { const x = i % 2 ? 128 - j : 122 + j, y = 96 - i * 12 - j; r("#e2b878", x, y - 3, 1, 1); r("#a06f42", x, y, 1, 2); } // Stairs, one flight to a floor
  for (let y = 49; y < 98; y += 12) r("#c08f56", 121, y, 9, 1);
  r("#ffe9b8", 121, 101, 9, 15); r("#343941", 125, 101, 1, 15);

  // The glass tower and its leaning frame
  r("#6a8da1", 131, 22, 27, 72);
  ["00000", "00110", "00000", "11111", "11100", "00000", "11111", "00111"].forEach((lights, floor) => {
    [...lights].forEach((on, col) => glass(132 + col * 5, 22 + floor * 9, 5, 8, on === "1"));
  });
  for (let col = 1; col < 5; col++) for (let y = 23; y < 94; y++) { g.fillStyle = "rgba(70,90,104,.28)"; g.fillRect(131 + col * 5, y, 1, 1); }
  person(141, 51, "#5a6f9c"); person(136, 78, "#a8584a"); person(149, 78, "#5f7d56");
  const lean = (y) => Math.round(158 - (y - 22) / 11);
  for (let y = 22; y < 94; y++) { r("#8e939d", lean(y), y, 172 - lean(y), 1); r("#b9bdc5", lean(y), y, 1, 1); }
  r("#70757f", 170, 22, 2, 72);
  [26, 49, 72].forEach((top, n) => {
    for (let y = top; y < top + 19; y++) { const on = n > 0; r(y === top ? "#565b65" : on ? (y > top + 15 ? "#edbb6d" : "#ffdc95") : y < top + 7 ? "#a3c1ce" : "#84a7ba", lean(y) + 3, y, 168 - lean(y) - 3, 1); }
    r("#8e939d", 163, top, 1, 19); r("#b9bdc5", lean(top + 19) + 2, top + 19, 167 - lean(top + 19), 1);
  });
  r("#ffffff", 131, 21, 41, 1);

  // Its stone base, with a cafe
  r("#c3a288", 131, 94, 41, 22); for (let row = 0; row < 5; row++) for (let i = 0; i < 6; i++) r("#b3917a", 131 + i * 8 + (row % 2) * 4 - (i === 5 && row % 2 ? 4 : 0), 97 + row * 4, 1, 4);
  for (let y = 100; y < G; y += 4) r("#b3917a", 131, y, 41, 1); r("#f6f8f8", 131, 94, 41, 2); r("#b9c3c8", 131, 96, 41, 1);
  r("#4a4f58", 133, 99, 17, 17); r("#ffdc95", 134, 100, 15, 15); r("#fff1c9", 134, 100, 15, 2); r("#edbb6d", 134, 111, 15, 4); r("#4a4f58", 141, 100, 1, 15); person(137, 106, "#a8584a");
  r("#4a4f58", 158, 101, 9, 15); r("#84a7ba", 159, 102, 7, 14); r("#a3c1ce", 159, 102, 7, 4); r("#4a4f58", 162, 102, 1, 14);

  sign("images/stripe.svg", 71, 13, 31, 13, "#635bff", "#4a43cf");
  // A billboard of a payment form, made of Elements
  r("#2a3237", 189, 96, 3, 20); r("#2a3237", 225, 96, 3, 20); r("#2a3237", 180, 45, 57, 53); r("#f7f9fa", 182, 47, 53, 49);
  r("#1fd36b", 186, 51, 21, 8); r("#0d5b30", 190, 54, 13, 2); r("#14181a", 210, 51, 21, 8); r("#ffffff", 214, 54, 13, 2);
  [[186, 63, 45], [186, 73, 21], [210, 73, 21]].forEach(([x, y, w]) => { r("#b3bfc6", x, y, w, 8); r("#ffffff", x + 1, y + 1, w - 2, 6); r("#8d9aa3", x + 3, y + 3, Math.min(14, w - 8), 2); });
  r("#2b5fc0", 217, 65, 5, 4); r("#e0483e", 224, 65, 3, 4); r("#f0a72e", 227, 65, 2, 4);
  r("#635bff", 186, 85, 45, 8); r("#ffffff", 202, 88, 13, 2);
  lamp(248);

  g.translate(120, 0);

  // Toronto: the CN Tower, a smaller office and a streetcar
  for (let y = 40; y < G; y++) { const w = 3 + Math.floor((y - 40) / 17); r("#a7aeae", 300 - w, y, w * 2, 1); r("#c3c9c8", 300 - w, y, Math.ceil(w / 2), 1); r("#858d8e", 300 + Math.floor(w / 2), y, Math.ceil(w / 2), 1); }
  r("#c3c9c8", 299, 2, 1, 14); r("#c3c9c8", 298, 14, 4, 18); r("#d0453b", 299, 2, 1, 3);
  r("#d9dddb", 293, 30, 14, 3); r("#5d6a70", 290, 33, 20, 3); r("#ffdf9a", 291, 34, 18, 1); r("#d9dddb", 289, 36, 22, 3); r("#a7aeae", 291, 39, 18, 2); r("#858d8e", 294, 41, 12, 2);
  r("#6b5a56", 332, 48, 82, 68); r("#7d6a65", 332, 48, 4, 68); r("#574843", 406, 48, 8, 68); r("#453835", 330, 45, 86, 4);
  for (let y = 0; y < 3; y++) for (let x = 0; x < 6; x++) { const on = rnd() > .35; if (y === 2 && (x === 2 || x === 3)) continue; pane(341 + x * 11, 52 + y * 12, on, 7, 8); r("#8e7a74", 340 + x * 11, 60 + y * 12, 9, 1); }
  r("#453835", 359, 37, 2, 8); r("#453835", 385, 37, 2, 8); sign("images/stripe.svg", 353, 20, 31, 13, "#635bff", "#4a43cf");
  // The office was inside a Hudson's Bay building, so the B from its old logo and its blanket stripes are over the door
  sign("images/the-bay.png", 358, 72, 22, 20);
  r("#f3e9d2", 350, 95, 46, 4); r("#cfc3a8", 350, 98, 46, 1);
  ["#2f7a4f", "#c8372d", "#e9b93a", "#2f3f7a"].forEach((c, i) => r(c, 363 + i * 6, 95, 3, 4));
  r("#ffe9b8", 356, 99, 34, 17); r("#6b5a56", 372, 98, 2, 18); r("#d59c56", 356, 113, 34, 3);
  r("#c23a32", 258, 94, 66, 18); r("#93291f", 258, 107, 66, 5); r("#eef2ee", 258, 104, 66, 2); r("#93291f", 260, 91, 62, 3); r("#2a3237", 290, 84, 1, 7); r("#2a3237", 284, 83, 13, 1);
  for (let i = 0; i < 6; i++) r("#ffe6a8", 262 + i * 10, 96, 7, 6); r("#ffe9b8", 321, 106, 3, 2); r("#1b1f22", 266, 112, 10, 4); r("#1b1f22", 306, 112, 10, 4);
  fir(432, 48); fir(448, 34);

  // Visier was done from home, so its sign is on the roof. He opens the door, and the front fades away once he is in.
  fir(484, 40);
  g.translate(-28, 0);
  fir(541, 62);
  r("#2a3237", 574, 32, 2, 10); r("#2a3237", 598, 32, 2, 10); sign("images/visier.svg", 563, 20, 40, 9, "#fdf8f3", "#c9c2ba");
  for (let i = 0; i < 20; i++) { r(i % 4 ? "#4a5560" : "#3d4751", 566 - i * 1.3, 41 + i, 42 + i * 2.6, 1); }
  r("#8b5444", 611, 38, 7, 15); r("#a86a57", 611, 38, 2, 15); r("#5d3329", 610, 37, 9, 2);
  r("#2f3840", 542, 60, 90, 2); r("#7f9bab", 546, 62, 82, 54); for (let y = 65; y < G; y += 4) r("#718c9c", 546, y, 82, 1);
  r("#eef2ee", 546, 62, 2, 54); r("#eef2ee", 626, 62, 2, 54);
  r("#eef2ee", 549, 76, 28, 40); r("#b5483c", 551, 78, 24, 38); r("#923629", 554, 97, 18, 16); r("#ffdf9a", 554, 81, 18, 12); r("#923629", 562, 81, 2, 12); r("#f0c75e", 571, 96, 2, 2);
  r("#eef2ee", 582, 74, 36, 26); r("#ffdf9a", 584, 76, 32, 22); r("#d8e2e6", 584, 76, 7, 22); r("#d8e2e6", 609, 76, 7, 22); r("#eef2ee", 599, 76, 2, 22); r("#ffffff", 580, 99, 40, 2);
  r("#6b4c3a", 584, 101, 32, 4); for (let i = 0; i < 5; i++) { r("#4f8a5b", 585 + i * 6, 99, 5, 3); r(["#e8697f", "#f0c75e", "#ffffff"][i % 3], 587 + i * 6, 98, 2, 2); }
  g.translate(28, 0);
  fir(618, 44); lamp(636);
  g.translate(470, 0);

  // greenEats, the corner grocery
  r("#8b5444", 252, 62, 96, 54); r("#774437", 340, 62, 8, 54); for (let y = 0; y < 18; y++) for (let x = 0; x < 12; x++) if (rnd() > .72) r("#9c6352", 253 + x * 7 + (y % 2) * 3, 63 + y * 3, 5, 2);
  r("#5d3329", 250, 59, 100, 4); r("#17211b", 262, 65, 76, 11); write("GREEN", 280, 68, "#5fcf86"); write("EATS", 304, 68, "#ffffff");
  r("#ffe6a8", 262, 88, 46, 20); r("#4a2f28", 316, 88, 18, 28); r("#ffdf9a", 319, 91, 12, 14);
  ["#d2503f", "#e9a23b", "#7db356", "#e3d06a", "#b34a62"].forEach((c, i) => { r("#7a5a3a", 258 + i * 11, 108, 10, 8); r(c, 259 + i * 11, 105, 8, 4); r("#a98357", 258 + i * 11, 111, 10, 1); });
  for (let i = 0; i < 3; i++) r("#8a6a45", 268 + i * 14, 95, 8, 1); for (let i = 0; i < 5; i++) r(["#d2503f", "#7db356", "#e9a23b"][i % 3], 266 + i * 8, 91, 4, 4);
  for (let i = 0; i < 12; i++) { r(i % 2 ? "#eef2ee" : "#3f8f5f", 256 + i * 7, 79, 7, 7); r(i % 2 ? "#c9d2cd" : "#2f7049", 257 + i * 7, 86, 5, 2); }
  fir(372, 34); lamp(396);

  // The parking course
  const car = (x, c, d) => { r(d, x, G - 8, 34, 6); r(c, x + 1, G - 10, 32, 4); r(c, x + 7, G - 16, 19, 7); r("#9fb6bf", x + 9, G - 15, 7, 5); r("#9fb6bf", x + 18, G - 15, 6, 5); r("#1b1f22", x + 5, G - 5, 6, 5); r("#1b1f22", x + 24, G - 5, 6, 5); r("#eef2ee", x + 13, G - 6, 8, 3); r("#444455", x + 14, G - 5, 6, 1); };
  fir(424, 40); fir(440, 26); fir(556, 46); fir(540, 28);
  for (let i = 0; i < 23; i++) r("#5d6b70", 424 + i * 6, G - 22, 1, 22); r("#5d6b70", 424, G - 22, 133, 1); r("#5d6b70", 424, G - 12, 133, 1);
  car(438, "#a9473f", "#83342e"); car(520, "#4f7d9c", "#3a617b");
  r("#dfe5e2", 416, G - 40, 2, 40); r("#2f5f9c", 410, G - 52, 14, 14); write("P", 414, G - 50, "#ffffff", 2);
  r("#e3c95a", 483, G - 8, 18, 6); r("#c3a83f", 483, G - 4, 18, 2); r("#1b1f22", 484, G - 3, 5, 3); r("#1b1f22", 495, G - 3, 5, 3); r("#2a3237", 491, G - 16, 2, 8); r("#2a3237", 488, G - 20, 8, 5); r("#7be0ff", 494, G - 19, 2, 3);
  lamp(582);

  // The workshop with its door up, and Hedwig inside
  r("#7f8b8c", 612, 54, 116, 62); for (let i = 0; i < 29; i++) r("#737f80", 612 + i * 4, 54, 1, 62); r("#535d5f", 608, 50, 124, 5); r("#657072", 720, 54, 8, 62);
  r("#2b2622", 636, 70, 68, 46); r("#4f4437", 636, 70, 68, 30); r("#9aa5a6", 636, 70, 68, 5); r("#838e8f", 636, 73, 68, 1); r("#fff1c4", 652, 77, 36, 2);
  for (let i = 0; i < 6; i++) r(["#c65a48", "#d8d8cf", "#e0b04c"][i % 3], 640 + i * 4, 84, 2, 7); r("#7a6246", 638, 91, 26, 2); r("#3a332c", 636, 112, 68, 4);
  r("#a77f55", 662, 96, 30, 16); r("#8d6843", 654, 102, 8, 10); r("#c3986a", 662, 96, 30, 1); r("#d24a3f", 660, 94, 9, 2); r("#d24a3f", 685, 94, 9, 2); for (let i = 0; i < 6; i++) r("#4d3823", 665 + i * 5, 108, 2, 1);
  r("#6b4c2e", 670, 100, 2, 6); r("#6b4c2e", 674, 100, 2, 6); r("#6b4c2e", 670, 103, 6, 1); r("#6b4c2e", 678, 103, 8, 1);
  r("#8f999a", 675, 80, 2, 15); r("#8f999a", 681, 80, 2, 15); r("#c9d6d8", 670, 83, 14, 7); r("#2a3237", 684, 84, 4, 4); r("#e0b04c", 678, 86, 3, 3); r("#eef2ee", 656, 112, 6, 4); r("#1b1f22", 680, 112, 5, 4);
  lamp(752);

  // UBC's clock tower and library
  r("#8f8a80", 782, 82, 104, 34); r("#a09b90", 782, 82, 104, 3); r("#6f6a62", 782, 85, 104, 1); for (let i = 0; i < 12; i++) r(rnd() > .4 ? "#ffdf9a" : "#5f7078", 788 + i * 8, 90, 5, 14); r("#7c776e", 782, 108, 104, 8);
  r("#b9b4a8", 812, 4, 22, 112); r("#cbc6ba", 812, 4, 5, 112); r("#9b968b", 829, 4, 5, 112); r("#5b574f", 819, 34, 3, 78); r("#5b574f", 825, 34, 2, 78); r("#a39e92", 810, 2, 26, 3);
  r("#3a3834", 815, 12, 16, 16); r("#f6efd8", 816, 13, 14, 14); r("#3a3834", 822, 15, 2, 6); r("#3a3834", 822, 20, 5, 2);
  fir(774, 50); fir(902, 60); fir(920, 44); fir(936, 30);

  // The bedroom behind the front of the house
  const HOME = 688, ROOM = 82, STEP = 705, BED = 740; // The house and its width, its front door, and where he sits
  const [room, rg] = make(ROOM, G - 62);
  {
    const b = (c, x, y, w, h) => { rg.fillStyle = c; rg.fillRect(x, y, w, h); };
    b("#eef2ee", 0, 0, ROOM, 54); b("#d9c3a0", 2, 1, 78, 48); b("#e6d3b3", 2, 1, 78, 2); for (let x = 8; x < 80; x += 8) b("#d2ba95", x, 3, 1, 44); b("#f1e6d0", 2, 46, 78, 2);
    b("#b58a5e", 2, 48, 78, 6); for (let x = 9; x < 80; x += 13) b("#9c744b", x, 48, 1, 6);
    // Window, with the rain outside
    b("#ffffff", 21, 8, 20, 20); b("#8fa9b5", 23, 10, 16, 16); b("#6f888b", 23, 20, 16, 6); b("#2f5146", 28, 15, 3, 11); b("#2f5146", 26, 19, 7, 7); b("#c9d8dd", 34, 12, 1, 3); b("#c9d8dd", 25, 13, 1, 3); b("#c9d8dd", 37, 18, 1, 3); b("#ffffff", 30, 10, 1, 16);
    b("#b9574a", 18, 7, 5, 24); b("#b9574a", 39, 7, 5, 24); b("#9a4439", 21, 7, 1, 24); b("#9a4439", 41, 7, 1, 24); b("#6b4c3a", 16, 6, 30, 1);
    // A mask on its hook by the door
    b("#6b4c3a", 8, 11, 3, 1); b("#dfeaf0", 7, 12, 1, 3); b("#dfeaf0", 11, 12, 1, 3); b("#9fd0e4", 7, 15, 5, 4); b("#7db6cf", 7, 17, 5, 1);
    // The graduation Pikachu plush: black gown with red trim and a diploma
    const plush = { K: "#22222a", k: "#474955", r: "#d8303a", Y: "#ffd944", o: "#dda325", R: "#e8503f", n: "#5a3a22", W: "#ffffff", d: "#b9bfc6" };
    [
      "KK...............KK",
      "KYY...KKKKKKK...YYK",
      ".YYYKKKKKkKKKKKYYY.",
      "..YYYKKKKKKKKrYYY..",
      "...YYrrrrrrrrrYY...",
      "...YYYYYYYYYYrYY...",
      "..YYYYYYYYYYYYYYY..",
      "..YYYKWYYYYYKWYYY..",
      "..YYYKKYYnYYKKYYY..",
      "..RRYKKYYYYYKKYRR..",
      "..RRYYYYnnnYYYYRR..",
      "...oYYYYYYYYYYYo...",
      "WW..KKWWWWWWWKK....",
      "dWW.rrKKWWWKKrrr...",
      ".dWKKrrKKWKKrrKKK..",
      "..YYKKKrrKrrKKKYYK.",
      "..YYKKKKKKKKKKKYYK.",
      "...KKKKKKKKKKKKKKK.",
      "...KKKKKKKKKKKKKKK.",
      "...rrrrrrrrrrrrrrr.",
      "....YYYY...YYYY....",
    ].forEach((row, y) => [...row].forEach((ch, x) => plush[ch] && b(plush[ch], 6 + x, 30 + y, 1, 1)));
    // A string of lights over the bed
    for (let i = 0; i < 8; i++) { const y = 5 + [0, 1, 2, 2, 2, 2, 1, 0][i]; b("#7a6a55", 46 + i * 4, y, 4, 1); b(["#ffd36b", "#ff8fa0", "#8fe0c0"][i % 3], 47 + i * 4, y + 1, 2, 2); }
    // The bed
    b("#6b4427", 74, 26, 4, 25); b("#855836", 74, 26, 1, 25); b("#6b4427", 30, 37, 3, 14); b("#6b4427", 32, 47, 44, 3); b("#f4f1ea", 33, 40, 41, 7); b("#d9d4c8", 33, 46, 41, 1);
    b("#c3cdd3", 63, 32, 11, 9); b("#ffffff", 64, 32, 10, 8);
  }

  // The greenEats team comes out of the shop door and lines up beside him
  const DOOR = 965, SPOT = 914;
  const mates = TEAM.mates.map((art, i) => ({ art, spot: SPOT + 17 * (i + 1), x: DOOR, out: 0, wait: i * 14, step: 0 }));
  let posed = false; // True once everyone is in place

  // Hills behind, which move at half speed
  const [hills, hg] = make(W, G);
  [["#97abb3", 44, 30, 97, 23], ["#83999f", 62, 20, 71, 17], ["#6f888b", 80, 11, 43, 13]].forEach(([c, y, a, p, q]) => { hg.fillStyle = c; for (let x = 0; x < W; x++) { const t = Math.round(y - Math.abs(Math.sin(x / p)) * a - Math.sin(x / q) * a * .22); hg.fillRect(x, t, 1, G - t); } });
  for (let i = 0; i < 32; i++) { hg.fillStyle = `rgba(196,208,211,${.1 + rnd() * .22})`; hg.fillRect(rnd() * W, 24 + rnd() * 60, 60 + rnd() * 160, 2 + rnd() * 5); }

  /* ---------- The stops ---------- */

  const nav = document.getElementById("stops");
  const groups = {};
  function group(name) {
    if (!groups[name]) {
      const box = groups[name] = document.createElement("div");
      box.setAttribute("role", "group"); box.setAttribute("aria-label", name); box.dataset.name = name;
      nav.append(box);
    }
    return groups[name];
  }
  const stops = [...document.querySelectorAll("main section")].map((el) => {
    const stop = { el, x: +el.dataset.x, view: el.dataset.view.split(",").map(Number), button: document.createElement("button") };
    stop.button.type = "button";
    stop.button.textContent = el.dataset.name;
    stop.button.addEventListener("click", () => { me.to = stop.x + 34; show(stop); });
    group(el.dataset.group).append(stop.button);
    const img = el.querySelector("img[data-snap]");
    if (img) {
      const [x, y] = img.dataset.snap.split(",");
      const [c, cg] = make(44, 44);
      cg.fillStyle = "#97abb3"; cg.fillRect(0, 0, 44, 44); cg.drawImage(world, -x, -y);
      img.src = c.toDataURL();
    }
    return stop;
  });
  const hint = document.createElement("p");
  hint.className = "soft";
  hint.textContent = matchMedia("(max-width: 640px), (pointer: coarse)").matches ? "Tap the street to walk." : "Use the arrow keys, or click the street, to walk.";
  nav.append(hint);

  let near = null;
  function show(stop) {
    near = stop;
    for (const s of stops) { s.el.hidden = s !== stop; s.button.setAttribute("aria-pressed", s === stop); }
  }

  /* ---------- Walking ---------- */

  const view = document.getElementById("view"), v = view.getContext("2d"), box = view.parentElement;
  let scale = 3;
  function fit() {
    box.style.height = "";
    scale = Math.max(2, Math.round(box.clientHeight / H));
    view.width = Math.min(W, Math.ceil(box.clientWidth / scale)); view.height = H;
    view.style.width = view.width * scale + "px"; view.style.height = box.style.height = H * scale + "px";
  }
  addEventListener("resize", fit);

  const [REST, KICK, BLINK] = MAXILLION_SPRITES.diver;
  const me = { x: 200, to: 200, y: 0, dir: 1, step: 0, dive: 0, sit: 0, room: 0, door: 0, up: 0, inside: false, here: 0 };
  const clamp = (n, low, high) => Math.max(low, Math.min(high, n));

  // The camera follows the sprite, then slides over to fit the whole section in once it stops
  let cam = 0, slide = 0;
  function aim(dt) {
    const w = view.width, follow = clamp(me.x - w / 2, 0, W - w);
    let goal = follow;
    if (!me.step) {
      const [from, to] = near.view, spare = Math.min(6, (w - to + from) / 2);
      if (spare >= 0) goal = clamp(goal, to + spare - w, from - spare);
      goal = clamp(clamp(goal, me.x + 16 - w, me.x - 16), 0, W - w); // But never lose the sprite
    }
    if (!me.dive) slide += (goal - follow - slide) * (still ? 1 : Math.min(1, .1 * dt));
    cam = Math.round(clamp(follow + slide, 0, W - w));
  }
  const drops = Array.from({ length: 150 }, () => [Math.random() * 900, Math.random() * H, 3 + Math.random() * 3]);
  const KEYS = { ArrowLeft: -1, a: -1, ArrowRight: 1, d: 1 };
  const held = new Set();

  function drawMe(cam, t) {
    v.save();
    v.translate(Math.round(me.x - cam), Math.round(G - 24 + me.y));
    if (me.dir < 0 && me.sit < 1 && !posed) v.scale(-1, 1);
    if (me.dive) v.drawImage(KICK, -12, 0);
    else if (me.sit >= 1) { // In bed, with the laptop on his knees
      const type = still ? 0 : Math.floor(t / 170) % 2;
      v.drawImage(Math.floor(t / 150) % 26 === 0 ? BLINK : REST, 0, 0, 24, 26, -12, 0, 24, 26);
      const b = (c, x, y, w, h) => { v.fillStyle = c; v.fillRect(x, y, w, h); };
      b("#4a6fa5", -21, 24, 32, 7); b("#5f86bd", -21, 24, 32, 2); b("#3b5a89", -21, 30, 32, 2); b("#5f86bd", -14, 23, 20, 1);
      b("#f8c9a0", -8 + type, 22, 3, 2); b("#f8c9a0", 6 - type, 22, 3, 2);
      b("#8f999e", -7, 16, 14, 9); b("#c9d1d4", -6, 16, 12, 8); b("#ffffff", -1, 19, 2, 2);
    } else if (posed) { // Everyone holds still for the photo
      v.drawImage(REST, 0, 0, 24, 20, -12, 0, 24, 20);
      v.drawImage(TEAM.me.pose, -16, 15);
    } else {
      const walking = me.step > 0, foot = Math.floor(me.step / 5) % 2, img = Math.floor(t / 150) % 26 === 0 ? BLINK : REST;
      v.drawImage(img, 0, 0, 24, 26, -12, walking && foot ? -1 : 0, 24, 26);
      v.drawImage(img, 0, 26, 11, 3, -12, 26 - (walking && foot ? 2 : 0), 11, 3);
      v.drawImage(img, 11, 26, 13, 3, -1, 26 - (walking && !foot ? 2 : 0), 13, 3);
    }
    v.restore();
  }

  function moveTeam(dt) {
    const come = me.here > 0;
    mates.forEach((mate) => {
      const called = me.here > mate.wait, gap = (called ? mate.spot : DOOR) - mate.x;
      mate.step = 0;
      if (called && mate.out < 1) mate.out = still ? 1 : Math.min(1, mate.out + .09 * dt);
      else if (Math.abs(gap) > .5) { mate.x += Math.sign(gap) * Math.min(Math.abs(gap), still ? 99 : 1.3 * dt); mate.step = 1; }
      else if (!called && mate.out) mate.out = still ? 0 : Math.max(0, mate.out - .09 * dt);
    });
    posed = come && mates.every((mate) => mate.out === 1 && Math.abs(mate.spot - mate.x) <= .5);
  }

  function drawTeam(cam, t) {
    for (const i of [2, 0, 1]) {
      const mate = mates[i];
      if (!mate.out) continue;
      const img = posed ? mate.art.pose : mate.art.walk, x = Math.round(mate.x - cam) - 16;
      const y = G + 5 - img.height - Math.round(5 * (1 - mate.out)) - (mate.step && Math.floor(t / 110) % 2 ? 1 : 0);
      v.globalAlpha = mate.out; v.drawImage(img, x, y); v.globalAlpha = 1;
    }
  }

  function dive() {
    if (me.dive) return;
    me.dive = 1;
    setTimeout(() => { location.href = "krillion/"; }, still ? 0 : 750); // Timed, so a slow phone still gets there
  }

  function move(dt) {
    if (me.dive) { // Off the end of the pier, into the game
      me.dive += dt; me.x += .7 * dt; me.y = -2.1 * me.dive + .11 * me.dive ** 2;
      return me.y < 60;
    }
    const push = [...held].reduce((sum, key) => sum + KEYS[key], 0);
    if (push) me.to = me.x + push * 6;
    const atHome = (x) => x > HOME + 4 && x < HOME + ROOM - 4;
    let goal = me.to;
    if (me.inside) { // In and out by the front door only
      const leaving = push || !atHome(me.to);
      if (!leaving) me.to = BED;
      goal = leaving ? STEP : BED;
      if (leaving && Math.abs(me.x - STEP) <= 1) me.inside = false;
    } else if (me.room) goal = me.x; // Wait on the step while the front of the house comes back
    const gap = goal - me.x;
    const speed = still ? 12 : push ? 1.7 : Math.max(2.4, Math.abs(gap) / 45); // Faster when it is a long way
    if (Math.abs(gap) > 1) { me.dir = Math.sign(gap); me.x += me.dir * Math.min(Math.abs(gap), speed * dt); me.step += dt; } else me.step = 0;
    me.x = Math.max(14, me.x);
    const resting = !push && !me.step && Math.abs(me.to - me.x) <= 1, ease = (n, up, by) => clamp(n + (up ? by : -by) * (still ? 99 : dt), 0, 1);
    let knock = false;
    if (!me.inside && resting && atHome(me.x)) { // Go to the door, open it, step in
      if (Math.abs(me.x - STEP) > 1) me.to = STEP;
      else knock = true;
    }
    me.door = ease(me.door, knock || me.inside || me.room, .06);
    me.up = ease(me.up, me.inside || me.room || (knock && me.door > .7), .12);
    if (knock && me.door === 1 && me.up === 1) { me.inside = true; me.to = BED; }
    me.room = ease(me.room, me.inside, .07);
    me.sit = me.inside && resting && me.room === 1 && Math.abs(me.x - BED) <= 1 ? ease(me.sit, true, .05) : 0; // Hop into bed and get to work
    if (me.x > 892 && me.x < 1000 && !me.step && !push) { // Outside greenEats: stop for the team photo
      if (Math.abs(me.x - SPOT) > 1) me.to = SPOT;
      else me.here += dt;
    } else me.here = 0;
    moveTeam(dt);
    me.y = -5 * me.up - 9 * me.sit - Math.sin(Math.PI * me.sit) * 7;
    if (me.x > EDGE) dive();
    const closest = stops.reduce((a, b) => Math.abs(b.x - me.x) < Math.abs(a.x - me.x) ? b : a);
    if (closest !== near && (push || Math.abs(me.to - me.x) < 60)) show(closest);
    return true;
  }

  let last = 0;
  function frame(t) {
    const dt = Math.min(3, (t - last) / 16.7 || 1); last = t;
    if (!move(dt)) return;
    aim(dt);
    const w = view.width;
    v.fillStyle = "#a9bac0"; v.fillRect(0, 0, w, H); v.fillStyle = "#b7c6ca"; v.fillRect(0, 22, w, 40);
    v.drawImage(hills, -Math.round(cam / 2), 0); v.drawImage(world, -cam, 0);
    if (me.door && me.room < 1) { // The open door, hinged on the left
      const x = HOME + 5 - cam, leaf = Math.max(4, Math.round(24 * (1 - me.door)));
      v.fillStyle = "#d9c3a0"; v.fillRect(x, 78, 24, 38); v.fillStyle = "#ffe6b0"; v.fillRect(x, 78, 24, 3); v.fillStyle = "#b58a5e"; v.fillRect(x, 110, 24, 6);
      v.fillStyle = "#a03e33"; v.fillRect(x, 78, leaf, 38); v.fillStyle = "#7f2e25"; v.fillRect(x + leaf - 1, 78, 1, 38);
      if (leaf > 9) { v.fillStyle = "#ffdf9a"; v.fillRect(x + 3, 81, leaf - 6, 12); v.fillStyle = "#f0c75e"; v.fillRect(x + leaf - 4, 96, 2, 2); }
    }
    if (me.room) { v.globalAlpha = me.room; v.drawImage(room, HOME - cam, 62); v.globalAlpha = 1; }

    // Pavement and wet road, with the street reflected in it
    v.fillStyle = "#8d979a"; v.fillRect(0, G, w, 6); v.fillStyle = "#a3acae"; v.fillRect(0, G, w, 1);
    v.fillStyle = "#5d676b"; v.fillRect(0, G + 6, w, 2); v.fillStyle = "#39444a"; v.fillRect(0, G + 8, w, H);
    v.fillStyle = "#7d888b"; for (let x = -(cam % 24); x < w; x += 24) v.fillRect(x, G + 1, 1, 5);
    v.globalAlpha = .34;
    for (let i = 0; i < H - G - 8; i++) { const wave = still ? 0 : Math.round(Math.sin(t / 420 + i * .8) * (i / 14)); v.drawImage(world, Math.max(0, cam + wave), G - 3 - i * 3, w, 1, 0, G + 8 + i, w, 1); }
    v.globalAlpha = 1;

    // The water and the pier
    const sea = PIER - cam;
    if (sea < w) {
      v.fillStyle = "#4b6a72"; v.fillRect(sea, G - 6, w, H); v.fillStyle = "#3d5b64"; v.fillRect(sea, G + 8, w, H);
      v.fillStyle = "#7f9ca2"; for (let i = 0; i < 26; i++) v.fillRect(sea + ((i * 53 + (still ? 0 : t / 260)) % 190), Math.round(G - 4 + i * 1.5), 6 + (i % 4) * 3, 1);
      v.fillStyle = "#4d3d30"; for (let i = 0; i < 4; i++) v.fillRect(sea + 6 + i * 15, G + 4, 3, 16);
      v.fillStyle = "#8a7058"; v.fillRect(sea - 6, G, 62, 5); v.fillStyle = "#6d563f"; v.fillRect(sea - 6, G + 5, 62, 2); for (let i = 0; i < 12; i++) v.fillRect(sea - 2 + i * 5, G, 1, 5);
    }

    v.save();
    if (me.dive) { v.beginPath(); v.rect(0, 0, w, G + 16); v.clip(); }
    drawTeam(cam, t);
    drawMe(cam, t);
    v.restore();

    v.fillStyle = "rgba(232,240,242,.5)";
    for (const d of drops) {
      if (!still) { d[1] += d[2] * dt; d[0] -= .5 * dt; if (d[1] > H) { d[1] = -6; d[0] = Math.random() * (w + 40); } }
      const x = d[0] + cam - HOME;
      if (me.room > .5 && x > 0 && x < ROOM && d[1] > 58 && d[1] < G) continue; // It is dry indoors
      if (me.here && x > 900 - HOME && x < 984 - HOME && d[1] > 80 && d[1] < G + 6) continue; // And under the awning
      v.fillRect(Math.round(d[0]), Math.round(d[1]), 1, 4);
    }
    requestAnimationFrame(frame);
  }

  view.addEventListener("click", (e) => {
    const x = cam + e.offsetX / scale, y = e.offsetY / scale;
    const onMe = Math.abs(x - me.x) < 14 && y > G - 27 + me.y && y < G + 8;
    if (onMe) dive(); // Into the nearest puddle, and the game
    else me.to = x;
  });
  addEventListener("keydown", (e) => { if (KEYS[e.key] && !document.querySelector("dialog[open]") && !e.ctrlKey && !e.metaKey && !e.altKey) { held.add(e.key); e.preventDefault(); } });
  addEventListener("keyup", (e) => held.delete(e.key));
  addEventListener("blur", () => held.clear());
  addEventListener("pageshow", (e) => { if (e.persisted) location.reload(); }); // Coming back from the game

  fit();
  show(stops[0]);
  requestAnimationFrame(frame);
}
