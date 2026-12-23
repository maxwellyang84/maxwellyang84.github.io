{
  const GAME = window.MAXILLION_GAME;
  const BOARD = window.MAXILLION_BOARD;
  const SCENE = window.MAXILLION_SCENE;
  const SOUND = window.MAXILLION_SOUND;
  const TOTAL = GAME.prompts.length;
  const MAX_POINTS = TOTAL * 100;

  const TIERS = {
    nothing: { name: "Nothing landed", points: 0, code: "0", emoji: "⬛", line: "The sea did not notice." },
    plankton: { name: "Plankton", points: 10, code: "p", emoji: "🫧", line: "Everybody says that one." },
    schooler: { name: "Schooler", points: 30, code: "s", emoji: "🐟", line: "Solid. You swam with the school." },
    rare: { name: "Rare", points: 60, code: "r", emoji: "🦑", line: "Not many go this way." },
    deepCut: { name: "Deep cut", points: 85, code: "d", emoji: "🏮", line: "Now that is a proper answer." },
    maxillion: { name: "One in a Maximillion", points: 100, code: "m", emoji: "🌟", line: "As deep as it goes." },
  };

  const EMOJI = Object.fromEntries(Object.values(TIERS).map((t) => [t.code, t.emoji]));
  const emojis = (codes) => [...(codes ?? "")].map((c) => EMOJI[c] ?? "").join("");

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const metres = (points) => (points * 10).toLocaleString("en-CA") + "m";

  /* ---------- Matching answers ---------- */

  const normalise = (s) =>
    s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
      .replace(/&/g, " and ").replace(/\+/g, " plus ").replace(/#/g, " sharp ")
      .replace(/['’.]/g, "").replace(/[^a-z0-9]+/g, " ").trim()
      .replace(/^(the|a|an) (?=.)/, "");

  const digits = (s) => s.replace(/\D/g, "");

  // Edit distance where swapping two neighbouring letters counts as one slip.
  function distance(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
          d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
        }
      }
    }
    return d[a.length][b.length];
  }

  // `key` ignores spacing; `sorted` also ignores word order, for prompts with filler words.
  function parse(text, { ignore }) {
    const words = normalise(text).split(" ").filter((w) => w && !ignore?.includes(w));
    const key = words.join("");
    if (ignore) words.sort();
    return { words, key, sorted: words.join("") };
  }

  const LOOKUP = GAME.prompts.map((p) =>
    Object.entries(p.answers).flatMap(([tier, list]) =>
      list.flatMap((entry) => {
        const names = entry.split("|");
        return names.map((n) => ({ ...parse(n, p), answer: names[0], tier }));
      })));

  // How many slips apart two answers are, or Infinity if that's too many to be a typo.
  // Going word by word keeps "Canucks Sharks" from passing as "Canucks Stars".
  function slips(a, b) {
    // "Cars 2" is never a typo of "Cars 3".
    if (digits(a.key) !== digits(b.key)) return Infinity;
    if (a.words.length !== b.words.length) {
      if (Math.min(a.key.length, b.key.length) < 8 || Math.abs(a.key.length - b.key.length) > 1) return Infinity;
      return distance(a.key, b.key) <= 1 ? 1 : Infinity;
    }
    let total = 0;
    for (const [i, word] of a.words.entries()) {
      const shorter = Math.min(word.length, b.words[i].length);
      const gap = distance(word, b.words[i]);
      // A short word may only have a letter missing or extra: "dijn", or "lov" inside a longer answer.
      const dropped = word.length !== b.words[i].length && (shorter >= 4 || (shorter >= 3 && Math.min(a.key.length, b.key.length) >= 8));
      if (gap > (shorter >= 9 ? 2 : shorter >= 5 || dropped ? 1 : 0)) return Infinity;
      total += gap;
    }
    return total <= 2 ? total : Infinity;
  }

  // Like Krillion, a typo or a nickname is turned into the real answer for the player to confirm.
  // A song title without its artist is already right, so it goes straight through.
  function needsFixing(index, text, answer) {
    const p = GAME.prompts[index], typed = parse(text, p), real = parse(answer, p);
    return typed.key !== real.key && typed.sorted !== real.sorted && !normalise(answer).startsWith(normalise(text) + " by ");
  }

  function findAnswer(index, text) {
    const typed = parse(text, GAME.prompts[index]);
    if (!typed.key) return null;
    // A drafted prompt with no answers yet takes anything, so the game can be tried out.
    if (GAME.placeholder && !LOOKUP[index].length) return { answer: text.trim(), tier: "schooler" };
    const exact = LOOKUP[index].find((e) => e.key === typed.key || e.sorted === typed.sorted);
    if (exact) return exact;
    if (GAME.prompts[index].not?.some((n) => parse(n, {}).key === typed.key)) return null;
    let best = null;
    let fewest = Infinity;
    for (const e of LOOKUP[index]) {
      const gap = slips(e, typed);
      if (gap < fewest) [best, fewest] = [e, gap];
    }
    return best;
  }

  /* ---------- Saved progress: the first dive counts, and a refresh doesn't restart it ---------- */

  const STORE = "maxillion:dive:" + GAME.edition;
  let dive = null;
  try { dive = JSON.parse(localStorage.getItem(STORE)); } catch { /* start fresh */ }
  // Dives saved before a tier was dropped: its answers count as plankton now.
  dive?.rounds.forEach((r) => { if (!TIERS[r.tier]) r.tier = "plankton"; });
  // Replays are only for fun: `dive` becomes the replay, `first` keeps the real one, and nothing is saved.
  let first = null;
  const remember = () => { if (first) return; try { localStorage.setItem(STORE, JSON.stringify(dive)); } catch { /* private mode */ } };
  const score = () => (dive ? dive.rounds.reduce((sum, r) => sum + TIERS[r.tier].points, 0) : 0);

  const codes = () => dive.rounds.map((r) => TIERS[r.tier].code).join("");

  /* ---------- Scene ---------- */

  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let shownPoints = 0;
  let counting = 0;
  let falling = 0;
  let slid = 0; // How far a phone has slid the page up behind its keyboard

  // After a dive the depth is already there, so only the score is left to count up.
  function sinkTo(points, animate = true, landed = false) {
    SCENE.sink(points / 100, animate);
    cancelAnimationFrame(counting);
    const from = shownPoints;
    const start = performance.now();
    const paint = (value) => {
      shownPoints = value;
      $("depth").textContent = metres(Math.round(landed ? points : value));
      $("score").textContent = Math.round(value);
    };
    if (!animate || calm.matches || from === points) return paint(points);
    const step = (now) => {
      const t = Math.min(1, (now - start) / (landed ? 700 : 1600));
      paint(from + (points - from) * (1 - (1 - t) ** 3));
      if (t < 1) counting = requestAnimationFrame(step);
      else paint(points);
    };
    counting = requestAnimationFrame(step);
  }

  function drawPips() {
    // Mid-dive, the square for this answer waits until he lands.
    const done = (dive?.rounds.length ?? 0) - (document.body.dataset.screen === "dive" ? 1 : 0);
    $("pips").innerHTML = GAME.prompts.map((_, i) =>
      `<i class="${i < done ? dive.rounds[i].tier : i === done ? "now" : ""}"></i>`).join("");
    const at = ["prompt", "dive"].includes(document.body.dataset.screen) ? done + 1 : done;
    $("which").textContent = `${at} of ${TOTAL}`;
  }

  const labelMute = () => { $("mute").textContent = SOUND.muted ? "sound off" : "sound on"; };
  $("mute").onclick = () => { SOUND.toggle(); labelMute(); };
  labelMute();

  /* ---------- Screens ---------- */

  const tag = $("tag"), links = document.querySelector("nav");
  // On the scrolling pages the bottom links sit at the end of the page instead of on top of it.
  const page = () => tag.querySelector(".sheet").append(links);
  let ticking = 0;

  function show(name, html) {
    clearInterval(ticking);
    cancelAnimationFrame(falling);
    document.body.dataset.screen = name;
    SCENE.mode(name === "board" ? "start" : name);
    SCENE.room({ top: Infinity, left: 0 });
    document.body.append(links);
    tag.innerHTML = html;
    drawPips();
  }

  function startScreen() {
    show("start", `
      <div class="title">
        <h1>Maximillion</h1>
        <p>${TOTAL} prompts. ${GAME.seconds} seconds each. How well do you know Maxwell?</p>
      </div>
      <div class="under">
        <form id="join" autocomplete="off">
          <label for="name">Your name, for the leaderboard</label>
          <input id="name" maxlength="20" required autocapitalize="words" spellcheck="false">
          <button class="big">▼ Begin descent ▼</button>
          <p id="say" role="status"></p>
        </form>
        <ul class="rules">
          <li>Rare answers sink</li>
          <li>Wrong ones cost time</li>
          <li>First dive counts</li>
        </ul>
        <p class="foot"><button type="button" class="link" id="peek">leaderboard</button>
          ${GAME.placeholder ? "<span>test questions for now</span>" : ""}</p>
      </div>`);

    $("peek").onclick = () => boardScreen();
    $("join").onsubmit = async (e) => {
      e.preventDefault();
      const name = $("name").value.trim().replace(/\s+/g, " ");
      const button = $("join").querySelector("button");
      if (!name) return;
      button.disabled = true;
      $("say").textContent = "";
      try {
        const rows = await BOARD.list(GAME.edition);
        if (rows.some((r) => BOARD.same(r.name, name))) {
          $("say").textContent = `${name} has already dived. Pick another name.`;
          button.disabled = false;
          return;
        }
      } catch { /* The board is down: play on, saving is retried at the end. */ }
      dive = { name, rounds: [], deadline: 0, saved: false };
      SOUND.play("dive");
      nextPrompt();
    };
  }

  function nextPrompt() {
    dive.deadline = Date.now() + GAME.seconds * 1000;
    dive.revealed = false;
    remember();
    promptScreen();
  }

  function promptScreen() {
    const index = dive.rounds.length;
    const { prompt, note } = GAME.prompts[index];
    show("prompt", `
      <section class="panel">
        <p class="count">Prompt ${index + 1} of ${TOTAL}</p>
        <h2>${esc(prompt)}</h2>
        <p class="note">${note ? esc(note) : "▼ rarer answers sink deeper ▼"}</p>
      </section>
      <form id="answer" class="dock" autocomplete="off">
        <p id="say" role="status"></p>
        <b id="secs"></b>
        <input id="guess" aria-label="Your answer" placeholder="type one answer" maxlength="80"
          autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go">
        <button class="go">Dive</button>
        <div class="clock"><div id="left"></div></div>
      </form>`);
    const guess = $("guess");
    guess.focus({ preventScroll: true });
    // Coming back to the box by touch: open the keyboard the same way, without the page jumping.
    guess.addEventListener("touchend", (e) => {
      if (document.activeElement === guess) return;
      e.preventDefault();
      guess.focus({ preventScroll: true });
    });

    const finish = (found) => {
      dive.rounds.push(found
        ? { tier: found.tier, answer: found.answer }
        : { tier: "nothing", answer: guess.value.trim() });
      dive.revealed = true;
      remember();
      plunge();
    };
    let fixedAt = 0;
    guess.oninput = () => { $("say").textContent = ""; };
    $("answer").onsubmit = (e) => {
      e.preventDefault();
      // The pause stops a double press from locking in a correction nobody has read.
      if (!guess.value.trim() || Date.now() >= dive.deadline || Date.now() - fixedAt < 350) return;
      const found = findAnswer(index, guess.value);
      if (found && !needsFixing(index, guess.value, found.answer)) return finish(found);
      if (found) {
        fixedAt = Date.now();
        SOUND.play("fix");
        $("say").innerHTML = `<span class="fix">“${esc(guess.value.trim())}” <i aria-hidden="true">→</i> <b>“${esc(found.answer)}”</b><small>submit again to confirm · or edit</small></span>`;
        guess.value = found.answer;
        guess.focus({ preventScroll: true });
        guess.setSelectionRange(guess.value.length, guess.value.length);
        return;
      }
      SOUND.play("wrong");
      $("say").textContent = `“${guess.value.trim()}”: not on the list. Try again.`;
      guess.select();
    };
    let lastSecond = 6;
    const panel = tag.querySelector(".panel");
    const tick = () => {
      const words = panel.getBoundingClientRect(); // It moves with the keyboard and with corrections
      SCENE.room({ top: words.top - slid, left: words.left });
      const left = Math.max(0, dive.deadline - Date.now());
      const second = Math.ceil(left / 1000);
      $("left").style.width = (left / (GAME.seconds * 10)) + "%";
      $("secs").textContent = second;
      tag.classList.toggle("hurry", left <= 5000);
      if (second && second < lastSecond) {
        lastSecond = second;
        SOUND.play("tick");
      }
      // A right answer still sitting in the box when time runs out counts.
      if (!left) finish(findAnswer(index, guess.value));
    };
    ticking = setInterval(tick, 100);
    tick();
  }

  // The dive itself: he falls past a line for each tier, carrying the answer in the colour of the tier it will reach.
  function plunge() {
    const round = dive.rounds.at(-1), { points } = TIERS[round.tier], from = score() - points;
    if (!points || calm.matches) return revealScreen();
    tag.classList.remove("hurry");
    show("dive", `<div class="line"><p class="carry ${round.tier}">“${esc(round.answer)}”</p></div>`);
    const gates = Object.entries(TIERS).filter(([, t]) => t.points).map(([tier, t]) => ({ tier, name: t.name, points: t.points }));
    const line = tag.querySelector(".line");
    const follow = (x, y) => { line.style.transform = `translate(${x}px, ${y}px)`; };
    follow(...SCENE.feet());
    SCENE.begin(from, gates, follow);
    const secs = 1.6 + points * 0.029;
    SOUND.play("fall", secs);
    // On a phone, give the keyboard a moment to slide away first.
    let gone = document.body.classList.contains("typing") ? -0.3 : 0, last = performance.now(), passed = 0, rate = 1;
    // A tap or a key hurries it along, but not the one that sent the answer.
    const hurry = (e) => { if (gone > 0.7 && !e.target.closest?.("nav")) rate = 6; };
    addEventListener("pointerdown", hurry); addEventListener("keydown", hurry);
    const fall = (now) => {
      gone += Math.min(0.25, Math.max(0, now - last) / 1000) * rate; last = now;
      const p = Math.max(0, Math.min(1, gone / secs)), q = p ** 1.1;
      const sunk = points * q ** 3 * (q * (6 * q - 15) + 10); // Slow, then fast, then easing in
      const flip = Math.max(0, Math.min(1, gone / 0.45, (secs - gone) / 0.45));
      SCENE.fall((from + sunk) / 100, flip * flip * (3 - 2 * flip));
      $("depth").textContent = metres(Math.round(from + sunk));
      while (gates[passed] && gates[passed].points < points && sunk >= gates[passed].points) SOUND.play("gate", passed++);
      if (p < 1) { falling = requestAnimationFrame(fall); return; }
      removeEventListener("pointerdown", hurry); removeEventListener("keydown", hurry);
      SCENE.land(points, round.tier);
      revealScreen(true, true);
    };
    falling = requestAnimationFrame(fall);
  }

  function revealScreen(animate = true, landed = false) {
    const round = dive.rounds.at(-1);
    const tier = TIERS[round.tier];
    const last = dive.rounds.length === TOTAL;
    tag.classList.remove("hurry");
    const moment = tier.points && GAME.prompts[dive.rounds.length - 1].moments?.find((m) => round.answer.includes(m.word));
    SCENE.party(moment?.show);
    show("reveal", `
      <section class="reveal ${round.tier}">
        ${moment?.show ? "" : window.MAXILLION_SPRITES.mark(round.tier)}
        <h2>${tier.name}</h2>
        <p>${round.answer ? `“${esc(round.answer)}”` : "Out of time"}</p>
        <p>${tier.points ? `<em>+${tier.points} pts</em> · sink ${metres(tier.points)}` : "+0 pts"}</p>
        <p class="note">${moment?.line ?? tier.line}</p>
      </section>
      <div class="next"><button id="on" class="big">${last ? "See results" : "Descend ▼"}</button></div>`);
    const words = tag.querySelector(".reveal").getBoundingClientRect(), shape = tag.querySelector(".mark")?.getBoundingClientRect().height;
    const title = document.createRange();
    title.selectNodeContents(tag.querySelector(".reveal h2"));
    SCENE.room({ top: words.top - (shape ? shape + 14 : 0), left: title.getBoundingClientRect().left });
    if (animate) SOUND.play(round.tier);
    // A stray second press of Enter shouldn't skip the reveal.
    const shownAt = Date.now();
    $("on").onclick = () => {
      if (Date.now() - shownAt < 350) return;
      if (last) return endScreen();
      SOUND.play("dive");
      nextPrompt();
    };
    $("on").focus({ preventScroll: true });
    sinkTo(score(), animate, landed);
    if (landed) { // The score jumps as the points arrive
      const box = document.querySelector(".score b");
      box.classList.remove("bump"); void box.offsetWidth; box.classList.add("bump");
    }
  }

  // A long leaderboard folds down to the top few and the player's own row.
  const TOP = 5, LONG = 8;
  let unfolded = false;

  function drawBoard(slot, rows) {
    const mine = first ?? dive, me = (r) => mine?.saved && BOARD.same(r.name, mine.name);
    const long = rows.length > LONG;
    // Each row opens to show that person's answers, but only for someone who has finished: they give the game away.
    const done = mine?.rounds.length === TOTAL;
    const entered = (r) => r.answers.split("|").slice(0, TOTAL).map((answer, i) => {
      const tier = Object.keys(TIERS).find((t) => TIERS[t].code === r.dive[i]) ?? "nothing";
      return `<li><span>${esc(GAME.prompts[i].prompt)}</span><i class="emoji">${TIERS[tier].emoji}</i><b>${answer ? esc(answer) : "Nothing landed"}</b><em class="${tier}">${TIERS[tier].points}</em></li>`;
    }).join("");
    let rank = 0;
    const lines = rows.map((r, i) => {
      if (!i || r.score !== rows[i - 1].score) rank = i + 1;
      if (long && !unfolded && i >= TOP && !me(r)) return "";
      const row = `<b>${rank}</b><span>${esc(r.name)}</span><em>${esc(r.score)}</em><i class="dive">${emojis(r.dive)}</i>`;
      return `<li class="${me(r) ? "me" : ""}${long && !unfolded && i > TOP ? " gap" : ""}">${done && r.answers
        ? `<details name="divers"><summary class="row">${row}</summary><ul class="entered">${entered(r)}</ul></details>` : `<div class="row">${row}</div>`}</li>`;
    });
    const secret = rows.some((r) => r.answers) ? `<p class="note">${done ? "Tap a name to see their answers." : "Finish your dive to see everyone's answers."}</p>` : "";
    slot.innerHTML = `${secret}<ol class="board">${lines.join("")}</ol>${long
      ? `<button type="button" class="link fold" aria-expanded="${unfolded}">${unfolded ? "Show less ▲" : `Show all ${rows.length} ▼`}</button>` : ""}`;
    if (!long) return;
    slot.querySelector(".fold").onclick = () => {
      unfolded = !unfolded;
      drawBoard(slot, rows);
      slot.querySelector(".fold").focus({ preventScroll: true });
      // Folding from far down the list shouldn't leave the player below it.
      if (!unfolded && slot.getBoundingClientRect().top < 0) slot.previousElementSibling.scrollIntoView({ block: "start" });
    };
  }

  // What everyone said to each question, most popular first, at the top of its dropdown.
  function fillSaid(rows) {
    const boxes = [...tag.querySelectorAll(".recap .said")];
    if (!boxes.length) return;
    const everyone = rows.filter((r) => r.answers).map((r) => r.answers.split("|"));
    if (!everyone.length) return;
    $("hint").textContent = "Tap a question to see what everyone said, and every answer.";
    boxes.forEach((box, i) => {
      const counts = new Map();
      for (const answers of everyone) counts.set(answers[i] ?? "", (counts.get(answers[i] ?? "") ?? 0) + 1);
      const tierOf = (name) => Object.keys(TIERS).find((t) => GAME.prompts[i].answers[t]?.some((entry) => entry.split("|")[0] === name)) ?? "nothing";
      const rows = [...counts].map(([name, n]) => ({ name, n, tier: tierOf(name) }))
        .sort((a, b) => !a.name - !b.name || b.n - a.n || TIERS[b.tier].points - TIERS[a.tier].points || a.name.localeCompare(b.name));
      const mine = dive.rounds[i];
      box.innerHTML = `<h4>What everyone said</h4><ul>${rows.map((r) => `
        <li class="${r.tier}${mine.tier !== "nothing" && r.name === mine.answer ? " me" : ""}" style="--part:${r.n / everyone.length}">
          <i class="emoji">${TIERS[r.tier].emoji}</i><span>${r.name ? esc(r.name) : "Nothing landed"}</span><em>${r.n}</em></li>`).join("")}</ul><h4>Every answer</h4>`;
    });
  }

  async function fillBoard() {
    const slot = $("board");
    slot.innerHTML = `<p class="note">Loading scores…</p>`;
    try {
      const rows = await BOARD.list(GAME.edition);
      if (!slot.isConnected) return;
      fillSaid(rows);
      if (rows.length) drawBoard(slot, rows);
      else slot.innerHTML = `<p class="note">Nobody has dived yet. The top spot is free.</p>`;
    } catch {
      if (!slot.isConnected) return;
      slot.innerHTML = `<p class="note">The scores didn't load.</p><button type="button" class="link">Try again</button>`;
      slot.querySelector("button").onclick = fillBoard;
      return;
    }
    if (!BOARD.shared) {
      slot.insertAdjacentHTML("beforeend",
        `<p class="note">Scores are saved in this browser only until the shared leaderboard is set up.</p>`);
    }
  }

  function boardScreen() {
    show("board", `<section class="sheet" tabindex="0" aria-label="Leaderboard"><div class="top"><p class="logo">Maximillion</p></div><h3>Leaderboard</h3><div id="board"></div><button id="back" class="big">Back</button></section>`);
    page();
    $("back").onclick = startScreen;
    fillBoard();
  }

  async function saveScore() {
    const slot = $("save");
    if (first) return fillBoard();
    if (dive.saved) { slot.innerHTML = ""; offerReplay(); return fillBoard(); }
    slot.innerHTML = `<p class="note">Saving your score…</p>`;
    try {
      try {
        await BOARD.save(GAME.edition, dive.name, score(), codes(), dive.rounds.map((r) => (r.tier === "nothing" ? "" : r.answer)).join("|"));
      } catch (err) {
        // An earlier try may have reached the board even though its reply got lost.
        const ours = err instanceof BOARD.NameTaken && dive.tried === dive.name
          && (await BOARD.list(GAME.edition)).some((r) => BOARD.same(r.name, dive.name) && r.score === score());
        if (!ours) throw err;
      }
      dive.saved = true;
      remember();
      slot.innerHTML = "";
      offerReplay();
    } catch (err) {
      if (!(err instanceof BOARD.NameTaken)) dive.tried = dive.name;
      remember();
      const taken = err instanceof BOARD.NameTaken;
      slot.innerHTML = `
        <form id="retry" autocomplete="off">
          <label for="rename">${taken ? `Someone called ${esc(dive.name)} got there first. Pick another name.` : "Your score didn't save. Check your connection and try again."}</label>
          <div class="field"><input id="rename" maxlength="20" required value="${esc(dive.name)}"><button class="go">Save</button></div>
        </form>`;
      $("retry").onsubmit = (e) => {
        e.preventDefault();
        const name = $("rename").value.trim().replace(/\s+/g, " ");
        if (!name) return;
        dive.name = name;
        remember();
        saveScore();
      };
    }
    fillBoard();
  }

  // Offered once the real score is on the leaderboard.
  function offerReplay() {
    $("again").innerHTML = `<button type="button" class="big">Play again for fun</button><p class="note">Replays don't change the leaderboard.</p>`;
    $("again").querySelector("button").onclick = () => {
      first ??= dive;
      dive = { name: first.name, rounds: [], deadline: 0, saved: false };
      sinkTo(0);
      SOUND.play("dive");
      nextPrompt();
    };
  }

  // Every accepted answer to one question, deepest first, with a tier filter and a search.
  function fillAnswers(slot, index) {
    // Like normalise, but keeps a leading "the" so "the o" finds "The Odyssey".
    const whole = (s) => normalise("x " + s).slice(2);
    const yours = dive.rounds[index];
    const { prompt, answers } = GAME.prompts[index];
    const all = Object.keys(TIERS).reverse().flatMap((tier) =>
      (answers[tier] ?? []).map((entry) => {
        const names = entry.split("|");
        const spellings = names.map(whole);
        return { tier, name: names[0], find: [...spellings, ...spellings.map((s) => s.replace(/ /g, ""))].join("|") };
      }));
    if (!all.length) {
      slot.innerHTML = `<p class="note">No answer list for this one yet.</p>`;
      return;
    }
    const tiers = [...new Set(all.map((a) => a.tier))];
    slot.innerHTML = `
      <div class="filters" role="group" aria-label="Show one tier">
        <button type="button" data-tier="" aria-pressed="true">All ${all.length}</button>
        ${tiers.map((t) => `<button type="button" data-tier="${t}" aria-pressed="false" title="${TIERS[t].name}"
          aria-label="${TIERS[t].name}"><i class="emoji">${TIERS[t].emoji}</i> ${all.filter((a) => a.tier === t).length}</button>`).join("")}
      </div>
      <input type="search" class="find" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search"
        aria-label="Search answers: ${esc(prompt)}" placeholder="Search all answers">
      <ul class="found" tabindex="0" aria-label="Answers"></ul>`;
    const search = slot.querySelector(".find");
    let only = "";
    const draw = () => {
      const typed = whole(search.value);
      const rows = all.filter((a) => (!only || a.tier === only) && a.find.includes(typed));
      slot.querySelector(".found").innerHTML = rows.map((a) => {
        const mine = yours.tier !== "nothing" && a.name === yours.answer;
        return `<li class="${a.tier}${mine ? " me" : ""}"><i class="emoji">${TIERS[a.tier].emoji}</i>
          <span>${esc(a.name)}${mine ? " <small>your answer</small>" : ""}</span><em>${TIERS[a.tier].points}</em></li>`;
      }).join("") || `<li class="none">Not on the list.</li>`;
      slot.querySelector(".found").scrollTop = 0;
    };
    search.oninput = draw;
    // On a phone, bring the search and its results above the keyboard.
    search.onfocus = () => setTimeout(() => {
      if (document.body.classList.contains("typing")) search.scrollIntoView({ block: "start" });
    }, 350);
    slot.querySelectorAll(".filters button").forEach((button) => {
      button.onclick = () => {
        only = button.dataset.tier;
        slot.querySelectorAll(".filters button").forEach((b) => b.setAttribute("aria-pressed", b === button));
        search.placeholder = only ? `Search ${TIERS[only].name} answers` : "Search all answers";
        draw();
      };
    });
    draw();
  }

  function endScreen() {
    const points = score();
    show("end", `
      <section class="sheet" tabindex="0" aria-label="Results">
      <div class="top"><p class="logo">Maximillion</p><span>dive complete</span></div>
      <div class="hero"><div>
        <p class="count">${first ? "Just for fun, you reached" : `${esc(dive.name)}, you reached`}</p>
        <h2 class="final">${metres(points)}</h2>
        <p>${points} of ${MAX_POINTS} points</p>
      </div><canvas id="stage" aria-hidden="true"></canvas></div>
      <div id="save">${first ? `<p class="note">Your first dive still counts. <button type="button" class="link" id="real">See that result</button></p>` : ""}</div>
      <h3>Leaderboard</h3>
      <div id="board"></div>
      <h3>Your dive</h3>
      <p class="note" id="hint">Tap a question to see every answer.</p>
      <ol class="recap">${dive.rounds.map((r, i) => `
        <li><details name="answers">
          <summary>
            <span>${esc(GAME.prompts[i].prompt)}</span>
            <i class="emoji">${TIERS[r.tier].emoji}</i>
            <b>${r.tier === "nothing" ? "Nothing landed" : esc(r.answer)}</b>
            <em class="${r.tier}">${TIERS[r.tier].points}</em>
          </summary>
          <div class="said"></div>
          <div class="answers"></div>
        </details></li>`).join("")}</ol>
      <button id="share" class="big">Copy result</button><div id="again"></div></section>`);
    page();
    SCENE.stage($("stage"));
    if (first) {
      offerReplay();
      $("real").onclick = () => { [dive, first] = [first, null]; sinkTo(score()); endScreen(); };
    }
    tag.querySelectorAll(".recap details").forEach((box, i) => {
      box.ontoggle = () => {
        const slot = box.querySelector(".answers");
        if (box.open && !slot.hasChildNodes()) fillAnswers(slot, i);
      };
    });
    $("share").onclick = async () => {
      const text = `Maximillion 🦐${first ? " (just for fun)" : ""}\n${points}\n\n${emojis(codes())}\n${location.href.split(/[?#]/)[0]}`;
      try {
        await navigator.clipboard.writeText(text);
        $("share").textContent = "Copied";
      } catch {
        prompt("Copy your result:", text);
      }
    };
    saveScore();
  }

  /* ---------- Start, or pick up where this browser left off ---------- */

  // Keep the tag above a phone's on-screen keyboard.
  const view = window.visualViewport;
  if (view) {
    const root = document.documentElement;
    const fit = () => {
      const hidden = Math.max(0, Math.max(innerHeight, root.clientHeight) - view.height * view.scale);
      const typing = hidden > 120;
      // Tapping the box makes an iPhone slide the page up behind the keyboard, so slide everything back into sight.
      slid = typing ? Math.max(0, view.offsetTop) : 0;
      root.style.setProperty("--keyboard", hidden + "px");
      root.style.setProperty("--slid", slid + "px");
      document.body.classList.toggle("typing", typing);
    };
    view.addEventListener("resize", fit);
    view.addEventListener("scroll", fit);
    // Some phones only settle after the last event.
    for (const type of ["focusin", "focusout"]) addEventListener(type, () => setTimeout(fit, 400));
  }

  sinkTo(score(), false);
  if (!dive) startScreen();
  else if (dive.rounds.length === TOTAL) endScreen();
  else if (dive.revealed) revealScreen(false);
  else promptScreen();
}
