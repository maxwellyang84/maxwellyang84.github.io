/* The greenEats team, drawn from their nwHacks photo. Each teammate has a walking picture and
   a posing one. Columns 4 to 27 line up with Maxwell's 24. */
window.TEAM = (() => {
  const WIDE = 32;
  const draw = (ink, rows, extra = []) => {
    const c = document.createElement("canvas"), g = c.getContext("2d");
    c.width = WIDE; c.height = rows.length;
    const dot = (color, x, y, w, h) => { g.fillStyle = color; g.fillRect(x + 4, y, w, h); };
    rows.forEach((row, y) => [...row].forEach((ch, x) => ink[ch] && dot(ink[ch], x, y, 1, 1)));
    for (const [ch, x, y, w, h] of extra) dot(ink[ch], x, y, w, h);
    return c;
  };
  const GOLD = { g: "#ffcf4a", y: "#d99a22", W: "#ffffff", K: "#1d1824", E: "#1d1824", L: "#e4eef2", M: "#a8484a", P: "#f29a8c" };

  // A beanie, glasses and a beard, in a navy fleece and checked pyjama trousers
  const beanie = { ...GOLD, H: "#26352f", h: "#354840", S: "#c98f66", s: "#a9714c", G: "#1d1824", D: "#211a1b", F: "#2b3f7c", f: "#1f2e5e", Z: "#c9d1dc", Q: "#e9eef7", q: "#4a64ad" };
  const beanieHead = [
    ".......HHHHHHHHHH.......",
    ".....HHhHHHHHHHHHHH.....",
    "....HHhHHHHHHHHHHHHH....",
    "....HHhHHHHHHHHHHHHH....",
    "....HHHHHHHHHHHHHHHH....",
    "....hHhHhHhHhHhHhHhH....",
    "....hHhHhHhHhHhHhHhH....",
    "....SSSSSSSSSSSSSSSS....",
    "....SGGGGGSSSSGGGGGS....",
    "...SSGLLLGGGGGGLLLGSS...",
    "...SSGLELGSSSSGLELGSS...",
    "....SGGGGGSSSSGGGGGS....",
    "....DSSSSSSssSSSSSSD....",
    "....DDDSSSDDDDSSSDDD....",
    "....DDDDDDDDDDDDDDDD....",
    "....DDDDWWWWWWWWDDDD....",
    ".....DDDDDDDDDDDDDD.....",
    "......DDDDDDDDDDDD......",
    ".......DDDDDDDDDD.......",
    ".....FFFFFFFFFFFFFF.....",
    "....FFFFFFFfZFFFFFFF....",
  ];
  const beanieLegs = [
    ".....FFFFFFFFFFFFFF.....",
    ".....QqQqQq..qQqQqQ.....",
    ".....qQqQqQ..QqQqQq.....",
    ".....QqQqQq..qQqQqQ.....",
    ".....qQqQqQ..QqQqQq.....",
    "....WWWWWWW..WWWWWWW....",
  ];
  const one = {
    walk: draw(beanie, [...beanieHead, "...FFfFWWFFfZFFFFfFFF...", "...FFfFFFFFfFFFFFfFFF...", "...SSfFFFFFFFFFFFfSSS...", ...beanieLegs]),
    // Arms around the people on either side, medal between the teeth
    pose: draw(beanie, [...beanieHead, "....FFFWWFFfZFFFFFFF....", ".....FFFFFFfFFFFFFF.....", ".....FFFFFFFFFFFFFF.....", ...beanieLegs],
      [["F", 1, 20, 4, 3], ["f", 1, 22, 4, 1], ["F", 19, 20, 4, 3], ["f", 19, 22, 4, 1], ["g", 10, 15, 4, 3], ["y", 10, 17, 4, 1]]),
  };

  // Swept-back hair and glasses, looking along the line, in a dark checked shirt
  const plaid = { ...GOLD, H: "#7a5236", h: "#96693f", S: "#f3c3a4", s: "#d99f7d", C: "#23585a", c: "#22386a", T: "#1b1d22", N: "#2d3140" };
  const plaidHead = [
    "......HHHHHHHHHHHH......",
    ".....HHhhHHHHHHHHHHH....",
    "....HHhhHHHHHHHHHHHH....",
    "....HHHHHHHHHHHHHHHH....",
    "....HHHHSSSSSSSSSSSS....",
    "....HHHSSSSSSSSSSSSS....",
    "....HHSSSSSSSSSSSSSS....",
    "....HSSSKKKKKSSKKKKK....",
    "...SSKKKKLLLKKKKLLLK....",
    "...SSSSSKLLEKSSKLLEK....",
    "....SSSSKKKKKSSKKKKK....",
    "....SSSSSSSSSSSsSSSS....",
    "....SSPSSSSSSSSSSSPS....",
    "....SSSSSSSSWWWWWSSS....",
    ".....SSSSSSSSMMMSSS.....",
    "......sSSSSSSSSSSs......",
    "........ssSSSSss........",
    "......CCTTTTTTTTCC......",
    "....CcCCTTTTTTTTCcCC....",
    "...cCcCcTTTTTTTTcCcCc...",
    "...CcCcCTTTTTTTTCcCcC...",
    "...cCcCcTTTTTTTTcCcCc...",
    "...CcCcCTTTTTTTTCcCcC...",
  ];
  const plaidLegs = [
    ".....cCcTTTTTTTTcCc.....",
    "......NNNNN..NNNNN......",
    "......NNNNN..NNNNN......",
    "......NNNNN..NNNNN......",
    "......NNNNN..NNNNN......",
    ".....WWWWWW..WWWWWW.....",
  ];
  const two = {
    walk: draw(plaid, [...plaidHead, "...SSCcCTTTTTTTTCcCSS...", ...plaidLegs]),
    pose: draw(plaid, [...plaidHead, "...SSCcCTTTTTTTTCcC.....", ...plaidLegs],
      [["C", 18, 16, 3, 6], ["c", 19, 16, 1, 6], ["c", 18, 18, 3, 1], ["s", 15, 11, 5, 5], ["S", 16, 12, 4, 3], ["g", 13, 13, 3, 3], ["y", 13, 15, 3, 1]]),
  };

  // The tall one: curly hair, a black fleece and light jeans
  const curls = { ...GOLD, H: "#2c211f", h: "#4a3833", S: "#f0c2a2", s: "#d59c7b", F: "#2a3034", f: "#3d464b", Z: "#97a1a7", J: "#9dbde0", j: "#7fa3cc" };
  const curlsHead = [
    ".......HH.HHH.HH........",
    ".....HHHhHHhHHHHHH......",
    "....HHhHHHHHHHhHHHHH....",
    "....HHHHHhHHHHHHHhHH....",
    "....HHhHHHHHHhHHHHHH....",
    "....HHHSSHHSSSHSSHHH....",
    "....HSSSSSSSSSSSSSSH....",
    "....SSSHHHSSSSHHHSSS....",
    "...SSSSSSSSSSSSSSSSSS...",
    "...SSSSEESSSSSSEESSSS...",
    "...SSSSEESSSSSSEESSSS...",
    "....SPPSSSSssSSSSPPS....",
    "....SSSSWWWWWWWWSSSS....",
    "....SSSSSWWWWWWSSSSS....",
    ".....SSSSSSSSSSSSSS.....",
    "......sSSSSSSSSSSs......",
    ".......fffSSSSfff.......",
    ".....FFFFFFFFFFFFFF.....",
    "....FFFFFFFfZFFFFFFF....",
    "...FFfFWWFFfZFFFFfFFF...",
    "...FFfFFFFFfZFFFFfFFF...",
    "...FFfFFFFFFFFFFFfFFF...",
    "...FFfFFFFFFFFFFFfFFF...",
  ];
  const curlsLegs = [
    ".....FFFFFFFFFFFFFF.....",
    ".....JJJJJj..JJJJJj.....",
    ".....JJJJJj..JJJJJj.....",
    ".....JJJJJj..JJJJJj.....",
    ".....JJJJJj..JJJJJj.....",
    ".....JJJJJj..JJJJJj.....",
    "....WWWWWWW..WWWWWWW....",
  ];
  const three = {
    walk: draw(curls, [...curlsHead, "...SSfFFFFFFFFFFFfSSS...", ...curlsLegs]),
    pose: draw(curls, [...curlsHead, ".....FFFFFFFFFFFFFF.....", ...curlsLegs],
      [["F", 1, 18, 4, 3], ["f", 1, 20, 4, 1], ["F", 16, 15, 5, 6], ["f", 16, 15, 1, 6], ["s", 12, 11, 7, 5], ["S", 13, 12, 5, 3], ["g", 10, 12, 3, 3], ["y", 10, 14, 3, 1]]),
  };

  // Maxwell from the chin down, holding his medal up. It goes over his usual sprite from row 15.
  const jacket = { ...GOLD, S: "#f8c9a0", s: "#dd9f77", B: "#4d549c", b: "#363b78", k: "#25243f", T: "#c9b594", c: "#9fd8ee", N: "#6f9fe0" };
  const me = {
    pose: draw(jacket, [
      "ggg.....................",
      "ggg.....................",
      "yyy.....................",
      "SSS.....................",
      "SSs.....................",
      "BBB...BBBBssBBBB........",
      ".BBBBBBBkBBBBkTBB.......",
      "..BBBBbBkBBBBkTbBB......",
      "......bBBKKKKTBbBB......",
      "......BTBKccKBBBBB......",
      "......TBBBBBBBBBSS......",
      ".....NNNNN..NNNNN.......",
      ".....NNNNN..NNNNN.......",
      "....WWWWWW..WWWWWW......",
    ]),
  };

  return { me, mates: [one, two, three] };
})();
