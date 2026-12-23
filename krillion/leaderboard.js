/* The leaderboard.

   Fill in the two values below from a Supabase project (see SETUP.md) and scores
   are shared by everyone. Leave them empty and scores stay in this browser only.
   The publishable key is meant to be public; never paste the secret key here. */

window.MAXILLION_BOARD = (() => {
  const SUPABASE_URL = "https://bgcqgabiwtwvfbiurobk.supabase.co";
  const SUPABASE_KEY = "sb_publishable_il1DsfwPw6LveMxY3raErg_Fy1MYbSP";

  const shared = Boolean(SUPABASE_URL && SUPABASE_KEY);
  const table = SUPABASE_URL.replace(/\/+$/, "") + "/rest/v1/dive_scores";

  class NameTaken extends Error {}

  async function request(url, options = {}) {
    const res = await fetch(url, {
      ...options,
      signal: AbortSignal.timeout(10000),
      headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json", ...options.headers },
    });
    if (res.status === 409) throw new NameTaken();
    if (!res.ok) throw Object.assign(new Error("Leaderboard error " + res.status), { status: res.status });
    return res;
  }

  const localKey = (edition) => "maxillion:board:" + edition;
  const readLocal = (edition) => JSON.parse(localStorage.getItem(localKey(edition)) || "[]");
  const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

  // `dive` is one letter per round, such as "sdddrdr"; game.js turns it into emojis.
  // `answers` is what landed each round, joined with "|"; a round where nothing landed is empty.

  // Highest score first; ties go to whoever finished first.
  async function list(edition) {
    if (!shared) return readLocal(edition).sort((a, b) => b.score - a.score);
    const query = new URLSearchParams({
      select: "name,score,dive",
      edition: "eq." + edition,
      order: "score.desc,created_at.asc",
      limit: "500",
    });
    return (await request(table + "?" + query)).json();
  }

  // What everyone answered: one list per diver. Null if the database has no column for it (see SETUP.md).
  async function said(edition) {
    let rows;
    if (!shared) rows = readLocal(edition);
    else try {
      rows = await (await request(table + "?" + new URLSearchParams({ select: "answers", edition: "eq." + edition, answers: "not.is.null", limit: "500" }))).json();
    } catch { return null; }
    return rows.filter((r) => r.answers).map((r) => r.answers.split("|"));
  }

  async function save(edition, name, score, dive, answers) {
    if (!shared) {
      const rows = readLocal(edition);
      if (rows.some((r) => same(r.name, name))) throw new NameTaken();
      localStorage.setItem(localKey(edition), JSON.stringify([...rows, { name, score, dive, answers }]));
      return;
    }
    const send = (row) => request(table, { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify(row) });
    try { await send({ edition, name, score, dive, answers }); } catch (err) {
      if (![400, 401, 403].includes(err.status)) throw err;
      await send({ edition, name, score, dive }); // The score matters most, so it still goes in without the answers
    }
  }

  return { shared, list, said, save, same, NameTaken };
})();
