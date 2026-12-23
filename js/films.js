/* The Letterboxd link opens a small cinema. The films, ratings and reviews are in index.html,
   copied from the public profile, so update them there. Only the two most
   obvious films of 2026 are shown, because the rest are better answers in the game. */
{
  const cinema = document.getElementById("cinema");

  /* ---------- Posters, in the same order as the list of favourites ---------- */

  const W = 20, H = 28;
  const POSTERS = [
    // Two people lying on cracked ice
    (r) => {
      r("#cfe3ea", 0, 0, W, H); r("#bcd6e0", 0, 18, W, 10);
      for (const [x, y] of [[9, 0], [10, 1], [10, 2], [11, 3], [10, 4], [9, 5], [9, 6], [8, 7], [2, 8], [3, 8], [4, 7], [5, 7], [6, 7], [7, 7], [12, 4], [13, 5], [14, 5], [15, 6], [16, 6], [17, 7], [18, 7], [19, 8], [3, 9], [2, 10], [1, 11], [0, 12], [9, 23], [10, 24], [10, 25], [11, 26], [11, 27], [8, 24], [7, 25], [6, 25], [5, 26]]) r("#7fa9ba", x, y, 1, 1);
      r("#3f74c9", 5, 10, 4, 4); r("#f3c7a0", 6, 11, 2, 2); r("#e0702c", 4, 14, 5, 6); r("#b9551c", 4, 18, 5, 1); r("#39445c", 5, 20, 1, 4); r("#39445c", 7, 20, 1, 4);
      r("#4a3020", 11, 9, 4, 4); r("#f3c7a0", 12, 10, 2, 2); r("#2a3237", 11, 13, 5, 7); r("#171c1f", 11, 18, 5, 1); r("#5b4a3c", 12, 20, 1, 4); r("#5b4a3c", 14, 20, 1, 4); r("#f3c7a0", 9, 17, 2, 1);
    },
    // A man in a red shirt
    (r) => {
      r("#ee8071", 0, 0, W, H); r("#e56d60", 0, 19, W, 9);
      r("#c0283a", 2, 21, 16, 7); r("#c0283a", 4, 19, 12, 2); r("#9a1c2c", 9, 22, 2, 6); r("#e2ad86", 8, 17, 4, 4); r("#d8455a", 7, 19, 2, 2); r("#d8455a", 11, 19, 2, 2);
      r("#f3c7a0", 6, 7, 8, 11); r("#4a3020", 5, 4, 10, 4); r("#4a3020", 5, 8, 1, 4); r("#4a3020", 14, 8, 1, 4); r("#6a4630", 7, 4, 4, 1);
      r("#17141c", 6, 10, 3, 1); r("#17141c", 11, 10, 3, 1); r("#17141c", 9, 10, 2, 1); r("#5b8fb0", 7, 11, 1, 1); r("#5b8fb0", 12, 11, 1, 1); r("#17141c", 6, 12, 3, 1); r("#17141c", 11, 12, 3, 1);
      r("#4a3020", 7, 14, 6, 1); r("#4a3020", 7, 15, 1, 1); r("#4a3020", 12, 15, 1, 1); r("#c97a63", 9, 16, 2, 1);
    },
    // A peach under a summer sky
    (r) => {
      r("#4fa8d8", 0, 0, W, H); r("#7cc3e6", 0, 17, W, 5); r("#f1dc8e", 0, 22, W, 6); r("#e2c56d", 0, 22, W, 1);
      for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) if (x * x + y * y < 52) r(x + y > 4 ? "#dd6a48" : x - y < -5 ? "#ffc98a" : "#f39a5b", 10 + x, 16 + y, 1, 1);
      r("#c9553a", 10, 9, 1, 4); r("#c9553a", 11, 13, 1, 5); r("#c9553a", 10, 18, 1, 3); r("#5b3a1e", 10, 6, 1, 3); r("#3f8f4a", 11, 5, 5, 2); r("#5fb562", 12, 4, 4, 1); r("#3f8f4a", 15, 6, 2, 1);
    },
    // A laptop glowing in a dark room
    (r) => {
      r("#10151c", 0, 0, W, H); r("#16202e", 2, 4, 16, 16); r("#1b2b45", 3, 6, 14, 13);
      r("#2a3440", 3, 9, 14, 10); r("#3b5998", 4, 10, 12, 8); r("#f4f6fa", 4, 10, 12, 1);
      r("#8fa6d6", 5, 12, 3, 3); for (const [y, w] of [[12, 6], [14, 5], [16, 7]]) r("#dfe5f2", 9, y, w > 6 ? 6 : w, 1); r("#8fa6d6", 5, 16, 3, 1);
      r("#7a8794", 1, 19, 18, 2); r("#56626e", 1, 21, 18, 1); r("#3a2a1c", 0, 22, W, 6); r("#4d3826", 0, 22, W, 1); r("#2fbf62", 16, 24, 2, 3); r("#b8f0c9", 16, 24, 1, 1);
    },
  ];
  document.querySelectorAll("#posters li").forEach((li, i) => {
    const c = document.createElement("canvas"), g = c.getContext("2d");
    c.width = W; c.height = H;
    POSTERS[i]((color, x, y, w, h) => { g.fillStyle = color; g.fillRect(x, y, w, h); });
    c.setAttribute("aria-hidden", "true");
    li.prepend(c);
  });

  /* ---------- Ratings ---------- */

  const bars = [...document.querySelectorAll("#ratings li")], most = Math.max(...bars.map((li) => +li.dataset.n));
  for (const li of bars) {
    const bar = document.createElement("i");
    bar.textContent = li.dataset.n;
    bar.style.setProperty("--h", Math.max(4, Math.round(li.dataset.n / most * 38) * 4) + "px");
    li.prepend(bar);
  }

  /* ---------- Curtains ---------- */

  function curtains() {
    const c = document.createElement("canvas"), g = c.getContext("2d"), w = c.width = 160, h = c.height = 100;
    const folds = ["#4d0c18", "#6b1322", "#8a1a2d", "#a8263b", "#bf3a4e"];
    for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) {
      const fold = Math.sin((x + Math.sin(y / 26) * 2) / 2.6) * .5 + .5;
      g.fillStyle = folds[Math.min(4, Math.floor(fold * 4.6 + ((x + y) % 2) * .35))];
      g.fillRect(x, y, 1, 1);
    }
    for (let x = 0; x < w; x++) { const drop = 7 + Math.round(Math.abs(Math.sin(x / 10)) * 5); g.fillStyle = "#6b1322"; g.fillRect(x, 0, 1, drop); g.fillStyle = "#d9a437"; g.fillRect(x, drop, 1, 2); }
    cinema.style.backgroundImage = `url(${c.toDataURL()})`;
  }

  /* ---------- Opening and closing ---------- */

  document.getElementById("letterboxd").addEventListener("click", (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return; // Opening in a new tab still goes to Letterboxd
    e.preventDefault();
    if (!cinema.style.backgroundImage) curtains();
    cinema.showModal();
    cinema.scrollTop = 0;
  });
  document.getElementById("exit").addEventListener("click", () => cinema.close());
  cinema.addEventListener("click", (e) => { if (e.target === cinema) cinema.close(); });
}
