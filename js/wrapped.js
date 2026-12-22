/* The Spotify link opens a year of listening as an old-style profile page.
   To update it next year, change the lists in index.html and the pictures below. */
{
  const space = document.getElementById("space");

  /* ---------- Pictures ---------- */

  const INK = { K: "#14181a", W: "#f7f9fa", w: "#b9c6d8", P: "#7a4fc4", p: "#c9a6ff", O: "#dd8238", R: "#e88a93", Y: "#ffd34d", B: "#3b2a20", G: "#8f4a24" };
  // In the same order as the list of artists: a ghost, a butterfly, a calico cat, a supernova, a bare tree.
  const COVERS = [
    ["#22345c", "............ ....WWWW.... ...WWWWWW... ..WWWWWWWw.. ..WKKWWKKw.. ..WKKWWKKw.. ..WWWWWWWw.. ..WWWWWWWw.. ..WWWWWWWw.. ..WWWWWWWw.. ..WW.WW.Ww.. ............"],
    ["#efe3ff", "............ .PP......PP. PPPP.KK.PPPP PpPPPKKPPPpP PpppPKKPpppP .PPPPKKPPPP. ..PPPKKPPP.. .PPpPKKPpPP. .PppPKKPppP. .PPP.KK.PPP. ............ ............"],
    ["#5f8f7c", "............ .O........K. .OO......KK. .OOOWWWWKKK. .OOOWWWWWKK. .OOWWWWWWWK. .WWKWWWWKWW. .WWKWWWWKWW. .WWWWRRWWWW. ..WWWWWWWW.. ...WWWWWW... ............"],
    ["#c22f6d", "............ .....YY..... .....YY..... ..Y..YY..Y.. ...YYWWYY... .YYYWWWWYYY. .YYYWWWWYYY. ...YYWWYY... ..Y..YY..Y.. .....YY..... .....YY..... ............"],
    ["#e2a45c", "............ ..B...B..B.. ...B..B.B... .B..B.BB..B. ..B.BBB..B.. ...BBB..B... .....BBB.... .....BB..... .....BB..... .....BB..... GGGGGBBGGGGG GGGGGGGGGGGG"],
  ];
  document.querySelectorAll("#artists li").forEach((li, i) => {
    const [ground, art] = COVERS[i], c = document.createElement("canvas"), g = c.getContext("2d");
    c.width = c.height = 14;
    g.fillStyle = ground; g.fillRect(0, 0, 14, 14);
    art.split(" ").forEach((row, y) => [...row].forEach((ch, x) => { if (INK[ch]) { g.fillStyle = INK[ch]; g.fillRect(x + 1, y + 1, 1, 1); } }));
    if (ground === "#e2a45c") { g.fillStyle = INK.G; g.fillRect(0, 11, 1, 3); g.fillRect(13, 11, 1, 3); g.fillRect(0, 13, 14, 1); }
    c.setAttribute("aria-hidden", "true");
    li.prepend(c);
  });
  const me = document.createElement("canvas");
  me.width = 24; me.height = 29;
  me.getContext("2d").drawImage(MAXILLION_SPRITES.diver[0], 0, 0);
  document.getElementById("portrait").append(me);

  // Wallpaper: the red, green and blue swirl from the Wrapped card, in big pixels
  function wallpaper() {
    const c = document.createElement("canvas"), g = c.getContext("2d"), w = c.width = 160, h = c.height = 100;
    const bands = ["#151212", "#151212", "#3a1a1a", "#7a2f2c", "#b8483f", "#2f9f57", "#3fbf7a", "#4a78e0", "#8fc4f0", "#4a78e0", "#2f9f57", "#b8483f", "#7a2f2c", "#3a1a1a"];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const bend = Math.hypot(x - 30, (y - 130) * 1.3) / 15 + Math.sin(x / 19 + y / 31) * 1.1 + Math.sin(y / 9 - x / 43) * .45;
      const grain = ((x + y) % 2) * .25;
      g.fillStyle = bands[Math.floor(((bend * 2.6 + grain) % bands.length + bands.length) % bands.length)];
      g.fillRect(x, y, 1, 1);
    }
    space.style.backgroundImage = `url(${c.toDataURL()})`;
  }

  /* ---------- Music player: a short loop, written for this page ---------- */

  const BEAT = 60 / 88 / 2;
  const CHORDS = [[48, 55, 59, 64], [45, 52, 55, 60], [41, 48, 52, 57], [43, 50, 53, 59]];
  const TUNE = [76, 0, 74, 72, 0, 71, 0, 67, 72, 0, 71, 69, 0, 67, 0, 0, 69, 0, 72, 76, 0, 74, 0, 72, 71, 0, 74, 0, 67, 0, 0, 0];
  const player = document.querySelector(".player"), play = document.getElementById("play");
  let audio = null, timer = 0;

  function note(pitch, at, length, type, volume) {
    const o = audio.createOscillator(), a = audio.createGain();
    o.type = type; o.frequency.value = 440 * 2 ** ((pitch - 69) / 12);
    a.gain.setValueAtTime(volume, at); a.gain.exponentialRampToValueAtTime(.0008, at + length);
    o.connect(a).connect(audio.destination); o.start(at); o.stop(at + length);
  }
  function stop() {
    clearInterval(timer);
    if (audio) audio.close();
    audio = null;
    play.textContent = "Play"; player.classList.remove("playing");
  }
  function start() {
    audio = new AudioContext();
    let step = 0, next = audio.currentTime + .05;
    const ahead = () => {
      while (audio && next < audio.currentTime + .4) {
        const chord = CHORDS[Math.floor(step / 8) % 4], i = step % 8;
        if (i === 0) note(chord[0] - 12, next, BEAT * 7, "triangle", .2);
        note(chord[[0, 2, 1, 3, 2, 3, 1, 2][i]] + 12, next, BEAT * 1.8, "triangle", .09);
        if (TUNE[step % 32]) note(TUNE[step % 32], next, BEAT * 2.4, "square", .035);
        step++; next += BEAT;
      }
    };
    ahead(); timer = setInterval(ahead, 120);
    play.textContent = "Stop"; player.classList.add("playing");
  }
  play.addEventListener("click", () => (audio ? stop() : start()));

  /* ---------- Opening and closing ---------- */

  document.getElementById("spotify").addEventListener("click", (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return; // Opening in a new tab still goes to Spotify
    e.preventDefault();
    if (!space.style.backgroundImage) wallpaper();
    space.showModal();
    space.scrollTop = 0;
  });
  document.getElementById("leave").addEventListener("click", () => space.close());
  space.addEventListener("click", (e) => { if (e.target === space) space.close(); });
  space.addEventListener("close", stop);
}
