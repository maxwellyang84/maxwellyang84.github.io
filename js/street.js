/* The street on the homepage, with San Francisco, Toronto and Vancouver weather along it. It is drawn once, small, in code; then a slice of it
   is copied to the page each frame and scaled up. Walking right goes back in time.
   It follows the clock and the calendar: lamps and windows light up after dark, and the trees, his clothes and the
   decorations change with the seasons. Add ?now=2027-07-01T21:30 to the address to see another time. */
{
  const W = 2000;     // length of the street
  const H = 150;      // height of the view
  const G = 116;      // where the ground starts
  const PIER = 1822;  // where the street meets the water
  const EDGE = 1876;  // end of the pier
  const CLOCK = [909, 20]; // the middle of the clock at UBC
  const FINE = 3;     // canvas pixels to each street pixel, so the poster and the clock can have more detail
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const make = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };
  let seed = 11; // Fixed, so the same windows are lit on every visit.
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  /* ---------- The clock and the calendar ---------- */

  const { now, season, LIGHTS } = MAXILLION_SPRITES;
  const cold = season === "holidays" || season === "winter";
  let night = 0, dusk = 0; // How dark it is, and how much the sky glows around sunrise and sunset
  function tellTime() { // Sunrise and sunset follow Vancouver through the year, on the visitor's own clock
    const d = now(), hour = d.getHours() + d.getMinutes() / 60, long = Math.cos((d.getMonth() + d.getDate() / 31 - 5.7) / 6 * Math.PI);
    const light = Math.min(hour - (6.6 - 1.5 * long), 18.8 + 2.55 * long - hour); // Hours since sunrise or until sunset
    night = Math.max(0, Math.min(1, .5 - light / 1.2)); dusk = 1 - Math.abs(night - .5) * 2;
    document.documentElement.classList.toggle("night", night > .45);
  }
  tellTime(); setInterval(tellTime, 30000);
  // What is left of each colour, out of 1, in the middle of the night
  const DARK = { sky: [.19, .24, .4], street: [.36, .41, .6], ground: [.3, .35, .52] };
  const dim = (part) => DARK[part].map((n) => 1 + (n - 1) * night);

  /* ---------- Drawing the street ---------- */

  const [world, wg] = make(W, G);
  let g = wg; // What is being drawn on: the street, or for a while the inside of the Life Building
  const r = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const GLYPH = { S: "111100111001111", T: "111010010010010", R: "110101110101101", I: "111010010010111", P: "111101111100100", E: "111100111100111", G: "111100101101111", N: "10011101101110011001", A: "111101111101101", F: "111100111100100", U: "101101101101111", L: "100100100100111", M: "1000111011101011000110001", H: "101101111101101", O: "111101101101111", C: "111100100100111", D: "110101101101110", W: "1000110001101011101110001", K: "101110100110101", B: "110101110101110", X: "101101010101101", J: "001001001101111", V: "101101101101010", 0: "111101101101111", 1: "010110010010111", 2: "111001111100111", 3: "111001011001111", 4: "101101111001001", 5: "111100111001111", 6: "111100111101111", 7: "111001001001001", 8: "111101111101111", 9: "111101111001111", "%": "101001010100101", " ": "000000000000000" };
  const wide = (ch) => GLYPH[ch].length / 5; // Every letter is five pixels tall
  const write = (t, x, y, c, s = 1) => { for (const ch of t) { [...GLYPH[ch]].forEach((b, n) => b === "1" && r(c, x + n % wide(ch) * s, y + Math.floor(n / wide(ch)) * s, s, s)); x += (wide(ch) + 1) * s; } };
  const fir = (x, h) => {
    r("#3a2f2c", x - 1, G - 6, 3, 6);
    for (let i = 0; i < h; i++) { const w = 1 + Math.floor((i % 9) * .55 + i * .17); r("#2f5146", x - w, G - 5 - h + i, w * 2 + 1, 1); r("#3f6a59", x - w, G - 5 - h + i, w, 1); }
  };
  function drawHands(c, x, y) { // The clock tells the visitor's own time, like the sky does
    const d = now(), minutes = d.getHours() * 60 + d.getMinutes(), third = (n) => Math.round(n * FINE) / FINE;
    c.fillStyle = "#3a3834";
    for (const [turn, long, thick] of [[minutes / 720, 3.4, 4 / 3], [minutes / 60, 5.7, 2 / 3]]) for (let i = 0; i <= long; i += 1 / FINE)
      c.fillRect(x + third(Math.sin(turn * 2 * Math.PI) * i) - thick / 2, y - third(Math.cos(turn * 2 * Math.PI) * i) - thick / 2, thick, thick);
  }
  const lamps = [], shine = []; // Where the lamps are, and signs that light up at night
  const across0 = () => g.getTransform().e;
  // A tree that changes with the seasons: blossom, green, orange, then bare
  const CROWN = { spring: ["#f3a9c4", "#fbcfde", "#d9809f"], summer: ["#5d8f52", "#7fae66", "#43703f"], autumn: ["#d9822b", "#efab4a", "#b2521f"] }[season];
  const leafy = (x, h) => {
    const top = G - h, R = Math.round(h * .27);
    r("#5a4336", x - 1, top + R, 3, h - R); r("#74584a", x - 1, top + R, 1, h - R); r("#5a4336", x - 2, G - 2, 5, 2);
    if (!CROWN) { // Bare branches
      for (const [side, from, n] of [[-1, 0, 11], [1, 3, 12], [-1, 9, 9], [1, 13, 8], [-1, 17, 6]]) for (let i = 0; i < n; i++) { r("#5a4336", x + side * (i + 1), top + R + from + 4 - i, 1, 2); if (i > 4 && i % 3 === 0) r("#5a4336", x + side * (i + 1), top + R + from - i, 1, 4); }
      r("#5a4336", x, top + 3, 1, R); return;
    }
    for (const [dx, dy, size] of [[0, 1, 1], [-.75, 1.25, .72], [.8, 1.2, .74], [-.3, 1.75, .7], [.4, 1.8, .66]]) {
      const n = Math.round(R * size), cx = x + Math.round(dx * R), cy = top + Math.round(dy * R);
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
        if (i * i + j * j > n * n - 2) continue;
        const speck = ((cx + i) * 7 + (cy + j) * 13 + i * j) % 11;
        r(CROWN[i + j < -n * .5 || speck === 3 ? 1 : i + j > n * .7 || speck === 7 ? 2 : 0], cx + i, cy + j, 1, 1);
      }
    }
  };
  const lamp = (x) => {
    lamps.push(across0() + x);
    r("#2a3237", x, G - 46, 2, 46); r("#2a3237", x, G - 47, 12, 2); r("#fff1c4", x + 8, G - 45, 5, 2);
    for (let i = 0; i < 43; i++) { g.fillStyle = `rgba(255,226,150,${.2 - i * .0042})`; g.fillRect(x + 8 - i * .3, G - 43 + i, 5 + i * .6, 1); }
  };
  const pane = (x, y, on, w = 8, h = 7) => { r(on ? "#ffdf9a" : "#7f97a8", x, y, w, h); r(on ? "#f0b965" : "#6b8394", x, y + h - 2, w, 2); };

  // A real logo, on a small signboard if it has a board colour. Its soft edges are what keep it readable at this size.
  const sign = (src, x, y, w, h, board, edge) => {
    if (board) { shine.push([across0() + x, y, w + 8, h + 4]); r(edge, x, y, w + 8, h + 5); r(board, x, y, w + 8, h + 4); }
    const on = g, at = g.getTransform(), img = new Image();
    img.onload = () => {
      const [c, cg] = make(w, h);
      cg.imageSmoothingQuality = "high"; cg.drawImage(img, 0, 0, w, h);
      const px = cg.getImageData(0, 0, w, h);
      for (let i = 3; i < px.data.length; i += 4) px.data[i] = board ? (px.data[i] - 75) * 1.9 : (px.data[i] - 30) * 1.7; // Firmer edges, still a little soft
      cg.putImageData(px, 0, 0);
      on.save(); on.setTransform(at); on.drawImage(c, x + 4, y + 2); on.restore(); darken();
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

  // Each part of the street starts with a small green Vancouver street sign. Its letters are seven pixels tall.
  const TALL = {
    F: "1111100010001110100010001000", U: "1001100110011001100110010110", L: "1000100010001000100010001111", T: "11111001000010000100001000010000100",
    I: "1111111", M: "10001110111010110101100011000110001", E: "1111100010001110100010001111", N: "1001110111011011101110011001", R: "1110100110011110101010011001",
    S: "0111100010000110000100011110", H: "1001100110011111100110011001", P: "1110100110011110100010001000", C: "0110100110001000100010010110", O: "0110100110011001100110010110", B: "1110100110011110100110011110", A: "0110100110011111100110011001", V: "10001100011000110001010100101000100", " ": "00000000000000",
  };
  const gate = (name, x) => {
    const top = G - 62, w = [...name].reduce((sum, ch) => sum + TALL[ch].length / 7 + 1, 5);
    r("#2a3237", x, top - 3, 3, G - top + 3); r("#59656b", x, top - 3, 1, G - top + 3); r("#1c2226", x - 1, G - 3, 5, 3);
    shine.push([x + 3, top, w, 13]); r("#eef2ee", x + 3, top, w, 13); r("#0b7a4b", x + 4, top + 1, w - 2, 11);
    let at = x + 6;
    for (const ch of name) { const n = TALL[ch].length / 7; [...TALL[ch]].forEach((b, i) => b === "1" && r("#ffffff", at + i % n, top + 3 + Math.floor(i / n), 1, 1)); at += n + 1; }
  };
  gate("FULL TIME", 4); gate("INTERNSHIPS", 390); gate("UBC", 826);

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
  r("#2a3237", 189, 96, 3, 20); r("#2a3237", 225, 96, 3, 20); r("#2a3237", 180, 45, 57, 53); shine.push([232, 47, 53, 49]); r("#f7f9fa", 182, 47, 53, 49);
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
  sign("images/the-bay.png", 361, 76, 15, 14);
  r("#f3e9d2", 350, 95, 46, 4); r("#cfc3a8", 350, 98, 46, 1);
  ["#2f7a4f", "#c8372d", "#e9b93a", "#2f3f7a"].forEach((c, i) => r(c, 363 + i * 6, 95, 3, 4));
  r("#ffe9b8", 356, 99, 34, 17); r("#6b5a56", 372, 98, 2, 18); r("#d59c56", 356, 113, 34, 3);
  r("#c23a32", 258, 94, 66, 18); r("#93291f", 258, 107, 66, 5); r("#eef2ee", 258, 104, 66, 2); r("#93291f", 260, 91, 62, 3); r("#2a3237", 290, 84, 1, 7); r("#2a3237", 284, 83, 13, 1);
  for (let i = 0; i < 6; i++) r("#ffe6a8", 262 + i * 10, 96, 7, 6); r("#ffe9b8", 321, 106, 3, 2); r("#1b1f22", 266, 112, 10, 4); r("#1b1f22", 306, 112, 10, 4);
  fir(432, 48); fir(448, 34);
  if (cold) for (const [x, y, w] of [[330, 43, 86], [330, 44, 86], [353, 19, 39], [350, 94, 46], [293, 29, 14], [289, 35, 22], [260, 90, 62], [262, 89, 20], [296, 89, 22]]) r("#f4f8fa", x, y, w, 1); // Snow has settled on everything
  if (cold) for (const [x, h] of [[432, 48], [448, 34]]) for (let i = 0; i < h; i++) if (i % 9 < 3) { const w = Math.floor((i % 9) * .55 + i * .17); r(i % 9 < 2 ? "#f4f8fa" : "#c9d6dc", x - w, G - 5 - h + i, w * 2 + 1, 1); }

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
  leafy(618, 48); lamp(636);

  // UBC starts with the library and its clock tower
  g.setTransform(1, 0, 0, 1, 86, 0);
  r("#8f8a80", 782, 82, 104, 34); r("#a09b90", 782, 82, 104, 3); r("#6f6a62", 782, 85, 104, 1); for (let i = 0; i < 12; i++) r(rnd() > .4 ? "#ffdf9a" : "#5f7078", 788 + i * 8, 90, 5, 14); r("#7c776e", 782, 108, 104, 8);
  r("#b9b4a8", 812, 4, 22, 112); r("#cbc6ba", 812, 4, 5, 112); r("#9b968b", 829, 4, 5, 112); r("#5b574f", 819, 34, 3, 78); r("#5b574f", 825, 34, 2, 78); r("#a39e92", 810, 2, 26, 3);
  r("#3a3834", 815, 12, 16, 16); r("#f6efd8", 816, 13, 14, 14); for (const [x, y] of [[822, 14], [827, 19], [822, 25], [817, 19]]) r("#a39b82", x, y, x === 822 ? 2 : 1, x === 822 ? 1 : 2); shine.push([902, 13, 14, 14]);
  g.setTransform(1, 0, 0, 1, 0, 0); // From here on, everything is placed by its spot on the whole street
  leafy(986, 54);

  // The Nest: a tall glass hall under a folded timber roof, and a dark block standing on round columns
  const NEST = 1002, ENTRY = [1009, 24, 85], INTO = 1021; // Where it starts, its front door, and where he stands to go in
  r("#ffd98f", 1048, 40, 64, 24); r("#ffdf9a", 1048, 64, 64, 22); r("#ffe9b8", 1048, 86, 64, 30); r("#edbb6d", 1048, 112, 64, 4);
  for (let i = 0; i < 4; i++) r("#f3dfae", 1056 + i * 16, 40, 1, 72); for (const y of [55, 75, 98]) r("#f3dfae", 1048, y, 64, 1); // Thin bars
  for (const y of [62, 83]) { r("#6f96a8", 1048, y, 64, 1); r("#4f7385", 1048, y + 1, 64, 2); } // Floors
  person(1086, 77, "#5f7d56"); person(1059, 56, "#6b5b8c");
  for (let i = 0; i < 5; i++) { r("#b27338", Math.min(1110, 1048 + i * 16), 40, 2, 76); r("#d3954f", Math.min(1110, 1048 + i * 16), 40, 1, 76); }
  for (let i = 0; i < 64; i++) { // Each fold climbs quickly, then slopes away, with a pale edge. The glass comes to a point underneath.
    const u = i % 16, top = Math.round(u < 4 ? 35 - u * 2.4 : 26 + (u - 4) * .82), glass = Math.round(51 - Math.min(u, 15 - u));
    r(u < 4 ? "#9c5f2d" : "#c67d3e", 1048 + i, top, 1, glass - top); r("#8f5527", 1048 + i, glass - 1, 1, 1);
    r("#eef2f0", 1048 + i, top - 1, 1, u < 4 ? 3 : 2);
  }
  r("#eef2f0", 1112, 34, 1, 2);
  r("#51434a", NEST, 46, 46, 34); r("#6a5a62", NEST, 46, 46, 1); r("#f1ede4", NEST, 80, 46, 2);
  for (let i = 0; i < 9; i++) for (const y of [50, 62]) { const on = rnd() > .45; if (i < 7) { r(on ? "#ffe2a0" : "#8fb3bf", 1006 + i * 6, y, 2, 9); } }
  write("NEST", 1030, 74, "#fffffe");
  r("#ffe9b8", 1008, 82, 40, 34); r("#edbb6d", 1008, 112, 40, 4); r("#f3dfae", 1040, 82, 1, 30);
  for (const x of [1003, 1034, 1044]) { r("#c4c1b8", x, 82, 4, 34); r("#dedbd3", x, 82, 1, 34); r("#a19e95", x + 3, 82, 1, 34); }
  for (const [x, w, y] of [ENTRY, [1098, 12, 88]]) { r("#3a4247", x - 1, y - 1, w + 2, G - y + 1); r("#ffe2a3", x, y, w, G - y); r("#dba765", x, 112, w, 4); r("#3a4247", x + w / 2 - (w > 12), y, w > 12 ? 2 : 1, G - y); }
  for (let i = -23; i <= 23; i++) { const n = Math.round(7 * Math.sqrt(1 - (i / 24) ** 2)); r("#547f53", 1072 + i, G - n, 1, n); r("#6b9a62", 1072 + i, G - n, 1, 1); } // The grassy mound
  // The square between them, with a bench around a glass skylight
  for (let i = 0; i < 10; i++) { r("#9dbcc6", 1131 - i, 100 + i, i + 1, 1); r("#d3e4e9", 1132, 100 + i, i + 1, 1); } r("#5d6b70", 1131, 100, 1, 10);
  r("#d2934c", 1118, 109, 28, 3); r("#a86f35", 1118, 112, 28, 1); r("#6b4c3a", 1121, 113, 3, 3); r("#6b4c3a", 1140, 113, 3, 3);

  // The Life Building: a long dark roof, teal underneath, over concrete and glass. He goes in by the front door, and the front of the hall fades away.
  const LIFE = 1152, HALL = 1262, FRONT = 1276, END = 1762, BACK = END - 11; // Where it starts, where the hall starts, its two doors and where it ends
  const roof = (x, w) => { r("#2d3235", x, 35, w, 6); r("#59636a", x, 35, w, 1); };
  const ribs = (x, w) => { for (let i = 0; i < w; i++) r(["#c1bcb0", "#aca79a", "#8f8a7e"][i % 3], x + i, 44, 1, 72); };
  r("#23292c", LIFE, 44, END - LIFE, 72);
  for (let x = LIFE + 1; x < END - 1; x += 11) { const on = rnd() > .5, w = Math.min(10, END - 1 - x); r(on ? "#ffdf9a" : "#7c97a4", x, 45, w, 13); r(on ? "#f0b965" : "#66818e", x, 55, w, 3); }
  for (let x = HALL + 28; x < END - 30; x += 9) { const on = rnd() > .3; r(on ? "#f9d795" : "#6f8c98", x, 75, 8, 41); r(on ? "#ffecc4" : "#8aa6b1", x, 75, 8, 3); r(on ? "#dba765" : "#5d7985", x, 110, 8, 6); }
  for (let x = LIFE + 17; x < HALL; x += 9) { r("#3d4e56", x, 75, 8, 41); r("#c99b5c", x, 104, 8, 12); r("#e9bd78", x, 104, 8, 2); }
  for (const x of [LIFE, 1290, 1380, 1470, 1560, 1650]) ribs(x, x === LIFE ? 16 : 12);
  person(1320, 108, "#a8584a"); person(1354, 108, "#5a6f9c"); person(1436, 108, "#5f7d56"); person(1530, 108, "#6b5b8c"); person(1604, 108, "#a8584a"); person(1690, 108, "#4a5f8c");
  r("#aba699", LIFE, 58, END - LIFE, 15); r("#c8c3b6", LIFE, 58, END - LIFE, 1); r("#827d72", LIFE, 71, END - LIFE, 2); for (let i = 0; i < 700; i++) r(rnd() > .5 ? "#bdb8ab" : "#989386", LIFE + Math.floor(rnd() * (END - LIFE)), 59 + Math.floor(rnd() * 12), 1, 1);
  for (let x = LIFE + 5; x < END; x += 15) { r("#d2cdc0", x, 58, 3, 5); r("#77726a", x, 63, 3, 2); }
  roof(LIFE - 7, END - LIFE + 14); r("#1f9490", LIFE - 5, 41, END - LIFE + 10, 3); r("#156b6a", LIFE - 5, 43, END - LIFE + 10, 1);
  write("UBC", 1173, 77, "#fffffe", 3); write("LIFE", 1214, 77, "#fffffe", 3);
  r("#1c7f8c", LIFE + 2, 77, 5, 17); r("#f0b04a", LIFE + 3, 80, 3, 3); r("#e8743b", LIFE + 9, 77, 5, 17); r("#2f3f7a", LIFE + 10, 86, 3, 4);
  for (const [x, w] of [[FRONT - 12, 25], [BACK - 9, 19]]) { r("#1a1f22", x, 73, w, 43); r("#ffe2a3", x + 1, 77, w - 2, 39); r("#fff3d0", x + 1, 77, w - 2, 3); r("#dba765", x + 1, 111, w - 2, 5); r("#1a1f22", x + (w - 1) / 2, 77, 1, 39); r("#1f9490", x + 1, 74, w - 2, 2); }
  leafy(1784, 44); fir(1803, 28);
  const BEACON = EDGE - 10; lamp(BEACON); // Hangs over the end of the pier

  // Inside: timber walls, teal panels and yellow steel braces, with the school projects set out along the hall
  const [hall, hg] = make(END - HALL, G - 35);
  g = hg; g.translate(-HALL, -35);
  r("#e4d3b3", HALL, 41, END - HALL, 75); for (let x = HALL + 9; x < END; x += 11) r("#d4c19e", x, 47, 1, 69);
  roof(HALL, END - HALL); r("#7c878b", HALL, 41, END - HALL, 6); r("#a9b3b5", HALL, 42, END - HALL, 2); r("#5f6a6e", HALL, 46, END - HALL, 1);
  for (let x = HALL + 10; x < END - 20; x += 38) { r("#5f6a6e", x + 4, 47, 1, 2); r("#5f6a6e", x + 19, 47, 1, 2); r("#ffffff", x, 49, 24, 2); }
  for (const [x, w] of [[1396, 24], [1574, 26], [1736, 24]]) { r("#2f9c9a", x, 53, w, 60); r("#27827f", x, 53, w, 9); }
  r("#8f8875", HALL, 113, END - HALL, 3);
  const brace = (x, way) => { for (let y = 47; y < 113; y++) { const at = x + (way > 0 ? 0 : 16) + way * Math.round((y - 47) / 66 * 13); r("#f2cf1d", at, y, 3, 1); r("#c9a60c", at + 2, y, 1, 1); } r("#f2cf1d", x + (way > 0 ? 15 : -1), 47, 4, 69); r("#c9a60c", x + (way > 0 ? 18 : 2), 47, 1, 69); };
  brace(1267, -1); brace(1398, 1); brace(1578, -1);
  r("#2d3235", HALL, 41, 2, 75); r("#2d3235", END - 2, 41, 2, 75);
  r("#5f6a6e", 1318, 51, 1, 3); r("#5f6a6e", 1369, 51, 1, 3); r("#12305f", 1311, 53, 66, 10); r("#f2cf1d", 1311, 62, 66, 1); write("SCHOOL PROJECTS", 1314, 55, "#ffffff");

  // greenEats, as a grocery stall
  g.translate(1044, 0);
  r("#6b4c3a", 254, 66, 3, 50); r("#6b4c3a", 341, 66, 3, 50); r("#17211b", 262, 66, 76, 10); write("GREEN", 280, 68, "#5fcf86"); write("EATS", 304, 68, "#ffffff");
  r("#fff0c8", 257, 87, 54, 21); r("#5d3329", 314, 87, 22, 29); r("#4a2f28", 316, 88, 18, 28); r("#ffdf9a", 319, 91, 12, 14);
  ["#d2503f", "#e9a23b", "#7db356", "#e3d06a", "#b34a62"].forEach((c, i) => { r("#7a5a3a", 258 + i * 11, 108, 10, 8); r(c, 259 + i * 11, 105, 8, 4); r("#a98357", 258 + i * 11, 111, 10, 1); });
  for (let i = 0; i < 3; i++) r("#8a6a45", 268 + i * 14, 95, 8, 1); for (let i = 0; i < 5; i++) r(["#d2503f", "#7db356", "#e9a23b"][i % 3], 266 + i * 8, 91, 4, 4);
  for (let i = 0; i < 13; i++) { r(i % 2 ? "#eef2ee" : "#3f8f5f", 254 + i * 7, 78, 7, 7); r(i % 2 ? "#c9d2cd" : "#2f7049", 255 + i * 7, 85, 5, 2); }

  // The parking course
  g.translate(-38, 0);
  const car = (x, c, d) => { r(d, x, G - 8, 34, 6); r(c, x + 1, G - 10, 32, 4); r(c, x + 7, G - 16, 19, 7); r("#9fb6bf", x + 9, G - 15, 7, 5); r("#9fb6bf", x + 18, G - 15, 6, 5); r("#1b1f22", x + 5, G - 5, 6, 5); r("#1b1f22", x + 24, G - 5, 6, 5); r("#eef2ee", x + 13, G - 6, 8, 3); r("#444455", x + 14, G - 5, 6, 1); };
  r("#2a3237", 484, 70, 2, 46); r("#2a3237", 514, 70, 2, 46); r("#2a3237", 476, 45, 48, 27); // The back of the screen; what it shows is drawn live
  for (let i = 0; i < 25; i++) r("#5d6b70", 424 + i * 6, G - 22, 1, 22); r("#5d6b70", 424, G - 22, 145, 1); r("#5d6b70", 424, G - 12, 145, 1);
  car(438, "#a9473f", "#83342e"); car(532, "#4f7d9c", "#3a617b");
  r("#59656b", 416, G - 40, 2, 40); r("#2f5f9c", 410, G - 52, 14, 14); write("P", 414, G - 50, "#ffffff", 2);

  // The workshop, where Hedwig works
  r("#8a6a48", 602, 62, 112, 54); r("#4f4437", 604, 64, 108, 44); r("#5b4f41", 604, 69, 108, 14); r("#6d5a45", 604, 64, 108, 3); r("#3a332c", 604, 108, 108, 8);

  // The track it drives on, drawn from a video of the real one: a white table in the project lab, with a loop of black tape.
  // It is a small 3D scene. X runs along the table, Y goes up and Z goes away from the viewer; everything shrinks with Z.
  const DEEP = 110, EYE = 62.5, shrink = (z) => DEEP / (DEEP + z);
  const onto = (x, y, z) => { const s = shrink(z); return [(54 + x * s) * FINE, ((EYE - y) * s - 14.5) * FINE]; };
  let pen, gliding = false; // Things that move get smooth edges, so they glide instead of jumping from pixel to pixel
  function paint(color, pts) { // Fills a flat shape; row by row when it stands still, so its edges stay crisp
    if (gliding) {
      pen.fillStyle = pen.strokeStyle = color; pen.lineWidth = .5; pen.lineJoin = "round"; pen.beginPath();
      for (const q of pts) pen.lineTo(q[0], q[1]);
      pen.closePath(); pen.fill(); pen.stroke(); return;
    }
    const ys = pts.map((q) => q[1]), top = Math.round(Math.min(...ys)), end = Math.max(top + 1, Math.round(Math.max(...ys)));
    pen.fillStyle = color;
    for (let y = top; y < end; y++) {
      const m = y + .5; let a = Infinity, b = -Infinity;
      pts.forEach((q, i) => { const w = pts[(i + 1) % pts.length]; if ((q[1] <= m) !== (w[1] <= m)) { const x = q[0] + (w[0] - q[0]) * (m - q[1]) / (w[1] - q[1]); a = Math.min(a, x); b = Math.max(b, x); } });
      if (b < a) { a = Math.min(...pts.map((q) => q[0])); b = Math.max(...pts.map((q) => q[0])); }
      const l = Math.round(a); pen.fillRect(l, y, Math.max(1, Math.round(b) - l), 1);
    }
  }
  // The loop, as points an even step apart. It starts beside the glove, comes forward, goes left, then to the back and around.
  const LOOP = (() => {
    const P = [[14, 22], [7, 9], [-8, 4], [-26, 4], [-44, 9], [-54, 23], [-53, 38], [-48, 52], [-34, 60], [-14, 59], [6, 63], [23, 62], [33, 54], [31, 43], [21, 33]], all = [];
    P.forEach((b, i) => {
      const a = P[(i + P.length - 1) % P.length], c = P[(i + 1) % P.length], d = P[(i + 2) % P.length];
      for (let k = 0; k < 60; k++) { const t = k / 60; all.push([0, 1].map((n) => .5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t))); }
    });
    const out = []; let left = 0;
    all.forEach((q, i) => { const w = all[(i + 1) % all.length], n = Math.hypot(w[0] - q[0], w[1] - q[1]); for (; left < n; left += .5) out.push([q[0] + (w[0] - q[0]) * left / n, q[1] + (w[1] - q[1]) * left / n]); left -= n; });
    return out;
  })();
  const LAP = LOOP.length / 2;
  const road = (d) => { const f = ((d * 2) % LOOP.length + LOOP.length) % LOOP.length, i = Math.floor(f), a = LOOP[i], b = LOOP[(i + 1) % LOOP.length]; return [a[0] + (b[0] - a[0]) * (f - i), a[1] + (b[1] - a[1]) * (f - i)]; };
  const facing = (d) => { const a = road(d - 9), b = road(d + 9); return Math.atan2(b[1] - a[1], b[0] - a[0]); };
  // The stones: colour, place on the glove, roughly where on the loop, which side of it, and how tall the post is
  const GLOVE = [34, 4, 17], MAST = 5, REACH = 14;
  const STONES = [["#b35cff", 4, 6, -53, 51, -1, 9], ["#4a8dff", 7, 6, -8, 4, -1, 9], ["#ff4b4b", 10, 6, 8, 61, -1, 13], ["#ff9a3d", 13, 6, 25, 60, 1, 10], ["#3fdc82", 1, 9, -28, 6, -1, 12], ["#ffe14a", 8, 10, -24, 60, 1, 13]].map(([c, x, y, px, pz, side, tall]) => {
    let d = 0, best = Infinity; LOOP.forEach((q, i) => { const n = Math.hypot(q[0] - px, q[1] - pz); if (n < best) { best = n; d = i / 2; } });
    const [rx, rz] = road(d), a = facing(d), s = shrink(GLOVE[2]);
    return { c, tall, d, x: rx - Math.sin(a) * REACH * side, z: rz + Math.cos(a) * REACH * side, mark: side, spot: [x, y], to: [GLOVE[0] + (x - 7.5) * 2 / 3 / s, GLOVE[1] + (20 - y) * 2 / 3 / s - 2, GLOVE[2]] };
  });
  const [track, kg] = make(108 * FINE, 52 * FINE);
  g = kg; g.scale(FINE, FINE); g.translate(-1610, -64);
  {
    const T = 1 / FINE;
    r("#cfc3bb", 1610, 64, 108, 24); for (let x = 1622; x < 1718; x += 16) r("#c4b7ae", x, 64, T, 24); r("#b9aca3", 1610, 64, 108, 1);
    // Plywood cabinets with slots for handles, bins, and a big spool of wire
    r("#c2a17a", 1611, 74, 20, 14); r("#ae8d67", 1630, 74, 1, 14); r("#d2b48e", 1611, 74, 20, T * 2); for (const x of [1613, 1623]) r("#7d6246", x, 77, 5, T * 2);
    r("#4a72a8", 1613, 71, 8, 3); r("#5f87bb", 1613, 71, 8, T * 2); r("#b5524a", 1623, 72, 5, 2); r("#c96a60", 1623, 72, 5, T);
    r("#b5946d", 1634, 75, 17, 13); r("#7f6549", 1635, 76, 15, 12); r("#b5946d", 1635, 81, 15, T * 2); for (const y of [77, 82]) for (let i = 0; i < 3; i++) { r("#e4e4df", 1635 + T + i * 5, y, 4, 4); r("#c9cac5", 1635 + T + i * 5, y + 3, 4, 1); }
    r("#6d7377", 1638, 68, 9, T * 2); r("#8b9296", 1639 + T, 69 - T, 6 + T, 6); for (let y = 69; y < 74; y += 2) r("#7a8185", 1639 + T, y, 6 + T, T * 2); r("#6d7377", 1638, 74 + T, 9, T * 2);
    // The chalkboard
    r("#8b6d4c", 1668, 66, 36, 16); r("#30383a", 1669, 67, 34, 14); for (const [x, y, w] of [[1671, 69, 8], [1671, 71, 5], [1671, 73, 7], [1695, 69, 5], [1696, 71, 4]]) r("#7f8b8c", x, y, w, T); for (let i = 0; i < 12; i++) r("#7f8b8c", 1683 + i * T * 2, Math.round((74 - 3 * Math.sin(i / 2)) * FINE) / FINE, T * 2, T);
    // The table, with its plywood edge
    r("#c9a87c", 1610, 112, 108, 3); r("#e0c49b", 1610, 113, 108, T * 2); r("#6b5641", 1610, 115, 108, 1);
    g.setTransform(1, 0, 0, 1, 0, 0); pen = g;
    const sheet = (color, ...corners) => paint(color, corners.map((q) => onto(...q))), WIDE = 100;
    [["#d3d7d5", 88], ["#dfe2e0", 78], ["#e6e9e7", 58], ["#ebeeec", 34], ["#eff1ef", 14]].forEach(([color, z]) => sheet(color, [-WIDE, 0, z], [WIDE, 0, z], [WIDE, 0, -2], [-WIDE, 0, -2]));
    // The ramp along the back, and the raised part at the end with a round hollow for the glove
    sheet("#f4f6f4", [-22, 0, 87], [28, 4.5, 87], [28, 4.5, 77], [-22, 0, 77]); sheet("#f4f6f4", [28, 4.5, 87], [WIDE, 4.5, 87], [WIDE, 4.5, 77], [28, 4.5, 77]);
    sheet("#bfc5c3", [-22, 0, 77], [28, 4.5, 77], [WIDE, 4.5, 77], [WIDE, 0, 77]);
    sheet("#fafbfa", [26, 4, 27], [WIDE, 4, 27], [WIDE, 4, 6], [26, 4, 6]); sheet("#c3c8c7", [26, 4, 6], [WIDE, 4, 6], [WIDE, 0, 6], [26, 0, 6]); sheet("#aeb5b3", [26, 4, 27], [26, 4, 6], [26, 0, 6], [26, 0, 27]);
    for (let a = 0; a < 6.28; a += .01) { const [x, y] = onto(GLOVE[0] + 7.6 * Math.cos(a), 4, GLOVE[2] + 7.6 * Math.sin(a)); g.fillStyle = "#c6cbca"; g.fillRect(Math.round(x), Math.round(y), 1, 1); }
    // Black tape: the loop, a fork across the middle, a mark beside each post, and two bars by the glove
    const tape = (x, z) => { const s = shrink(z), w = Math.max(2, Math.round(1.1 * s * FINE)), h = Math.max(1, Math.round(.9 * s * s * FINE)), [a, b] = onto(x, 0, z); g.fillStyle = "#1d2022"; g.fillRect(Math.round(a - w / 2), Math.round(b - h / 2), w, h); };
    for (let d = 0; d < LAP; d += .25) tape(...road(d));
    for (let i = 0; i <= 200; i++) { const t = i / 200, u = 1 - t; tape(u * u * u * 0 + 3 * u * u * t * -34 + 3 * u * t * t * -16 + t * t * t * -4, u * u * u * 6 + 3 * u * u * t * 5 + 3 * u * t * t * 50 + t * t * t * 61); }
    for (const q of STONES) { const [x, z] = road(q.d), n = Math.hypot(q.x - x, q.z - z); for (let i = 0; i < 6; i += .25) tape(x + (q.x - x) * i / n, z + (q.z - z) * i / n); }
    for (const z of [17, 20.5]) for (let x = 17; x < 21; x += .25) tape(x, z);
    // Little superhero plushies, left on the table as they were that day
    for (const [x, z, a, b] of [[-5, 34, "#3f6fae", "#c04a42"], [1, 31, "#6fa35f", "#5b3f55"]]) {
      const [px, py] = onto(x, 0, z).map(Math.round), q = (color, dx, dy, w, h) => { g.fillStyle = color; g.fillRect(px + dx, py + dy, w, h); };
      q("#c3c9c7", 0, 0, 13, 1); q(a, 0, -6, 12, 5); q(a, 1, -7, 10, 7); q(b, 8, -7, 3, 7); q(b, 11, -6, 1, 5);
    }
  }
  // Inside the Nest: a TV with the game on, and the counter of Blue Chip Cafe. It has the finer pixels too.
  const HOCKEY = now().getMonth() > 8 || now().getMonth() < 4; // The Canucks through the winter, the Whitecaps in summer
  const cookie = (kind, R, bites = 0) => { // Kinds: chocolate with a slab of white chocolate, candy, and chocolate chip
    const n = R * 2 + 1, [c, cg] = make(n, n), [base, light, dark] = [["#5f3727", "#7a4a38", "#44251a"], ["#d79d58", "#e8b873", "#b67c3c"], ["#cf9350", "#e2ae6a", "#a96f35"]][kind];
    const p = (color, x, y, w = 1, h = 1) => { cg.fillStyle = color; cg.fillRect(x, y, w, h); };
    for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) if (x * x + y * y <= R * R + R * .6) p(x + y > R * .8 ? dark : x + y < -R * .7 || (x * 7 + y * 5 + 99) % 11 === 0 ? light : base, x + R, y + R);
    const at = (f) => Math.round(f * n), bit = Math.max(1, Math.round(n / 7));
    if (kind === 0) { p("#d9c08a", at(.28), at(.3), at(.46), at(.38)); p("#f6ebc8", at(.28), at(.3), at(.42), at(.32)); }
    else [[.3, .2], [.62, .16], [.16, .5], [.46, .44], [.74, .46], [.3, .74], [.6, .72]].forEach(([x, y], i) => p(kind === 1 ? ["#e8433f", "#ffd23f", "#3f9e5f", "#ff8a2b", "#4a8dff", "#ff8fb0", "#ffd23f"][i] : "#4a2a1c", at(x), at(y), bit + 1, bit));
    cg.globalCompositeOperation = "destination-out";
    const edge = [0, .04, .3, .55][bites], marks = bites === 1 ? [[.38, .2], [.64, .2]] : [[.16, .2], [.5, .22], [.84, .2]]; // Bitten from the left, with a neat scalloped edge
    if (bites) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if ((bites > 1 && i < edge * n) || marks.some(([y, size]) => Math.hypot(i - edge * n, j - y * n) < size * n)) p("#000", i, j);
    return c;
  };
  const COOKIE = [0, 1, 2, 3].map((bites) => cookie(0, 9, bites));
  const [cafe, eg] = make(110 * FINE, (G - 42) * FINE);
  g = eg; g.scale(FINE, FINE); g.translate(-NEST, -42);
  {
    const X = NEST, T = 1 / FINE;
    // Timber on the left, pale tiles behind the counter
    r("#d3a56f", X, 46, 58, 70); for (let x = X + 3; x < X + 58; x += 4) { r("#bd8d57", x, 46, T * 2, 70); r("#e2b983", x + T * 2, 46, T, 70); }
    r("#eef1ef", X + 58, 42, 52, 74); for (let y = 66; y < 116; y += 3) r("#dbe1e0", X + 58, y, 52, T); for (let y = 7; y < 24; y++) for (let x = 0; x < 9; x++) r("#dbe1e0", Math.min(X + 109, X + 58 + x * 6 + (y % 2) * 3), 45 + y * 3, T, 3);
    r("#c67d3e", X + 46, 42, 64, 3); r("#8f5527", X + 46, 45, 64, 1); r("#5b4740", X, 46, 58, 2); r("#46352f", X, 48, 58, T * 2); r("#a9713f", X + 57, 48, 1, 68);
    // The logo: thick letters in an arch over a handwritten Cafe. Each letter has its middle, its tilt and its strokes.
    const [name, ng] = make(124, 58), k = 108 / 498;
    ng.setTransform(k, 0, 0, k, 8 - 56 * k, 1 - 209 * k); ng.strokeStyle = "#344b9e"; ng.lineWidth = 17.5;
    for (const [x, y, tilt, d] of [
      [93, 287, -21, "M-14-44V44M-14-35H3Q14-35 14-19Q14-3 2-3H-14M2-3Q15-3 15 16Q15 35 3 35H-14"], [158, 266, -14, "M-10-44V44M-10 35H21"], [212, 257, -7, "M-17-44V17Q-17 35 0 35Q17 35 17 17V-44"], [276, 254, -2, "M-11-44V44M-11-35H21M-11 0H17M-11 35H21"],
      [354, 257, 4, "M17-13V-18Q17-35 0-35Q-17-35-17-18V18Q-17 35 0 35Q17 35 17 18V13"], [415, 267, 10, "M-18-44V44M18-44V44M-18 0H18"], [468, 278, 15, "M0-44V44"], [520, 290, 21, "M-14-44V44M-14-35H2Q15-35 15-16Q15 3 2 3H-14"],
    ]) { ng.save(); ng.translate(x, y); ng.rotate(tilt * Math.PI / 180); ng.stroke(new Path2D(d)); ng.restore(); }
    ng.lineWidth = 12.5; ng.lineCap = ng.lineJoin = "round";
    ng.stroke(new Path2D("M250 372C248 354 232 358 226 376C218 400 230 418 246 412C254 409 260 403 265 397M290 387C280 380 268 388 268 400C268 414 282 414 289 402M291 384C288 396 286 412 296 412C302 411 306 405 310 398C326 386 336 368 328 361C318 356 313 384 313 410C313 428 311 436 316 434C326 430 326 413 317 409C326 409 333 404 340 400C356 398 362 386 352 384C342 383 338 396 342 406C348 416 366 412 378 397"));
    const ink = ng.getImageData(0, 0, 124, 58);
    for (let i = 3; i < ink.data.length; i += 4) ink.data[i] = (ink.data[i] - 70) * 1.9; // Firmer edges
    ng.putImageData(ink, 0, 0); eg.drawImage(name, X + 63, 49, 124 / FINE, 58 / FINE);
    for (const x of [70, 91]) r("#344b9e", X + x, 62 + T, 6 + T, T);
    // Menus
    for (let i = 0; i < 3; i++) {
      const x = X + 63 + i * 14.5; r("#2a3237", x, 68, 13, 10 + T); r("#3a454b", x, 68, 13, T); r("#8fa4ff", x + 3, 69 + T, 7, T * 2);
      for (let k = 0; k < 4; k++) { r("#cfd8da", x + 1 + T, 71 + T * 2 + k * 5 / FINE, 4 + (i * 5 + k * 3) % 4, T); r("#ffd98f", x + 10, 71 + T * 2 + k * 5 / FINE, 5 / FINE, T); }
    }
    // The coffee machine and some cups
    r("#8a949a", X + 90, 90, 15, 11); r("#c5ced2", X + 90, 89, 15, 2); r("#5d676d", X + 91, 94, 13, 6); r("#2a3237", X + 93, 93, 3, 2); r("#2a3237", X + 99, 93, 3, 2); r("#ffffff", X + 93, 97, 3, 3); r("#ffffff", X + 99, 97, 3, 3); r("#ff6b5a", X + 103, 91.5, T * 2, T * 2);
    for (const [x, y] of [[91, 86], [94, 86], [97, 86], [92.5, 83.3], [95.5, 83.3]]) { r("#ffffff", X + x, y, 2.4, 2.7); r("#344b9e", X + x, y + 1, 2.4, 1); }
    // The counter, with cookies in its glass front
    r("#344b9e", X + 62, 102, 46, 14); r("#2a3c82", X + 62, 113, 46, 3); r("#b27d49", X + 61, 101, 48, 2); r("#d6a269", X + 61, 101, 48, T * 2);
    r("#fff3d6", X + 77, 104, 29, 10); r("#dfe9ec", X + 77, 108.6, 29, T); r("#ffffff", X + 77, 104, 29, T * 2);
    for (let i = 0; i < 12; i++) eg.drawImage(cookie((i + (i > 5)) % 3, 5), X + 78 + (i % 6) * 4.67, i > 5 ? 109.7 : 105, 11 / FINE, 11 / FINE);
    g.fillStyle = "rgba(255,255,255,.35)"; for (let i = 0; i < 10; i++) g.fillRect(X + 85 - i * .5, 104 + i, 2, 1);
    r("#4a62b8", X + 65, 105, 9, 7); r("#344b9e", X + 65 + T, 105 + T, 9 - T * 2, 7 - T * 2);
    // The TV's frame and its goal light
    r("#1b1f22", X + 4, 52, 40, 25); r("#59656b", X + 4, 52, 40, T); r("#1b1f22", X + 23, 49, 2, 3);
    r("#5f5a52", X, 48, 1, 68); r("#5f5a52", X + 109, 46, 1, 70);
  }
  // The rink or the pitch, seen from above, with a strip of the crowd over it. One pixel here is one of the finer ones.
  const [field, fg] = make(114, 69), TOPS = 15; // TOPS is how tall the strip is
  {
    const p = (c, x, y, w = 1, h = 1) => { fg.fillStyle = c; fg.fillRect(x, y + TOPS, w, h); };
    const ring = (c, cx, cy, R, when = () => true) => { for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) if (Math.abs(Math.hypot(x, y) - R) < .5 && when(cx + x)) p(c, cx + x, cy + y); };
    p("#16243f", 0, -TOPS, 114, 69);
    if (HOCKEY) {
      const inside = (x, y, r = 13) => { const dx = Math.max(r - x, x - (113 - r), 0), dy = Math.max(r - y, y - (52 - r), 0); return Math.hypot(dx, dy) <= r; };
      for (let y = 0; y < 53; y++) for (let x = 0; x < 114; x++) if (inside(x, y)) p([[-1, 0], [1, 0], [0, -1], [0, 1]].every(([a, b]) => inside(x + a, y + b)) ? "#f6fafc" : "#9fb2bf", x, y);
      p("#eea9a4", 11, 3, 1, 47); p("#eea9a4", 102, 3, 1, 47); p("#8fb4e3", 38, 1, 2, 51); p("#8fb4e3", 74, 1, 2, 51); p("#e88a84", 56, 1, 2, 51);
      ring("#a9c5ea", 57, 26, 8); for (const x of [24, 89]) for (const y of [13, 39]) { ring("#f3c5c1", x, y, 6); p("#e88a84", x, y); }
      for (const [x, net] of [[12, 7], [98, 103]]) { p("#bfe0f3", x, 22, 4, 9); p("#d8453b", net, 22, 4, 9); p("#ffffff", net + (net < 50 ? 1 : 0), 23, 3, 7); }
    } else {
      for (let i = 0; i < 8; i++) p(i % 2 ? "#4c9553" : "#549f5b", 1 + i * 14, 0, 14, 53);
      const line = "#bfe0bd";
      p(line, 5, 2, 104, 1); p(line, 5, 50, 104, 1); p(line, 5, 2, 1, 49); p(line, 108, 2, 1, 49); p(line, 57, 2, 1, 49); ring(line, 57, 26, 9);
      for (const x of [5, 91]) { p(line, x, 12, 18, 1); p(line, x, 40, 18, 1); p(line, x === 5 ? 22 : 91, 12, 1, 29); }
      for (const x of [2, 109]) p("#ffffff", x, 21, 3, 11);
    }
  }
  const people = (ink, rows) => { const [c, pg] = make(rows[0].length, rows.length); rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ink[ch]) { pg.fillStyle = ink[ch]; pg.fillRect(x, y, 1, 1); } })); return c; };
  const SERVER = [
    "..........HHHH..........", ".........HhHHHH.........", "......HHHHHHHHHHHH......", ".....HHhhHHHHHHHHHH.....", "....HHhhHHHHHHHHHHHH....", "....HHHHHHHHHHHHHHHH....", "....HHHSSSSSSSSSSHHH....",
    "....HHSSSSSSSSSSSSHH....", "....HSSSSSSSSSSSSSSH....", "...SSSSSSSSSSSSSSSSSS...", "...SSSSEESSSSSSEESSSS...", "....SSSEESSSSSSEESSS....", "....SPPSSSSSSSSSSPPS....", "....SSSSSSWWWWSSSSSS....",
    ".....SSSSSSSSSSSSSS.....", "......sSSSSSSSSSSs......", "........TTssssTT........", ".....TTTAATTTTAATTT.....", "....TTTTAAAAAAAATTTT....", "....TTTTAAAAAAAATTTT....", "....TTTTAAAAAAAATTTT....",
  ];
  const FACE = { H: "#2b1d1a", h: "#4a3230", S: "#c08a62", s: "#99663f", P: "#d98873", E: "#1d1824", W: "#ffffff", T: "#a9c0ee", A: "#344b9e" };
  const server = people(FACE, SERVER), serverBlink = people({ ...FACE, E: "#99663f" }, SERVER);
  // Two fans with their backs to us, in 22 and 33 for the hockey, or 13 and 24 for the soccer
  const KIT = HOCKEY ? { J: "#1d4289", j: "#17356d", C: "#2fa566", N: "#ffffff" } : { J: "#f4f6f8", j: "#d5dce3", C: "#8fc1e6", N: "#12284b" };
  const fans = [["#6b4a32", "#8a6342", "#f3c3a4", HOCKEY ? "22" : "13"], ["#1f1a1c", "#3a3236", "#d9a27c", HOCKEY ? "33" : "24"]].map(([H, h, S, number]) => {
    const c = people({ ...KIT, H, h, S }, [
      ".....HHHHHH.....", "...HHhhHHHHHH...", "..HHhhHHHHHHHH..", "..HhHHHHHHHHHH..", "..HHHHHHHHHHHH..", "..HHHHHHHHHHHH..", ".SHHHHHHHHHHHHS.", ".SHHHHHHHHHHHHS.", "..HHHHHHHHHHHH..", "...HHHHHHHHHH...", ".....SSSSSS.....",
      "...JJJJJJJJJJ...", "..JJJJJJJJJJJJ..", "..JJJJJJJJJJJJ..", "..JJJJJJJJJJJJ..", "..JJJJJJJJJJJJ..", "..JJJJJJJJJJJJ..", "..JJJJJJJJJJJJ..", "..JJJJJJJJJJJJ..", "..CCCCCCCCCCCC..", "..JJJJJJJJJJJJ..",
    ]);
    g = c.getContext("2d"); write(number, 5, 13, KIT.N); return { c, S };
  });
  g = wg;

  // The street after dark, and only its lights, for the reflections. Made again whenever another sign has loaded.
  const [after, ag] = make(W, G), [glow, lg] = make(W, G);
  const WARM = new Set(["#fffffe", "#c67d3e", "#9c5f2d","#ffdf9a", "#f0b965", "#ffdc95", "#fff1c9", "#edbb6d", "#dba765", "#d6a562", "#ffd98f", "#fff1c4", "#ffe9b8", "#d59c56", "#ffe6a8", "#ffe2a3", "#fff3d0", "#f9d795", "#ffecc4", "#ffe2a0", "#f3dfae", "#e3d3a4", "#b9a5f5", "#d8ccff", "#8f78dc", "#fffbe6", "#c99b5c", "#e9bd78"].map((c) => parseInt(c.slice(1), 16)));
  function darken() {
    const px = wg.getImageData(0, 0, W, G), lit = lg.createImageData(W, G), d = px.data;
    for (let i = 0; i < d.length; i += 4) {
      const x = i / 4 % W, y = Math.floor(i / 4 / W);
      if (d[i + 3] && (d[i + 3] < 255 || WARM.has(d[i] << 16 | d[i + 1] << 8 | d[i + 2]) || shine.some(([a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h))) for (let k = 0; k < 4; k++) lit.data[i + k] = d[i + k];
      else for (let k = 0; k < 3; k++) d[i + k] *= DARK.street[k];
    }
    ag.putImageData(px, 0, 0); lg.putImageData(lit, 0, 0);
    for (const x of lamps) for (const c of [ag, lg]) {
      for (let i = 0; i < 43; i++) { c.fillStyle = `rgba(255,220,140,${.3 - i * .0045})`; c.fillRect(Math.round(x + 8 - i * .3), G - 43 + i, Math.round(5 + i * .6), 1); }
      c.fillStyle = "#fffbe0"; c.fillRect(x + 8, G - 45, 5, 2);
    }
  }
  darken();

  // Strings of lights over the holidays: from, to and how high
  const BULBS = season !== "holidays" ? [] : [[113, 168, 92], [500, 586, 49], [685, 773, 62], [1147, 1262, 45]].flatMap(([a, b, y]) => Array.from({ length: Math.floor((b - a) / 5) + 1 }, (_, i) => [a + i * 5, y + (i % 4 === 2 ? 1 : 0)]))
    .concat([[788, 48], [986, 54]].flatMap(([x, h]) => [[0, 4], [-6, 14], [5, 13], [-9, 9], [9, 10], [-3, 20], [4, 23], [-8, 21], [9, 20], [0, 30]].map(([dx, dy]) => [x + dx, G - h + dy])));

  // The Magdalena Bay tour poster on the bedroom wall, 17 by 23 but drawn with finer pixels
  const poster = new Image();
  poster.src = "images/poster.png";

  // The bedroom behind the front of the house
  const HOME = 688, ROOM = 82, STEP = 705, BED = 740; // The house and its width, its front door, and where he sits
  const [room, rg] = make(ROOM, G - 62);
  {
    const b = (c, x, y, w, h) => { rg.fillStyle = c; rg.fillRect(x, y, w, h); };
    b("#eef2ee", 0, 0, ROOM, 54); b("#d9c3a0", 2, 1, 78, 48); b("#e6d3b3", 2, 1, 78, 2); for (let x = 8; x < 80; x += 8) b("#d2ba95", x, 3, 1, 44); b("#f1e6d0", 2, 46, 78, 2);
    b("#b58a5e", 2, 48, 78, 6); for (let x = 9; x < 80; x += 13) b("#9c744b", x, 48, 1, 6);
    // Window, with the rain outside
    b("#ffffff", 28, 8, 20, 20); b("#8fa9b5", 30, 10, 16, 16); b("#6f888b", 30, 20, 16, 6); b("#2f5146", 35, 15, 3, 11); b("#2f5146", 33, 19, 7, 7); b("#c9d8dd", 41, 12, 1, 3); b("#c9d8dd", 32, 13, 1, 3); b("#c9d8dd", 44, 18, 1, 3); b("#ffffff", 37, 10, 1, 16);
    b("#b9574a", 25, 7, 5, 24); b("#b9574a", 46, 7, 5, 24); b("#9a4439", 28, 7, 1, 24); b("#9a4439", 48, 7, 1, 24); b("#6b4c3a", 24, 6, 28, 1);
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
    for (let i = 0; i < 6; i++) { const y = 5 + [0, 1, 2, 2, 1, 0][i]; b("#7a6a55", 54 + i * 4, y, 4, 1); b(["#ffd36b", "#ff8fa0", "#8fe0c0"][i % 3], 55 + i * 4, y + 1, 2, 2); }
    // The bed
    b("#6b4427", 74, 26, 4, 25); b("#855836", 74, 26, 1, 25); b("#6b4427", 30, 37, 3, 14); b("#6b4427", 32, 47, 44, 3); b("#f4f1ea", 33, 40, 41, 7); b("#d9d4c8", 33, 46, 41, 1);
    b("#c3cdd3", 63, 32, 11, 9); b("#ffffff", 64, 32, 10, 8);
  }

  // The greenEats team comes out of the door behind the stall and lines up beside him
  const DOOR = 1369, SPOT = 1318;
  const mates = TEAM.mates.map((art, i) => ({ art, spot: SPOT + 17 * (i + 1), x: DOOR, out: 0, wait: i * 14, step: 0 }));
  let posed = false; // True once everyone is in place

  // The land behind, which moves at half speed. Each of its three layers has a height and a colour for
  // Vancouver's mountains, San Francisco's green hills and Toronto's flat lakeshore, and blends between them.
  const ridge = (y, a, p, q, d = 0, k = .22) => Array.from({ length: W }, (_, x) => y - Math.abs(Math.sin(x / p + d)) * a - Math.sin(x / q) * a * k);
  const LAND = [
    [ridge(44, 30, 97, 23), ridge(58, 26, 83, 27, 1), ridge(86, 0, 1, 1)],
    [ridge(62, 20, 71, 17), ridge(74, 20, 57, 19, 1), ridge(92, 0, 1, 1)],
    [ridge(80, 11, 43, 13), ridge(90, 10, 39, 15, 1), ridge(100, 3, 9, 31, 0, 1)],
  ];
  const mist = Array.from({ length: 32 }, () => [rnd() * W, 24 + rnd() * 60, 60 + rnd() * 160, 2 + rnd() * 5, .1 + rnd() * .22]);
  const ripples = Array.from({ length: 90 }, () => [rnd() * W, 88 + rnd() * 9, 8 + rnd() * 30]);
  /* ---------- The weather ---------- */

  // Vancouver, San Francisco, Toronto. The street fades from one to the next as he walks.
  const TONES = {
    sky: ["#a9bac0", "#9ccbe4", "#aebbc4"], band: ["#b7c6ca", "#c2e2ef", "#bcc8cf"], path: ["#8d979a", "#b3b1a8", "#dde5e9"], edge: ["#a3acae", "#cbc8bd", "#f7fafb"],
    land0: ["#97abb3", "#a9c8bb", "#98abb7"], land1: ["#83999f", "#8db283", "#8fa3af"], land2: ["#6f888b", "#739a68", "#7c8f98"],
    joint: ["#7d888b", "#9d9b92", "#c5d0d5"], kerb: ["#5d676b", "#8b8a83", "#a9b4ba"], road: ["#39444a", "#50585c", "#48545b"],
  };
  // Without the snow, Toronto is mild and dry
  if (!cold) Object.entries({ sky: "#b4cbd8", band: "#cbdbe2", path: "#a9aaa4", edge: "#c4c4bc", land2: "#7f9a7c", joint: "#94958f", kerb: "#7c7d78", road: "#474e52" }).forEach(([key, tone]) => { TONES[key][2] = tone; });
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  for (const key in TONES) TONES[key] = TONES[key].map(rgb);
  const air = { van: 0, sf: 0, to: 0, tone: {} }; // How much of each city is in the air; always adds up to 1
  const only = (n) => Math.max(0, n * 2 - 1); // For things that belong to one city: gone by halfway, so two never overlap
  function feel(x, dt) { // x is the middle of the view
    const part = (a, b) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
    const east = part(240, 470), west = part(540, 700), goal = { van: west, sf: 1 - east, to: east * (1 - west) }, was = air.van + "," + air.sf + "," + air.night; air.night = night;
    const pull = still || !air.tone.sky ? 1 : 1 - .955 ** dt; // The weather takes a moment to follow, however fast he goes
    for (const city in goal) { const gap = goal[city] - air[city]; air[city] = Math.abs(gap) < .002 ? goal[city] : air[city] + gap * pull; }
    if (was === air.van + "," + air.sf + "," + air.night && air.tone.sky) return;
    for (const key in TONES) air.tone[key] = `rgb(${[0, 1, 2].map((i) => Math.round(TONES[key][0][i] * air.van + TONES[key][1][i] * air.sf + TONES[key][2][i] * air.to))})`;
    const seen = `rgb(${air.tone.sky.match(/\d+/g).map((n, i) => Math.round(n * dim("sky")[i]))})`;
    document.documentElement.style.setProperty("--sky", seen); // The strip behind his name
    document.querySelector("meta[name=theme-color]").content = seen;
  }
  function veil(part, x, y, w, h) { // Darkens what has been drawn so far
    if (!night) return;
    v.globalCompositeOperation = "multiply"; dot(`rgb(${dim(part).map((n) => Math.round(n * 255))})`, x, y, w, h); v.globalCompositeOperation = "source-over";
  }
  const shade = (hex) => `rgb(${rgb(hex).map((n, i) => Math.round(n * dim("street")[i]))})`;
  const STARS = Array.from({ length: 80 }, (_, i) => [(i * 137.5) % 460, (i * 61) % 74, i % 7 === 0]);
  function drawStars(cam, w, t) { // And the moon, both behind the hills
    const back = Math.round(cam / 2), top = (x) => { const [van, sf, to] = LAND[0], i = Math.max(0, Math.min(W - 1, x + back)); return van[i] * air.van + sf[i] * air.sf + to[i] * air.to; };
    v.globalAlpha = night * (1 - .45 * only(air.van));
    for (let i = 0; i < STARS.length; i++) { const [sx, y, big] = STARS[i], x = Math.round((sx - cam / 12 + 920) % 460); if (x < w && y + 2 < top(x) && (still || (t / 500 + i * 3) % 23 > 1.5)) dot(big ? "#ffffff" : "#b9c8e6", x, y, 1, big ? 2 : 1); }
    v.globalAlpha = night;
    const mx = Math.round(w * .78);
    for (let x = -8; x <= 8; x++) { const n = Math.round(Math.sqrt(70 - x * x)), from = 17 - n, to = Math.min(17 + n, Math.floor(top(mx + x))); if (to > from) { dot("#f4ecd0", mx + x, from, 1, to - from); if (x > 1 && x < 5 && to > 16) dot("#d9cda6", mx + x, 12, 1, 4); if (x > -5 && x < -1 && to > 23) dot("#d9cda6", mx + x, 19, 1, 3); } }
    v.globalAlpha = 1;
  }
  function drawSky(cam, w, t) {
    const sun = only(air.sf), lake = only(air.to), snow = cold ? lake : 0, wet = only(air.van), back = Math.round(cam / 2);
    dot(air.tone.sky, 0, 0, w, H); dot(air.tone.band, 0, 22, w, 40);
    if (dusk) for (let i = 0; i < 9; i++) dot(`rgba(255,138,76,${.13 * dusk})`, 0, 18 + i * 6, w, 80 - i * 6);
    if (air.sf > .02 && night < 1) { // The sun climbs in and out of view, with a few small clouds
      const x = Math.round(w * .86), y0 = Math.round(14 - 32 * (1 - air.sf) + 90 * night); // It sets behind the hills
      for (let y = -8; y <= 8; y++) { const n = Math.round(Math.sqrt(70 - y * y)); dot("#ffe58f", x - n, y0 + y, n * 2, 1); }
      for (let y = -5; y <= 5; y++) { const n = Math.round(Math.sqrt(30 - y * y)); dot("#fff3c4", x - n, y0 + y, n * 2, 1); }
    }
    if (sun) {
      v.globalAlpha = sun;
      for (let i = 0; i < 4; i++) { const x = Math.round((i * 97 + (still ? 0 : t / 400)) % (w + 60)) - 40, y = 8 + (i * 13) % 26; dot("#f6fbfd", x, y, 26, 4); dot("#f6fbfd", x + 5, y - 3, 13, 3); dot("#dcecf3", x + 2, y + 4, 21, 1); }
      v.globalAlpha = 1;
    }
    LAND.forEach(([van, sf, to], n) => {
      const tone = air.tone["land" + n], high = (x) => Math.round(van[x + back] * air.van + sf[x + back] * air.sf + to[x + back] * air.to);
      for (let x = 0, y = high(0), end = 1; x < w; end++) { // One block for each flat stretch
        const next = end < w ? high(end) : -1;
        if (next === y) continue;
        dot(tone, x, y, end - x, G - y);
        if (n === 2 && snow) dot(`rgba(230,237,240,${snow})`, x, y, end - x, 1);
        x = end; y = next;
      }
      if (n === 1 && lake) { v.globalAlpha = lake; for (const [x, y, long] of ripples) if (x - back < w && x + long > back) dot("#a5b7c1", Math.round(x - back), Math.round(y), Math.round(long), 1); v.globalAlpha = 1; }
    });
    if (wet) for (const [x, y, long, h, a] of mist) if (x - back < w && x + long > back) dot(`rgba(196,208,211,${a * wet})`, Math.round(x - back), y, long, h);
    if (sun) for (let i = 0; i < 10; i++) { // Fog rolling over the hills
      const n = 60 + (i * 37) % 70, x = Math.round(((i * 71 + (still ? 0 : t / (70 + (i % 4) * 25))) % (w + 280)) - 140), y = 60 + (i * 19) % 40;
      v.fillStyle = `rgba(248,252,253,${.5 * sun})`; v.fillRect(x, y, n, 5); v.fillRect(x + 8, y - 3, n * .6, 3); v.fillRect(x + n * .3, y + 5, n * .55, 3);
    }
  }
  function drawGround(cam, w, t) { // Dry in the sun, snowy in Toronto, and wet with reflections in Vancouver
    const c = air.tone;
    dot(c.path, 0, G, w, 6); dot(c.edge, 0, G, w, 1); dot(c.kerb, 0, G + 6, w, 2); dot(c.road, 0, G + 8, w, H);
    for (let x = -(cam % 24); x < w; x += 24) dot(c.joint, x, G + 1, 1, 5);
    v.globalAlpha = .34 * air.van + .14 * air.to;
    for (let i = 0; i < H - G - 8; i++) { const wave = still ? 0 : Math.round(Math.sin(t / 420 + i * .8) * (i / 14) * (1 - air.sf)); v.drawImage(world, Math.max(0, cam + wave), G - 3 - i * 3, w, 1, 0, G + 8 + i, w, 1); }
    if (only(air.sf)) { v.globalAlpha = only(air.sf); for (let x = -(cam % 30); x < w; x += 30) dot("#e0bd52", x, G + 20, 16, 1); }
    if (cold && only(air.to)) { v.globalAlpha = only(air.to); for (let x = -(cam % 40) - 40; x < w; x += 40) { dot("#e6edf0", x, G + 8, 26, 1); dot("#e6edf0", x + 4, G + 9, 13, 1); } }
    v.globalAlpha = 1;
  }

  function drawSea(cam, w, t) {
    // The water and the pier
    const sea = PIER - cam;
    if (sea < w) {
      v.fillStyle = "#4b6a72"; v.fillRect(sea, G - 6, w, H); v.fillStyle = "#3d5b64"; v.fillRect(sea, G + 8, w, H);
      v.fillStyle = "#7f9ca2"; for (let i = 0; i < 26; i++) v.fillRect(sea + ((i * 53 + (still ? 0 : t / 260)) % 190), Math.round(G - 4 + i * 1.5), 6 + (i % 4) * 3, 1);
      v.fillStyle = "#4d3d30"; for (let i = 0; i < 4; i++) v.fillRect(sea + 6 + i * 15, G + 4, 3, 16);
      v.fillStyle = "#8a7058"; v.fillRect(sea - 6, G, 62, 5); v.fillStyle = "#6d563f"; v.fillRect(sea - 6, G + 5, 62, 2); for (let i = 0; i < 12; i++) v.fillRect(sea - 2 + i * 5, G, 1, 5);
      dot("#2a3237", BEACON - cam, G - 6, 2, 6); dot("#2a3237", BEACON - 1 - cam, G - 1, 4, 1); // The foot of the lamp, which the water just covered
    }
  }
  function drawDockLight(cam, w, t) { // Where the light lands: the last few planks, and the water he jumps into
    if (BEACON - 30 - cam > w) return;
    const x = BEACON + 10 - cam;
    for (let i = 37; i < 43; i++) dot(`rgba(255,222,144,${.2 + .1 * night - i * .0043})`, Math.round(x - 2 - i * .3), G - 43 + i, Math.round(5 + i * .6), 1);
    if (!night) return;
    for (let i = 0; i < 24; i++) dot(`rgba(255,214,130,${.5 * night * (1 - i / 24)})`, x + 1 - i, G, 1, i < 3 ? 7 : 5);
    for (let i = 0; i < 13; i++) { // Broken up by the waves
      const wave = still ? 0 : Math.round(Math.sin(t / 380 + i * 1.7) * 2), long = 16 - i;
      dot(`rgba(255,220,140,${.55 * night * (1 - i / 13)})`, x + 3 + wave + (i % 3), G + i * 2, long, 1);
    }
  }

  /* ---------- The stops ---------- */

  const nav = document.getElementById("stops");
  const groups = {};
  function group(name) {
    if (!groups[name]) {
      const box = groups[name] = document.createElement("div");
      box.setAttribute("role", "group"); box.setAttribute("aria-label", name);
      nav.append(box);
    }
    return groups[name];
  }
  const stops = [...document.querySelectorAll("main section")].map((el) => {
    const stop = { el, x: +el.dataset.x, view: el.dataset.view.split(",").map(Number), button: document.createElement("button") };
    stop.button.type = "button";
    stop.button.textContent = el.dataset.name;
    stop.button.addEventListener("click", (e) => { me.to = stop.x + 34; show(stop); if (e.detail) stop.button.blur(); }); // After a click or tap, the space bar is for jumping again
    group(el.dataset.group).append(stop.button);
    const img = el.querySelector("img[data-snap]");
    if (img) {
      const [x, y, n = 44] = img.dataset.snap.split(",").map(Number);
      const clock = x < CLOCK[0] - 7 && x + n > CLOCK[0] + 7, size = clock ? FINE : 1, [c, cg] = make(n * size, n * size);
      cg.scale(size, size); cg.imageSmoothingEnabled = false;
      const snap = () => {
        cg.fillStyle = "#97abb3"; cg.fillRect(0, 0, n, n); cg.drawImage(world, -x, -y);
        if (clock) drawHands(cg, CLOCK[0] - x, CLOCK[1] - y);
        img.src = c.toDataURL();
      };
      snap(); if (clock) setInterval(snap, 30000);
    }
    return stop;
  });
  const hint = document.getElementById("hint") ?? document.createElement("p"); // An older copy of the page has no place for it
  hint.textContent = matchMedia("(max-width: 640px), (pointer: coarse)").matches ? "Tap to walk, hold to steer, double tap to jump" : "Arrow keys or a click to walk, space to jump";

  let near = null;
  function show(stop) {
    near = stop;
    for (const s of stops) { s.el.hidden = s !== stop; s.button.setAttribute("aria-pressed", s === stop); }
    nav.scrollTo({ left: stop.button.offsetLeft - (nav.clientWidth - stop.button.offsetWidth) / 2, behavior: still ? "auto" : "smooth" }); // On phones the names are wider than the screen
  }

  /* ---------- Walking ---------- */

  const view = document.getElementById("view"), box = view.parentElement;
  const page = view.getContext("2d"), [sheet, sg] = make(1, 1); // The sheet is for things that fade in and out together
  let v = page; // Whichever of the two is being drawn on
  let scale = 3, across = 0;
  function fit() {
    box.style.height = "";
    scale = Math.max(2, Math.round(box.clientHeight / H));
    across = Math.min(W, Math.ceil(box.clientWidth / scale)); view.width = across * FINE; view.height = H * FINE;
    sheet.width = view.width; sheet.height = view.height;
    for (const c of [page, sg]) { c.scale(FINE, FINE); c.imageSmoothingEnabled = false; }
    view.style.imageRendering = scale * devicePixelRatio < FINE ? "auto" : ""; // Too few dots on the screen for the finer pixels: blend them instead of dropping some. The street stays crisp
    view.style.width = across * scale + "px"; view.style.height = box.style.height = H * scale + "px";
  }
  addEventListener("resize", fit);
  let measured = box.clientWidth;
  if (window.ResizeObserver) new ResizeObserver(() => { if (box.clientWidth !== measured) { measured = box.clientWidth; fit(); } }).observe(box); // A scrollbar coming or going changes the width too

  const [REST, KICK, BLINK] = MAXILLION_SPRITES.diver;
  const me = { x: 200, to: 200, y: 0, dir: 1, step: 0, dive: 0, sit: 0, room: 0, door: 0, up: 0, inside: false, here: 0, hall: 0, gate: 0, hop: 0, rise: 0, cafe: false, nest: 0, ajar: 0, enter: 0, enterStep: 0, order: 0, cookie: -1, reach: 0, goal: 0 };
  const clamp = (n, low, high) => Math.max(low, Math.min(high, n));

  // The camera follows the sprite, then slides over to fit the whole section in once it stops.
  // On the way somewhere it never backs up or overshoots, even when the sprite does to use the front door.
  const atHome = (x) => x > HOME + 4 && x < HOME + ROOM - 4, atNest = (x) => x > 1006 && x < 1100;
  const closestTo = (x) => stops.reduce((a, b) => Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a);
  let cam = 0, look = 0, slide = 0;
  function aim(dt) {
    const w = across, follow = clamp(me.x - w / 2, 0, W - w), trip = Math.abs(me.to - me.x) > 1 ? Math.sign(me.to - me.x) : 0;
    const end = atHome(me.to) ? BED : me.to, [from, to] = end > PIER - 32 ? [PIER - 32, EDGE + 18] : closestTo(end).view, spare = Math.min(6, (w - to + from) / 2);
    let rest = end - w / 2; // Where the camera will settle. Out on the pier, that is where he can see the end of it
    rest = spare >= 0 ? clamp(rest, to + spare - w, from - spare) : clamp(rest, from, to - w); // Too narrow for all of it: as much as fits
    rest = clamp(clamp(rest, end + 16 - w, end - 16), 0, W - w); // But never lose the sprite
    const pull = still ? 1 : Math.min(1, .1 * dt);
    if (me.dive) look = follow + slide;
    else if (!trip) look = finger === null ? look + (rest - look) * pull : follow + slide * (1 - pull / 2); // Centre him while a finger leads, so there is always street ahead
    else {
      let next = follow + slide * (1 - pull);
      if (!held.size && finger === null) next = trip > 0 ? Math.min(next, rest) : Math.max(next, rest);
      look = trip > 0 ? Math.max(next, look) : Math.min(next, look);
    }
    look = clamp(look, 0, W - w); slide = look - follow; cam = Math.round(look);
  }
  const drops = Array.from({ length: 150 }, () => [Math.random() * 900, Math.random() * H, 3 + Math.random() * 3, Math.random()]);
  const KEYS = { ArrowLeft: -1, a: -1, ArrowRight: 1, d: 1 };
  const held = new Set();
  let finger = null, led = 0, walked = false; // Where a finger is held on the street, which way it was leading him, and whether it has

  function drawMe(cam, t) {
    v.save();
    v.translate(Math.round(me.x - cam), Math.round(G - 24 + me.y));
    if (me.dir < 0 && me.sit < 1 && !posed) v.scale(-1, 1);
    if (me.dive || (me.hop && !me.sit && !posed)) { v.drawImage(KICK, -12, 0); if (!me.dive && me.cookie >= 0 && me.cookie < BITE * 4) v.drawImage(COOKIE[Math.floor(me.cookie / BITE)], 5, 15.7, 19 / FINE, 19 / FINE); }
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
      const pace = me.step || me.enterStep, walking = pace > 0, foot = Math.floor(pace / 5) % 2, holds = me.cookie >= 0 || me.reach > 0, blink = Math.floor(t / 150) % 26 === 0, img = holds ? EMPTY[+blink] : blink ? BLINK : REST;
      v.drawImage(img, 0, 0, 24, 26, -12, walking && foot ? -1 : 0, 24, 26);
      v.drawImage(img, 0, 26, 11, 3, -12, 26 - (walking && foot ? 2 : 0), 11, 3);
      v.drawImage(img, 11, 26, 13, 3, -1, 26 - (walking && !foot ? 2 : 0), 13, 3);
      if (holds) drawCookie(walking && foot ? -1 : 0);
    }
    v.restore();
  }

  /* ---------- Blue Chip Cafe ---------- */

  const BAR = 1049, BITE = 150; // Where he stands at the counter, and how long between bites. There are four
  const swing = (n, a = 0, b = 1) => { const k = clamp((n - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); }; // Starts and stops gently
  const EMPTY = [REST, BLINK].map((img) => { const [c, cg] = make(img.width, img.height); cg.drawImage(img, 0, 0); cg.clearRect(17, 21, 3, 3); return c; }); // Without the hand that holds the cookie
  function limb(x, y, hx, hy, color, shadow) { // An arm, from the shoulder to the hand
    const n = Math.ceil(Math.hypot(hx - x, hy - y) * 2), third = (n) => Math.round(n * FINE) / FINE;
    for (const [c, down] of [[shadow, 2 / 3], [color, 0]]) for (let i = 0; i <= n; i++) dot(c, third(x + (hx - x) * i / n - 1.5), third(y + (hy - y) * i / n - 1.5 + down), 3, 3);
  }
  function drawCookie(up) { // His arm and the cookie, wherever he goes, until it is gone. Everything is placed by its spot on his sprite.
    const third = (n) => Math.round(n * FINE) / FINE, bite = Math.floor(me.cookie / BITE), since = me.cookie - bite * BITE, eating = bite > 0, last = bite === 4;
    const mix = (a, b, k) => a.map((n, i) => n + (b[i] - n) * k), side = [18.5, 22.5], hold = [19.5, 21.5];
    let hand = me.cookie < 0 ? side : last ? mix(hold, side, swing(since, 16, 42)) : hold;
    if (eating) hand = mix(hand, [15.4 - bite * 1.2, 21.2], swing(since, 0, 16) - swing(since, 24, 44)); // Up to his mouth and back
    hand = mix(hand, [22, 11.8], swing(me.reach)); // Up to the counter
    v.save(); v.translate(-12, up);
    if (eating && since < 100) { // Opens wide, then chews
      dot("#f8c9a0", 9, 17, 4, 2);
      if (since < 18) dot("#a8484a", 10, 17, 2, 2); else dot("#a8484a", 10, Math.floor(since / 9) % 2 ? 18 : 17 + 1 / 3, 2, 2 / 3);
    }
    limb(15.8, 22.2, hand[0], hand[1], "#4d549c", "#363b78");
    const [x, y] = hand.map(third), left = eating && since < 16 ? bite - 1 : Math.max(0, bite); // How many bites are out of it
    if (me.cookie >= 0 && left < 4) v.drawImage(COOKIE[left], third(x + .7 - 19 / 6), third(y - 3.2 - 19 / 6), 19 / FINE, 19 / FINE);
    dot("#dd9f77", x - 1.5, y + 1, 3, 2 / 3); dot("#f8c9a0", x - 1.5, y - 1, 3, 2); dot("#f8c9a0", x - 1, y - 2, 1, 1);
    if (eating && since >= 16 && since < 40) for (let i = 0; i < 3; i++) dot("#7a4a38", third(11 + i * 1.4 - (since - 16) * .03 * (1 - i)), third(19 + i * .4 + (since - 16) ** 2 * .016), 2 / FINE, 2 / FINE); // Crumbs
    v.restore();
  }  // Three a side and two goalkeepers. Everyone keeps to their own patch, which moves up and down with the play.
  const OURS = [[46, 13], [40, 40], [62, 26]], THEIRS = [[78, 12], [71, 43], [84, 37]];
  function drawGame(t, goal) { // What is on the TV
    v.save(); v.translate(NEST + 5 - cam, 53); v.scale(1 / FINE, 1 / FINE);
    if (goal) {
      const [team, trim] = HOCKEY ? ["#1d4289", "#2fa566"] : ["#12284b", "#8fc1e6"];
      dot(team, 0, 0, 114, 69); dot(trim, 0, 55, 114, 6); dot("#ffffff", 0, 53, 114, 2);
      v.scale(6, 6); say("GOAL", 2, 2.5, "#ffffff"); v.restore(); return;
    }
    v.drawImage(field, 0, 0);
    const big = (text, x) => { v.save(); v.translate(x, 1); v.scale(2, 2); say(text, 0, 0, "#ffffff"); v.restore(); };
    const team = (text, x) => { for (const ch of text) { const n = TALL[ch].length / 7; [...TALL[ch]].forEach((b, i) => b === "1" && dot("#ffffff", x + i % n, 3 + Math.floor(i / n), 1, 1)); x += n + 1; } };
    team("VAN", HOCKEY ? 20 : 5); dot(HOCKEY ? "#3f74d6" : "#8fc1e6", 0, 12, 114, 2);
    if (HOCKEY) { big(me.goal || still ? "7" : "6", 42); dot("#ffffff", 54, 5, 6, 2); big("0", 66); team("MIN", 79); dot("#2f9c62", 57, 12, 57, 2); }
    const beat = still ? 1 : t / 1000, cue = still || me.goal ? 0 : me.order, k = (a, b) => { const n = clamp((cue - a) / (b - a), 0, 1); return n * n * (3 - 2 * n); };
    const push = Math.sin(beat * .7) * (1 - k(110, 190)) + k(110, 190); // They all go forward for the goal
    const place = ([x, y], i, far) => [x + push * far + 3 * Math.sin(beat * 1.1 + i * 2.4), y + 2.5 * Math.sin(beat * 1.4 + i * 1.7)];
    const ours = OURS.map((at, i) => place(at, i, 13)), theirs = THEIRS.map((at, i) => place(at, i + 3, 5));
    const pass = beat / 1.5, n = Math.floor(pass), go = Math.min(1, (pass - n) * 3), from = ours[(n + 2) % 3], to = ours[n % 3], foot = (at) => [at[0] + 5, at[1] + 3];
    let ball = foot(from).map((a, i) => a + (foot(to)[i] - a) * go);
    ball = ball.map((a, i) => a + (foot(ours[2])[i] - a) * k(150, 185)); // To the one in the middle, who shoots
    ball = ball.map((a, i) => a + ([HOCKEY ? 105 : 110, 24][i] - a) * clamp((cue - 236) / 20, 0, 1));
    const player = ([x, y], shirt, head, legs) => {
      x = Math.round(x); y = Math.round(y) + TOPS;
      dot("rgba(20,40,60,.2)", x - 2, y + 4, 6, 1); dot(legs, x - 1, y + 2, 1, 2); dot(legs, x + 1, y + 2, 1, 2);
      dot(shirt, x - 2, y - 2, 5, 4); dot(head, x - 1, y - 5, 3, 3);
      if (HOCKEY) dot("#7a5c3c", x + 3, y + 3, 3, 1);
    };
    const all = [...ours, ...theirs].map((at, i) => [at, i < 3 ? (HOCKEY ? "#2456b5" : "#ffffff") : HOCKEY ? "#1f7a4d" : "#1c2b4a", HOCKEY ? (i < 3 ? "#122c5e" : "#b3202c") : "#5a3b28", HOCKEY ? "#2a3237" : i < 3 ? "#12284b" : "#e8edf2"]);
    all.push([[HOCKEY ? 14 : 9, 26 + Math.sin(beat)], ...(HOCKEY ? ["#2456b5", "#122c5e", "#2a3237"] : ["#ffb53d", "#5a3b28", "#12284b"])], [[HOCKEY ? 100 : 105, 26 + 2 * Math.sin(beat * 1.3) * (1 - k(200, 236)) + 5 * k(236, 250)], ...(HOCKEY ? ["#1f7a4d", "#b3202c", "#2a3237"] : ["#ff7ab0", "#5a3b28", "#1c2b4a"])]);
    all.sort((a, b) => a[0][1] - b[0][1]).forEach((one) => player(...one));
    const [bx, by] = ball.map(Math.round);
    if (HOCKEY) dot("#14171a", bx, by + TOPS, 3, 2); else { dot("rgba(20,40,30,.35)", bx, by + TOPS + 2, 3, 1); dot("#ffffff", bx, by + TOPS - 1, 3, 3); }
    v.restore();
  }  function drawCafe(cam, t) {
    const X = NEST - cam, goal = me.goal > 0 && me.goal < 210, cheer = goal ? Math.min(1, me.goal / 8) : 0;
    v.drawImage(cafe, X, 42, 110, G - 42);
    dot("#c9c4b8", X, G, 110, 6); dot("#dedad0", X, G, 110, 1); for (let x = 12; x < 110; x += 14) dot("#b8b2a5", X + x, G + 1, 1, 5);
    drawGame(t, goal);
    if (goal) { v.globalAlpha = .28 * cheer; for (const n of [3, 5]) dot("#ff5a4a", X + 24 - n, 50 - n / 2, n * 2, n); v.globalAlpha = 1; }
    dot(goal ? "#ff4b3e" : "#7c2f2a", X + 22.7, 49, 8 / 3, 2);
    // The server reaches into the case and hands him one
    v.drawImage(Math.floor(t / 140 + 9) % 31 === 0 ? serverBlink : server, X + 63, 80);
    const o = me.order;
    if (me.treat && !still && o > 24 && o < 152) { // Up from behind the counter, over to him, and back
      const over = swing(o, 58, 90) - swing(o, 106, 132), cx = 66.5 - 8.8 * over, cy = 107 - 8.4 * (swing(o, 24, 50) - swing(o, 128, 150)) + 2 * over * over, third = (n) => Math.round(n * FINE) / FINE;
      v.save(); v.beginPath(); v.rect(0, 0, across, 101); v.rect(0, 0, X + 61, H); v.clip(); // The counter hides what is behind it
      limb(X + 69, 99.5, X + cx + 4, cy + 1, FACE.T, "#86a0d6");
      if (!me.served) v.drawImage(COOKIE[0], X + third(cx - 19 / 6), third(cy - 19 / 6), 19 / FINE, 19 / FINE);
      const hx = X + third(cx + 2.4), hy = third(cy - .4); dot(FACE.s, hx, hy + 2, 3, 1); dot(FACE.S, hx, hy, 3, 7 / 3);
      v.restore();
    }    fans.forEach(({ c, S }, i) => { // They jump up when we score
      const x = X + 2 + i * 17, up = cheer * (2 + Math.round(Math.abs(Math.sin(t / 130 + i * .9)) * 3));
      if (cheer) for (const side of [0, 14]) { dot(KIT.J, x + side, 96 - up, 2, 11); dot(S, x + side, 94 - up, 2, 2); }
      v.drawImage(c, x, 90 - up);
    });
    dot("#8a5a34", X + 1, 109, 36, 3); dot("#a9713f", X + 1, 109, 36, 1); for (const x of [3, 32]) dot("#5d4028", X + x, 112, 3, 4);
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
      const y = G + 5 - img.height - Math.round(5 * (1 - mate.out) + (posed ? me.hop : 0)) - // They jump for the photo with him
        (mate.step && Math.floor(t / 110) % 2 ? 1 : 0);
      v.globalAlpha = mate.out; v.drawImage(img, x, y); v.globalAlpha = 1;
    }
  }

  /* ---------- The parking robot ---------- */

  // It drives up and down the road, reads the plates, brakes at the crossing for him, then curves around
  const CARS = [{ x: 1461, plate: "UBC 353", c: "#a9473f" }, { x: 1555, plate: "MAX 100", c: "#4f7d9c" }], CROSS = 1506;
  const bot = { x: still ? CROSS - 46 : 1442, way: 1, dir: 1, v: 0, wait: 0, pass: false, brake: still, aside: 0, sees: false, reads: null };
  function moveBot(dt) {
    const gap = me.x - bot.x, ahead = gap * bot.dir, there = me.x > 1396 && me.x < 1616;
    if (ahead < -20 || ahead > 64) bot.pass = false;
    bot.sees = there && ahead > 0 && ahead < 64;
    bot.reads = bot.sees ? null : CARS.find((car) => (car.x - bot.x) * bot.dir > 10 && (car.x - bot.x) * bot.dir < 44) || null;
    if (still) return;
    bot.brake = there && !bot.pass && ahead > -6 && ahead < 55;
    bot.wait = bot.brake && !me.step ? bot.wait + dt : 0;
    if (bot.wait > 170) bot.pass = true;
    if (bot.x > 1566) bot.way = -1; else if (bot.x < 1434) bot.way = 1;
    bot.v += ((bot.brake ? 0 : bot.way * .65) - bot.v) * Math.min(1, .06 * dt); // Eases off, stops and pulls away gently
    bot.x += bot.v * dt;
    if (Math.abs(bot.v) > .05) bot.dir = Math.sign(bot.v);
    const near = clamp(1 - Math.abs(gap) / 46, 0, 1), curve = there && !bot.brake ? near * near * (3 - 2 * near) : 0;
    bot.aside += (curve - bot.aside) * Math.min(1, .2 * dt);
  }
  function drawCrossing(cam) { // White stripes and red stop lines, as in the simulation, widening towards the viewer
    if (CROSS - 45 - cam > across || CROSS + 45 - cam < 0) return;
    for (let y = 0; y < 23; y++) {
      const s = 1 + y / 60, line = (c, at, w) => dot(c, CROSS - cam + at * s, G + 9 + y, w * s, 1);
      for (let i = 0; i < 6; i++) line("#e9eeea", -23.5 + i * 8.4, 5);
      line("#d8382c", -33, 2.5); line("#d8382c", 30.5, 2.5);
    }
  }
  const dot = (c, x, y, w, h) => { v.fillStyle = c; v.fillRect(x, y, w, h); };
  const long = (text) => [...text].reduce((sum, ch) => sum + wide(ch) + 1, -1);
  const say = (text, x, y, c) => { for (const ch of text) { [...GLYPH[ch]].forEach((b, n) => b === "1" && dot(c, x + n % wide(ch), y + Math.floor(n / wide(ch)), 1, 1)); x += wide(ch) + 1; } };
  const FOUND = "#7dffb0";
  function drawBot(cam) {
    const third = (n) => Math.round(n * 3) / 3, x = third(bot.x) - cam, y = G + 17 + third(9 * bot.aside), p = (c, dx, dy, w, h) => dot(c, x + (bot.dir > 0 ? dx : -dx - w), y + dy, w, h);
    const reach = bot.sees ? Math.max(0, Math.abs(me.x - bot.x) - 22) : 32;
    for (let i = 0; i < reach; i++) p(bot.sees ? "rgba(125,255,176,.3)" : "rgba(123,224,255,.22)", 10 + i, Math.round(-20 - i * .4), 1, Math.round(2 + i * .55));
    p("#e3c95a", -11, -10, 22, 6); p("#f4e08a", -11, -10, 22, 1); p("#c3a83f", -11, -5, 22, 2); p("#2a3237", -6, -8, 8, 2);
    p("#1b1f22", -9, -5, 6, 5); p("#1b1f22", 3, -5, 6, 5); p("#7d888b", -7, -3, 2, 1); p("#7d888b", 5, -3, 2, 1);
    p("#2a3237", 2, -18, 2, 8); p("#2a3237", -1, -23, 10, 6); p("#4a555b", -1, -23, 10, 1); p(bot.sees ? FOUND : "#7be0ff", 7, -21, 3, 3);
    p("#fff1c4", 10, -9, 1, 2); p(bot.brake ? "#ff4b4b" : "#7c2f2a", -12, -9, 1, 3);
  }
  const SMALL = 2 / 3; // The robot's labels and screen use finer pixels than the street
  function spot(x, y, w, h, label, top = y - 6) { // A detection box, with its label on top
    const n = Math.min(4, w / 3), m = Math.min(4, h / 3);
    for (const cx of [x, x + w - n]) for (const cy of [y, y + h - SMALL]) dot(FOUND, cx, cy, n, SMALL);
    for (const cx of [x, x + w - SMALL]) for (const cy of [y, y + h - m]) dot(FOUND, cx, cy, SMALL, m);
    const wide = long(label) + 4;
    v.save(); v.translate(x + w / 2 - Math.round(wide / 2) * SMALL, top); v.scale(SMALL, SMALL);
    dot(FOUND, 0, 0, wide, 7); say(label, 2, 1, "#0f1d24");
    v.restore();
  }
  function drawSpots(cam) {
    if (bot.sees) spot(Math.round(me.x - cam) - 13, G - 25 - Math.round(me.hop), 26, 31, "PERSON");
    else if (bot.reads) spot(Math.round(bot.reads.x - cam) - 6, G - 7, 12, 5, bot.reads.plate, G - 22);
  }
  const LAYERS = [4, 5, 3].map((n, i) => Array.from({ length: n }, (_, k) => [32 + i * 14, 15 + Math.round((k - (n - 1) / 2) * 5)]));
  function drawScreen(cam, t) { // The camera picture, the neural network and its answer
    const x = 2, y = 2, found = bot.sees || bot.reads, beat = found && !still ? Math.floor(t / 220) % 5 : -1;
    if (CROSS - 30 - cam > across || CROSS + 30 - cam < 0) return;
    v.save(); v.translate(CROSS - cam - 74 / 3, 43); v.scale(SMALL, SMALL);
    dot("#2a3237", 0, 0, 74, 44); dot("#0f1d24", x, y, 70, 40);
    dot("#6f888b", x + 3, y + 4, 22, 22); dot("#4a565b", x + 3, y + 20, 22, 6);
    if (bot.sees) v.drawImage(REST, 1, 0, 22, 22, x + 3, y + 4, 22, 22);
    else if (bot.reads) { dot(bot.reads.c, x + 6, y + 14, 16, 7); dot(bot.reads.c, x + 8, y + 9, 12, 5); dot("#9fb6bf", x + 9, y + 10, 10, 4); dot("#1b1f22", x + 6, y + 21, 4, 2); dot("#1b1f22", x + 18, y + 21, 4, 2); dot("#eef2ee", x + 10, y + 16, 8, 3); }
    else dot("rgba(123,224,255,.6)", x + 3 + (still ? 10 : Math.floor(t / 60) % 22), y + 4, 1, 22);
    v.lineWidth = .5;
    for (const i of [0, 1]) {
      v.strokeStyle = beat === i ? "rgba(125,255,176,.75)" : "rgba(123,224,255,.28)"; v.beginPath();
      for (const a of LAYERS[i]) for (const b of LAYERS[i + 1]) { v.moveTo(x + a[0] + 1, y + a[1] + 1); v.lineTo(x + b[0] + 1, y + b[1] + 1); }
      v.stroke();
    }
    LAYERS.forEach((layer, i) => layer.forEach((n, k) => dot(found && (i === 2 ? k === (bot.sees ? 0 : 1) : beat === i || beat === i + 1) ? FOUND : "#4f8aa0", x + n[0], y + n[1], 2, 2)));
    const text = bot.sees ? "PERSON" : bot.reads ? bot.reads.plate : "LOOKING";
    say(text, x + Math.round(35 - long(text) / 2), y + 31, found ? FOUND : "#7be0ff");
    v.restore();
  }

  /* ---------- Hedwig ---------- */

  // It follows the tape to each Infinity Stone, swings its arm over to pick it up, and carries on around to the glove
  const GOLD = { y: "#ffe08a", G: "#e0a93a", g: "#a8741f", d: "#6b4a16" };
  const [glove, gg] = make(17, 21);
  [
    "....yG.yG.yG.....", "....yG.yG.yG.yG..", "....yG.yG.yG.yG..", "....gg.gg.gg.yG..", "....yG.yG.yG.gg..", "...yyyyyyyyyyyyy.", "...GddGddGddGddg.",
    "yG.GddGddGddGddg.", "yGyGGGGGGGGGGGGg.", "GddGGGGGGGGGGGGg.", "GddGGGGGdddGGGGg.", ".GGGGGGGdddGGGg..", "..gGGGGGdddGGGg..", "...gGGGGGGGGGg...",
    "....ggggggggg....", "....yGGGGGGGg....", "....yGgGGGgGg....", "....yGGGGGGGg....", "...yGGgGGGgGGg...", "...yGGGGGGGGGg...", "...ggggggggggg...",
  ].forEach((row, y) => [...row].forEach((ch, x) => { if (GOLD[ch]) { gg.fillStyle = GOLD[ch]; gg.fillRect(x, y, 1, 1); } }));
  // n stones are in the glove. Each trip is six steps: drive out, reach, lift, drive on around, reach, lift.
  // d is how far along the loop it is; pose is where the arm points (from straight ahead), how far it reaches and how high the claw is
  const REST_ARM = [0, 11, 17], arm = { n: still ? 6 : 0, step: 0, t: 0, snap: 0, d: 0, from: 0, pose: REST_ARM, was: REST_ARM };
  function reach(d, x, z, h) {
    const [rx, rz] = road(d), a = facing(d), dx = x - rx - Math.cos(a) * MAST, dz = z - rz - Math.sin(a) * MAST, turn = Math.atan2(dz, dx) - a;
    return [Math.atan2(Math.sin(turn), Math.cos(turn)), Math.hypot(dx, dz), h];
  }
  function moveArm(dt) {
    if (still || Math.abs(me.x - 1726) > 125) return;
    if (arm.n === 6 && arm.step === 0) { // All six are in: a moment of glory, a snap, and they are back where they started
      arm.snap += dt;
      if (arm.snap > 210) { arm.n = 0; arm.snap = 0; }
      return;
    }
    const step = arm.step, stone = STONES[step === 5 ? arm.n - 1 : arm.n], stop = step < 3 ? stone.d - MAST : LAP;
    const pose = step % 3 === 0 ? REST_ARM : step < 3 ? reach(stop, stone.x, stone.z, step === 1 ? stone.tall : 17) : reach(stop, stone.to[0], stone.to[2], step === 4 ? stone.to[1] : 17);
    const time = step % 3 === 0 ? 44 + (stop - arm.from) / 1.35 : [0, 56, 24, 0, 52, 22][step];
    arm.t = Math.min(1, arm.t + dt / time);
    const t = arm.t, soft = (n) => { const k = clamp(n, 0, 1); return k * k * k * (k * (k * 6 - 15) + 10); };
    let turn = soft(t), rise = soft(t);
    if (step % 3 === 0) { // Pulls away, cruises and slows down, folding the arm as it leaves
      const e = Math.min(.5, 44 / time), go = t < e ? t * t / (2 * e) : t > 1 - e ? 1 - e - (1 - t) * (1 - t) / (2 * e) : t - e / 2;
      arm.d = arm.from + (stop - arm.from) * go / (1 - e); turn = rise = soft(t * time / 64);
    } else if (step % 3 === 1) { turn = soft(t / .75); rise = soft((t - .5) / .5); }
    arm.pose = pose.map((n, i) => arm.was[i] + (n - arm.was[i]) * (i < 2 ? turn : rise));
    if (t < 1) return;
    if (step === 4) arm.n++;
    if (step === 5) arm.d -= LAP;
    arm.step = (step + 1) % 6; arm.t = 0; arm.was = pose; arm.from = arm.d;
  }
  const [stage, stagePen] = make(108 * FINE, 52 * FINE);
  // Its name, drawn after the lettering cut into the real one
  const [plate, pg] = make(116, 62);
  pg.scale(.25, .25); pg.fillStyle = pg.strokeStyle = "#4a3019"; pg.lineCap = "round";
  for (const d of [
    "M15 24H69L61 38V198L72 213H18L27 198V38ZM75 17H124L117 31V206L130 223H77L84 206L83 31Z",
    "M148 68L176 92L173 113L143 130V148L155 158L177 145V155L148 178L121 156V92ZM143 90V114L154 107V98Z",
    "M220 3H255L253 15V156L262 166L238 174L230 161L210 173L191 156V95L217 73L230 81V15ZM213 95V146L230 151V104Z",
    "M260 76L273 65L285 73V147L297 157V76L309 65L320 73V147L331 155V76L344 65L356 75V151L331 180L313 161L295 180L262 151Z",
    "M366 81L379 69L391 78V168L400 178L367 186ZM379 33L392 47L379 61L366 47Z",
    "M426 59L440 66L456 57L453 71V200L410 238L403 223L430 196V160L414 169L398 153V84ZM420 82V143L430 147V87Z",
  ]) { // Filled in, then trimmed all round, so the strokes are light
    const letter = new Path2D(d);
    pg.globalCompositeOperation = "source-over"; pg.fill(letter, "evenodd");
    pg.globalCompositeOperation = "destination-out"; pg.lineWidth = d.startsWith("M15 24") ? 15 : 8; pg.stroke(letter); // The H starts out heavier
  }
  pg.globalCompositeOperation = "source-over"; pg.lineWidth = 7;
  pg.stroke(new Path2D("M10 98Q2 124 32 120Q70 114 128 88"));
  const tone = (c, k) => `rgb(${c.map((n) => Math.min(255, Math.round(n * k)))})`;
  const WOOD = [190, 148, 102], BLACK = [44, 50, 54], BLUE = [58, 108, 214], RED = [216, 54, 48], CLEAR = [214, 226, 229];
  const px = (c, x, y, w, h) => { pen.fillStyle = c; if (gliding) pen.fillRect(x, y, w, h); else pen.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
  // Something with its own place and direction: (x, z) on the table, turned by a
  const frameOf = (x, z, a) => { const c = Math.cos(a), s = Math.sin(a); return { c, s, at: (u, w, h) => [x + u * c - w * s, h, z + u * s + w * c] }; };
  function solid(f, [u0, u1], [w0, w1], [h0, h1], color, lid = true) { // A box; only the sides facing the viewer are drawn
    for (const [a, b, nu, nw] of [[[u0, w0], [u1, w0], 0, -1], [[u1, w0], [u1, w1], 1, 0], [[u1, w1], [u0, w1], 0, 1], [[u0, w1], [u0, w0], -1, 0]]) {
      const nx = nu * f.c - nw * f.s, nz = nu * f.s + nw * f.c, p = f.at(...a, h0);
      if (nx * -p[0] + nz * (-DEEP - p[2]) <= 0) continue;
      paint(tone(color, .84 - .1 * nz - .1 * nx), [f.at(...a, h1), f.at(...b, h1), f.at(...b, h0), p].map((q) => onto(...q)));
    }
    if (lid) paint(tone(color, 1.12), [[u0, w0], [u1, w0], [u1, w1], [u0, w1]].map((q) => onto(...f.at(...q, h1))));
  }
  const faces = (f, w) => { const p = f.at(0, w * 6, 0), n = [-w * f.s, w * f.c]; return n[0] * -p[0] + n[1] * (-DEEP - p[2]) > 0; };
  function crystal(c, x, y, s) { // Standing at (x, y)
    const w = Math.round(7 * s), h = Math.round(12 * s), l = gliding ? x - w / 2 : Math.round(x - w / 2), t = (gliding ? y : Math.round(y)) - h, tip = Math.max(1, Math.round(2.4 * s));
    const side = Math.max(1, Math.round(w / 3)), peak = w - 2 * side; // A point, a bright face on the left and a dark one on the right
    px(c, l, t + tip, w, h - tip); px(c, l + side, t, peak, tip); px("rgba(255,255,255,.5)", l, t + tip, side, h - tip); px("rgba(0,0,0,.22)", l + w - side, t + tip, side, h - tip);
  }
  function drawPost(q, full) { // A white tube with a band of black tape, seen a little from above
    const s = shrink(q.z), [x, base] = onto(q.x, 0, q.z), w = Math.max(6, Math.round(5 * s * FINE)), l = Math.round(x - w / 2), low = Math.round(base), top = Math.round(onto(q.x, q.tall, q.z)[1]), bow = Math.max(1, Math.round(w / 7)), band = top + Math.round((low - top) * .32);
    px("rgba(50,60,62,.16)", l + 2, low - bow, w + 3, bow * 2);
    const tube = (c, dx, n) => { for (let i = 0; i < n; i++) { const u = (dx + i + .5) / w * 2 - 1, dip = Math.round(bow * Math.sqrt(Math.max(0, 1 - u * u))); px(c, l + dx + i, top, 1, low - top + dip); px("#1d2022", l + dx + i, band + dip, 1, 3.6 * s); } };
    tube("#fbfcfb", 0, w); tube("#d5dad8", Math.round(w * .66), w - Math.round(w * .66)); tube("#b7bfbc", w - 1, 1); tube("#cfd4d2", 0, 1);
    px("#c9a87c", l + 1, top - bow, w - 2, bow * 2 + 1); px("#c9a87c", l, top - bow + 1, w, Math.max(1, bow * 2 - 1)); px("#a98960", l + 2, top - bow + 1, w - 4, Math.max(1, bow * 2 - 1));
    if (full) crystal(q.c, x, top + 1, s);
  }
  function drawBeam(f, turn, held) { // The arm on its carriage: a black plank with a white label, a red clamp and a clear claw
    const [ahead, len, h] = arm.pose, [mx, , mz] = f.at(MAST, 0, 0), b = frameOf(mx, mz, turn + ahead), y = h + 6, tip = b.at(len, 0, 0), s = shrink(tip[2]);
    const beam = () => {
      solid(b, [-3, len + 1], [-1, 1], [y, y + 2.2], BLACK);
      for (const w of [-1, 1]) { const n = [-w * b.s, w * b.c]; if (n[0] * -mx + n[1] * (-DEEP - mz) > 0) paint("#eef1f0", [[len - 6, y + 1.6], [len - 3, y + 1.6], [len - 3, y + .7], [len - 6, y + .7]].map(([u, v]) => onto(...b.at(u, w, v)))); }
    };
    const claw = () => {
      const [x, a] = onto(tip[0], y, tip[2]), low = onto(tip[0], h + 1.2, tip[2])[1];
      for (const n of [-1, 1]) px("#bfe0ea", x + n * 5 * s - 1, a, 2 * s, low - a);
      if (held) crystal(STONES[arm.n].c, x, onto(tip[0], h, tip[2])[1], s);
    };
    if (tip[2] > mz) claw();
    beam(); solid(b, [-3.4, 3], [-2.6, 2.6], [y - 1.2, y], RED); solid(b, [-3.4, 3], [-2.6, 2.6], [y, y + 2.4], BLACK); solid(b, [-3.4, 3], [-2.6, 2.6], [y + 2.4, y + 3], CLEAR);
    if (tip[2] <= mz) claw();
  }
  function drawRobot(f, turn, beam) { // Shaped like the real one: a wide, tall back, stepping down to a low front
    const W = 7, on = (u, w, h) => onto(...f.at(u, w, h)), rear = f.c * f.at(-9, 0, 0)[0] + f.s * (DEEP + f.at(-9, 0, 0)[2]) > 0;
    paint("rgba(50,60,62,.2)", [[-9.5, -8], [10, -8], [10, 8], [-9.5, 8]].map((q) => on(...q, 0)));
    for (const w of [-1, 1]) if (!faces(f, w)) paint("#565f63", [[2, 0], [6, 0], [6, 3], [2, 3]].map(([u, h]) => on(u, w * 6.4, h)));
    const back = () => {
      solid(f, [-9, -4], [-W, W], [1.4, 11.5], WOOD);
      for (const w of [-1, 1]) solid(f, [-9.4, -7.4], [w * 7.5, w * 3.6].sort((a, b) => a - b), [11.5, 12.1], RED); // The red tabs on its corners
      if (!rear) return;
      for (let i = 0; i < 6; i++) paint("#4d3823", [[-6 + i * 2.2, 3.2], [-4.9 + i * 2.2, 3.2], [-4.9 + i * 2.2, 2.5], [-6 + i * 2.2, 2.5]].map(([w, h]) => on(-9, w, h)));
      let a = on(-9, -6.3, 11), b = on(-9, 6.3, 11); if (a[0] > b[0]) [a, b] = [b, a]; // Its name, cut into the back
      if (b[0] - a[0] < 5) return;
      const tall = on(-9, 0, 3.9)[1] - on(-9, 0, 11)[1];
      pen.save(); pen.imageSmoothingEnabled = true; pen.imageSmoothingQuality = "high";
      pen.transform((b[0] - a[0]) / plate.width, (b[1] - a[1]) / plate.width, 0, tall / plate.height, a[0], a[1]); pen.drawImage(plate, 0, 0); pen.restore();
    };
    const middle = () => solid(f, [-4, 0], [-W, W], [1.4, 7.6], WOOD);
    const front = () => { // The low part, where the blue motor turns the mast: a screw between two copper rods
      solid(f, [0, 9], [-W, W], [1.4, 4.4], WOOD);
      const line = (c, w, n) => { const [x, a] = on(MAST, w, 27), b = on(MAST, w, 6)[1]; px(c, x - n / 2, a, n, b - a); };
      solid(f, [2.8, 8], [-3, 3], [4.4, 5], BLACK); solid(f, [3.2, 7], [-2.2, 2.2], [5, 9], BLUE);
      const behind = Math.sin(turn + arm.pose[0]) > 0, s = shrink(f.at(MAST, 0, 0)[2]); if (beam && behind) beam();
      line("#b0673c", -2.8, 2 * s); line("#b0673c", 2.8, 2 * s); line("#9aa5aa", 0, 2.4 * s);
      solid(f, [MAST - 1.2, MAST + 1.2], [-3.8, 3.8], [27, 27.8], CLEAR); if (beam && !behind) beam();
    };
    (f.s > 0 ? [front, middle, back] : [back, middle, front]).forEach((part) => part()); // Whatever is further away goes first
    for (const w of [-1, 1]) if (faces(f, w)) { // The wheel on this side
      const disc = (c, n) => paint(c, Array.from({ length: 20 }, (_, i) => on(5 + n * Math.cos(i * Math.PI / 10), w * (W + .4), 2.7 + n * Math.sin(i * Math.PI / 10))));
      disc("#3a4246", 2.7); disc("#dfe3e1", 1.9); disc("#7d888b", .6);
    }
  }
  function drawHedwig(cam) {
    if (1600 - cam > across || 1740 - cam < 0) return;
    const glory = arm.n === 6 && arm.step === 0 && !still ? arm.snap : 0, held = arm.step > 1 && arm.step < 5;
    pen = stagePen; stagePen.imageSmoothingEnabled = false; stagePen.drawImage(track, 0, 0);
    const [x, z] = road(arm.d), turn = facing(arm.d), f = frameOf(x, z, turn), mz = f.at(MAST, 0, 0)[2], over = mz + Math.sin(turn + arm.pose[0]) * arm.pose[1], beam = () => drawBeam(f, turn, held);
    const apart = arm.step % 3 !== 0 && over < z; // Reaching towards the viewer, the arm passes in front of what it reaches for
    const things = STONES.map((q, i) => [q.z, () => drawPost(q, i > arm.n || (i === arm.n && !held))]);
    things.push([z, () => { gliding = true; drawRobot(f, turn, apart ? null : beam); gliding = false; }], [GLOVE[2], () => {
      const [gx, gy] = onto(...GLOVE).map(Math.round);
      if (glory) { // Light from the glove, brightest just before the snap
        stagePen.globalAlpha = .5 * Math.min(1, glory / 60);
        for (const n of [22, 28, 34, 40]) for (let j = -n; j <= Math.min(n, 22); j++) { const w = Math.round(Math.sqrt(n * n - j * j)); px("rgba(255,215,110,.35)", gx - w, gy - 24 + j, w * 2 + 1, 1); }
        stagePen.globalAlpha = 1;
      }
      px("rgba(50,60,62,.16)", gx - 12, gy - 1, 27, 3); stagePen.drawImage(glove, gx - 17, gy - 42, 34, 42);
      STONES.forEach((q, i) => { if (i < arm.n) { const n = i === 5 ? 6 : 4; px(q.c, gx - 17 + q.spot[0] * 2, gy - 42 + q.spot[1] * 2, n, n); px("#ffffff", gx - 17 + q.spot[0] * 2, gy - 42 + q.spot[1] * 2, 2, 2); } });
    }]);
    if (apart) things.push([Math.min(over, GLOVE[2]) - 1, () => { gliding = true; beam(); gliding = false; }]);
    things.sort((a, b) => b[0] - a[0]).forEach((q) => q[1]());
    if (glory > 170) { stagePen.globalAlpha = Math.max(0, 1 - Math.abs(glory - 195) / 25) * .75; px("#fff6dc", 0, 0, 324, 156); stagePen.globalAlpha = 1; } // Snap
    v.drawImage(stage, 1610 - cam, 64, 108, 52);
  }
  function dive() {
    if (me.dive) return;
    me.dive = 1; me.from = me.y;
    setTimeout(() => { location.href = "krillion/"; }, still ? 0 : 750); // Timed, so a slow phone still gets there
  }

  function jump() {
    if (me.dive || me.hop) return;
    me.rise = me.inside || me.room ? 1.6 : 2.9; // There is a ceiling at home
    me.hop = .01;
  }

  function move(dt) {
    if (me.dive) { // Off the end of the pier, into the game
      me.dive += dt; me.x += .7 * dt; me.y = me.from - 2.1 * me.dive + .11 * me.dive ** 2;
      return me.y < 60;
    }
    const ahead = finger === null ? 0 : cam + finger - me.x, lead = Math.abs(ahead) > 10 ? Math.sign(ahead) : 0;
    if (led && finger !== null && !lead) me.to = me.x; // He has reached the finger
    if ((led = lead)) walked = true;
    const push = lead || [...held].reduce((sum, key) => sum + KEYS[key], 0);
    if (push) me.to = me.x + push * 6;
    let goal = me.to;
    if (me.inside) { // In and out by the front door only
      const leaving = push || !atHome(me.to);
      if (!leaving) me.to = BED;
      goal = leaving ? STEP : BED;
      if (leaving && Math.abs(me.x - STEP) <= 1) me.inside = false;
    } else if (me.room) goal = me.x; // Wait on the step while the front of the house comes back
    let entering = false;
    if (me.cafe) { // The Nest works the same way
      const leaving = push || !atNest(me.to);
      if (!leaving) me.to = BAR;
      goal = me.nest < 1 ? me.x : leaving ? INTO : BAR; // Stay in the doorway until the inside has come into view
      if (leaving && Math.abs(me.x - INTO) <= 1) me.cafe = false;
    } else if (me.nest) goal = me.x;
    else if (atNest(me.to) && !push && finger === null) { me.to = BAR; goal = INTO; entering = true; }
    const gap = goal - me.x;
    const speed = still ? 12 : lead ? clamp(Math.abs(ahead) / across * 6.4, 1.2, 3.2) : push ? 1.7 : Math.max(2.4, Math.abs(gap) / 45); // Faster when it is a long way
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
    me.hall = ease(me.hall, me.x > FRONT && me.x < BACK, .06); // The Life Building opens up around him
    me.gate = ease(me.gate, Math.min(Math.abs(me.x - FRONT), Math.abs(me.x - BACK)) < 30, .1);
    if (me.x > SPOT - 22 && me.x < SPOT + 82 && !me.step && !push) { // At greenEats: stop for the team photo
      if (Math.abs(me.x - SPOT) > 1) me.to = SPOT;
      else me.here += dt;
    } else me.here = 0;
    const arrived = entering && Math.abs(me.x - INTO) <= 1; // The doors slide open as he comes up to them, and he steps in
    me.ajar = ease(me.ajar, me.cafe || me.nest || (entering && Math.abs(me.x - INTO) < 34), .07);
    me.enter = ease(me.enter, me.nest ? !me.cafe || me.nest < 1 || (goal === INTO && Math.abs(me.x - INTO) < 12) : me.cafe || (arrived && me.ajar === 1), .06);
    if (me.enter && me.enter < 1 && !me.step && !still) me.enterStep += dt; else me.enterStep = 0;
    if (arrived && me.enter === 1) me.cafe = true;
    me.nest = ease(me.nest, me.cafe, .06);
    if (me.cafe && !me.step && !push && me.to === BAR) { // At Blue Chip: step up to the counter for a cookie
      if (Math.abs(me.x - BAR) <= 1) {
        me.dir = 1;
        if (!me.order) { me.served = me.cookie >= 0; me.treat = !me.served; } // One at a time
        me.order += dt;
        if (!me.served && (still || me.order > 104)) { me.served = true; me.cookie = 0; }
      }
    } else me.order = 0;
    if (!still && (me.goal || me.order > 260)) me.goal += dt; // How long ago the goal was. The hockey ends 7-0, so there is only the one
    if (!HOCKEY && !me.order) me.goal = 0;
    me.reach = ease(me.reach, me.order > 66 && !me.served, .04);
    if (me.cookie >= 0 && !still && (me.cookie += dt) > BITE * 4 + 44) me.cookie = -1; // Eaten
    moveTeam(dt); moveBot(dt); moveArm(dt);
    if (me.step || me.hop) hint.className = "done";
    if (me.hop) { me.hop = Math.max(0, me.hop + me.rise * dt); me.rise -= .16 * dt; }
    me.y = -5 * me.up - 5 * me.enter - 9 * me.sit - Math.sin(Math.PI * me.sit) * 7 - me.hop;
    if (me.x > EDGE) dive();
    const closest = closestTo(me.to); // Where he is headed, not what he passes on the way
    if (closest !== near && performance.now() - tap.at > TWICE && (push || Math.abs(me.to - me.x) < 60)) show(closest);
    return true;
  }

  // Things inside the Life Building only show when he is in there, and fade with its walls
  function inHall(draw, there = me.hall) {
    if (!there) return;
    if (there === 1) return draw();
    v = sg; v.clearRect(0, 0, across, H); draw(); v = page;
    v.globalAlpha = there; v.drawImage(sheet, 0, 0, across, H); v.globalAlpha = 1;
  }

  const DRIFT = { spring: ["#f7b6cf", "#fbd9e5"], autumn: ["#d9822b", "#c2542d", "#e3b23c"] }[season];
  let last = 0;
  function frame(t) {
    const dt = Math.min(3, (t - last) / 16.7 || 1); last = t;
    if (!move(dt)) return;
    aim(dt);
    const w = across;
    feel(cam + w / 2, dt);
    drawSky(cam, w, t);
    if (night) { veil("sky", 0, 0, w, G); drawStars(cam, w, t); }
    if (night < 1) v.drawImage(world, -cam, 0);
    if (night) { v.globalAlpha = night; v.drawImage(after, -cam, 0); v.globalAlpha = 1; }
    if (CLOCK[0] + 7 > cam && CLOCK[0] - 7 < cam + w) drawHands(v, CLOCK[0] - cam, CLOCK[1]);
    drawGround(cam, w, t);
    drawSea(cam, w, t);
    if (night) {
      veil("ground", 0, G, w, H - G); if (PIER - cam < w) veil("ground", PIER - cam, G - 6, w, 6);
      v.globalAlpha = night * (.16 + .3 * air.van); // Lights shine on the road, most of all when it is wet
      for (let i = 0; i < H - G - 8; i++) { const wave = still ? 0 : Math.round(Math.sin(t / 420 + i * .8) * (i / 14)); v.drawImage(glow, Math.max(0, cam + wave), G - 3 - i * 3, w, 1, 0, G + 8 + i, w, 1); }
      v.globalAlpha = 1;
    }
    drawDockLight(cam, w, t);
    if (me.door && me.room < 1) { // The open door, hinged on the left
      const x = HOME + 5 - cam, leaf = Math.max(4, Math.round(24 * (1 - me.door)));
      v.fillStyle = "#d9c3a0"; v.fillRect(x, 78, 24, 38); v.fillStyle = "#ffe6b0"; v.fillRect(x, 78, 24, 3); v.fillStyle = "#b58a5e"; v.fillRect(x, 110, 24, 6);
      v.fillStyle = shade("#a03e33"); v.fillRect(x, 78, leaf, 38); v.fillStyle = shade("#7f2e25"); v.fillRect(x + leaf - 1, 78, 1, 38);
      if (leaf > 9) { v.fillStyle = "#ffdf9a"; v.fillRect(x + 3, 81, leaf - 6, 12); v.fillStyle = "#f0c75e"; v.fillRect(x + leaf - 4, 96, 2, 2); }
    }
    if (me.room) { v.globalAlpha = me.room; v.drawImage(room, HOME - cam, 62); if (poster.complete && poster.naturalWidth) v.drawImage(poster, HOME + 4 - cam, 66, 17, 23); v.globalAlpha = 1; }

    if (me.gate && me.hall < 1) for (const [x, n] of [[FRONT - 11, 23], [BACK - 8, 17]]) { // Sliding doors
      if (Math.abs(me.x - x - n / 2) > 60) continue;
      const leaf = Math.round((n / 2 - 1) * (1 - me.gate * .8));
      dot("#fff6df", x - cam, 77, n, 39); dot("#8f8875", x - cam, 113, n, 3);
      for (const at of [x, x + n - leaf]) { dot("#d9c391", at - cam, 77, leaf, 39); dot("#1a1f22", (at === x ? x + leaf - 1 : at) - cam, 77, 1, 39); }
    }
    if (me.ajar && me.nest < 1) { // The front door of the Nest, open
      const [x, n, y] = ENTRY, leaf = Math.round((n / 2) * (1 - me.ajar * .84));
      dot("#fff1cf", x - cam, y, n, G - y); dot("#ffe2a3", x - cam, y, n, 2); dot("#cfc6b2", x - cam, G - 5, n, 5); dot("#b9ae97", x - cam, G - 5, n, 1);
      for (const at of [x, x + n - leaf]) { dot("#ffe2a3", at - cam, y, leaf, G - y); dot("#dba765", at - cam, 112, leaf, 4); dot(shade("#3a4247"), (at === x ? x + leaf - 1 : at) - cam, y, 1, G - y); }
    }
    inHall(() => drawCafe(cam, t), me.nest);
    inHall(() => { v.drawImage(hall, HALL - cam, 35); drawScreen(cam, t); drawHedwig(cam); });
    BULBS.forEach(([x, y], i) => {
      if (x < cam - 4 || x > cam + w + 4) return;
      const on = still || Math.floor(t / 700 + i) % 4 !== 0;
      if (on && night) { v.fillStyle = `rgba(255,214,130,${.14 * night})`; v.fillRect(x - cam - 2, y - 1, 6, 4); v.fillRect(x - cam - 1, y - 2, 4, 6); }
      dot(on ? LIGHTS[i % 4] : "#4a4452", x - cam, y, 2, 2);
    });

    inHall(() => {
      dot("#596065", HALL - cam, G, END - HALL, H - G); dot("#a4aaab", HALL - cam, G, END - HALL, 1); dot("#4d5458", HALL - cam, G + 7, END - HALL, 1);
      for (let x = HALL + 24; x < END; x += 48) { dot("#666e73", x - cam, G + 1, 20, 6); dot("#636a6f", x - cam - 4, G + 12, 28, 2); }
      dot("#2d3235", HALL - cam, G, 2, H - G); dot("#2d3235", END - 2 - cam, G, 2, H - G);
      drawCrossing(cam);
    });

    v.save();
    if (me.dive) { v.beginPath(); v.rect(0, 0, w, G + 16); v.clip(); }
    inHall(() => drawTeam(cam, t));
    drawMe(cam, t);
    inHall(() => drawBot(cam));
    v.restore();
    if (!me.dive) inHall(() => drawSpots(cam));

    const snow = air.to > air.van, fall = snow && !cold ? 0 : only(snow ? air.to : air.van); // It clears up before it turns from rain to snow
    const indoors = (x, y) => (me.room > .5 && x > HOME && x < HOME + ROOM && y > 58 && y < G) || (me.nest > .5 && x > NEST && x < NEST + 110 && y > 44 && y < G + 6) || (me.hall > .5 && x > HALL && x < END && y > 32);
    for (const d of drops) {
      const size = d[3] * 97 % 1 > .7 ? 2 : 1;
      if (!still) {
        d[1] += (snow ? d[2] * .11 : d[2]) * dt; d[0] += (snow ? Math.sin(t / 900 + d[3] * 40) * .2 - .1 : -.5) * dt;
        if (d[1] > H) { d[1] = -6; d[0] = Math.random() * (w + 40); }
      }
      if (d[3] >= fall * 1.4) continue; // Thins out drop by drop
      if (indoors(d[0] + cam, d[1])) continue;
      if (snow) dot(`rgba(255,255,255,${.92 * fall})`, Math.round(d[0] * 3) / 3, Math.round(d[1] * 3) / 3, size, size);
      else dot(`rgba(232,240,242,${.5 * fall})`, Math.round(d[0]), Math.round(d[1]), 1, 4);
    }
    if (DRIFT && !still) for (let i = 0; i < 18; i++) { // Petals or leaves on the wind
      const y = (i * 41 + t / (34 + (i % 5) * 9)) % (H + 8) - 4, x = (((i * 83 - t / (30 + (i % 4) * 8) + Math.sin(t / 700 + i) * 6 - cam) % (w + 30)) + w + 30) % (w + 30) - 15;
      if (!indoors(x + cam, y)) { v.globalAlpha = only(air.van); dot(DRIFT[i % DRIFT.length], Math.round(x), Math.round(y), 2, Math.floor(t / 300 + i) % 2 ? 1 : 2); v.globalAlpha = 1; }
    }
    requestAnimationFrame(frame);
  }

  // Hold or drag a finger on the street and he follows it, faster the further away it is. A quick tap is still a click.
  let touch = null, steered = false;
  const follow = () => { finger = (touch.x - view.getBoundingClientRect().left) / scale; };
  view.addEventListener("pointerdown", (e) => {
    steered = walked = false;
    if (e.pointerType === "mouse" || !e.isPrimary) return;
    touch = { id: e.pointerId, from: e.clientX, x: e.clientX, at: performance.now(), moved: false, wait: setTimeout(follow, 180) };
  });
  view.addEventListener("pointermove", (e) => {
    if (touch?.id !== e.pointerId) return;
    touch.x = e.clientX;
    touch.moved ||= Math.abs(touch.x - touch.from) > 8;
    if (touch.moved || finger !== null) follow();
  });
  const letGo = (e) => {
    if (touch?.id !== e.pointerId) return;
    clearTimeout(touch.wait);
    steered = walked && (touch.moved || performance.now() - touch.at > 350);
    touch = finger = null;
  };
  addEventListener("pointerup", letGo);
  addEventListener("pointercancel", letGo); // The page is scrolling instead
  view.addEventListener("contextmenu", (e) => { if (touch) e.preventDefault(); });

  // A double tap makes him jump, anywhere but on a button or a link. The first tap may have changed where he is
  // headed, so the second changes it back. More quick taps make more jumps.
  const TWICE = 330, tap = { at: -TWICE, x: 0, y: 0 };
  let press = null, plan = 0, doubled = false, soon = 0;
  addEventListener("pointerdown", (e) => {
    clearTimeout(soon);
    press = e.isPrimary && !e.button && !e.target.closest("a, button, dialog") ? { x: e.clientX, y: e.clientY, at: performance.now() } : null;
  });
  addEventListener("pointercancel", () => { press = null; });
  addEventListener("pointerup", (e) => {
    const at = performance.now(), quick = press && at - press.at < 300 && Math.hypot(e.clientX - press.x, e.clientY - press.y) < 12;
    press = null;
    doubled = quick && at - tap.at < TWICE && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 70;
    if (doubled) { me.to = plan; jump(); } else plan = me.to;
    Object.assign(tap, { at: quick ? at : -TWICE, x: e.clientX, y: e.clientY });
  });

  view.addEventListener("click", (e) => {
    const x = cam + e.offsetX / scale, y = e.offsetY / scale;
    const onMe = Math.abs(x - me.x) < 14 && y > G - 27 + me.y && y < G + 8;
    if (steered || doubled) return;
    // These wait to see whether a second tap makes it a jump: diving in, getting out of bed and leaving the team photo
    if (onMe) soon = setTimeout(dive, TWICE); // Into the nearest puddle, and the game
    else if (me.inside || me.here) soon = setTimeout(() => { me.to = x; }, TWICE);
    else me.to = x;
  });
  addEventListener("keydown", (e) => { if (KEYS[e.key] && !document.querySelector("dialog[open]") && !e.ctrlKey && !e.metaKey && !e.altKey) { held.add(e.key); e.preventDefault(); } });
  addEventListener("keydown", (e) => { // The space bar still presses buttons, and scrolls once the street is out of sight
    if (e.key !== " " || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.("button, dialog") || document.querySelector("dialog[open]") || view.getBoundingClientRect().bottom < 40) return;
    e.preventDefault(); jump();
  });
  addEventListener("keyup", (e) => held.delete(e.key));
  addEventListener("blur", () => held.clear());
  addEventListener("pageshow", (e) => { if (e.persisted) location.reload(); }); // Coming back from the game

  fit();
  show(stops[0]);
  requestAnimationFrame(frame);
}
