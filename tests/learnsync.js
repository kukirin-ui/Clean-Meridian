/* Shared learned cards (shared/web/meridian-learn.js, 2026-11-16): standalone and linked through Meridian Core.
   Several apps run side by side, each with its own storage, around one Core that behaves like FamilyDataProvider.java's
   "since" and "putif" (the same page budget, row times that only grow, write-only-if-unchanged). Each app can be cut off from Core.
   Checked: works alone; the old shared list comes along once; a stale copy never overwrites a newer one; two apps changing the same
   card both keep their counts and sources; a deleted card does not come back; the same knowledge learned apart becomes one card in
   every app; similar cards are only listed, joined or kept apart on the owner's choice; Gaming keeps only gaming cards; 3000 cards
   sync in pages; text is scrubbed of personal data. Not run on Android: Core here is a stand-in written from the Java code.
   node tests/learnsync.js */
const fs = require("fs"), path = require("path"), vm = require("vm");
const SRC = fs.readFileSync(path.join(__dirname, "..", "shared/web/meridian-learn.js"), "utf8");
/* 3.0.1.4: every page with meridian-learn.js loads the family's sanitizer first; without it nothing is saved (fail closed) */
const SECRETS = fs.readFileSync(path.join(__dirname, "..", "shared/web/meridian-secrets.js"), "utf8");
const JAVA = fs.readFileSync(path.join(__dirname, "..", "apps/core/android/core/src/main/java/com/meridian/core/data/FamilyDataProvider.java"), "utf8");
const BUDGET = +JAVA.match(/SINCE_BUDGET = (\d+)/)[1], ROWS = +JAVA.match(/SINCE_ROWS = (\d+)/)[1];
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };

function makeCore(opts) {
  const db = {}; let last = 0, biggest = 0, calls = 0;
  const tick = () => (last = Math.max(Date.now(), last + 1));
  const ns = n => (db[n] = db[n] || {});
  return {
    db, stats: () => ({ biggest, calls }),
    bridge(app) {
      const b = {
        online: true,
        available: () => b.online ? "1" : "0",
        get: (n, k) => (b.online && ns(n)[k] ? ns(n)[k].v : ""),
        put: (n, k, v) => { if (!b.online) return ""; ns(n)[k] = { v, t: tick() }; return "ok"; },
        watch: () => "ok"
      };
      if (!opts || !opts.old) {
        b.since = (n, cursor) => {
          if (!b.online) return ""; calls++;
          let st = 0, sk = ""; if (cursor) { const bar = cursor.indexOf("|"); st = Number(bar < 0 ? cursor : cursor.slice(0, bar)) || 0; sk = bar < 0 ? "" : cursor.slice(bar + 1); }
          const all = Object.keys(ns(n)).map(k => ({ k, v: ns(n)[k].v, t: ns(n)[k].t })).filter(r => r.t > st || (r.t === st && r.k > sk)).sort((a, c) => a.t - c.t || (a.k < c.k ? -1 : 1));
          const rows = []; let size = 0, more = false, lt = st, lk = sk;
          for (const r of all) { const s = r.k.length + (r.v || "").length + 40; if (rows.length && (size + s > BUDGET || rows.length >= ROWS)) { more = true; break; } rows.push(r); size += s; lt = r.t; lk = r.k; }
          const out = JSON.stringify({ rows, next: lt + "|" + lk, more }); biggest = Math.max(biggest, out.length); return out;
        };
        b.putIf = (n, k, v, t) => {
          if (!b.online) return ""; calls++;
          const cur = ns(n)[k], ct = cur ? cur.t : 0;
          if (String(ct) !== String(t)) return JSON.stringify(cur ? { conflict: true, v: cur.v, t: String(ct) } : { conflict: true, t: "0" });
          const nt = tick(); ns(n)[k] = { v, t: nt }; return JSON.stringify({ ok: true, t: String(nt) });
        };
      }
      return b;
    }
  };
}
function makeApp(name, core, seed) {
  const store = new Map(Object.entries(seed || {}));
  const localStorage = { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) };
  const win = { MERIDIAN_APP: name }; if (core) win.MeridianData = core.bridge(name);
  const ctx = vm.createContext({ window: win, localStorage, console });
  vm.runInContext(SECRETS, ctx, { filename: "meridian-secrets.js" });
  vm.runInContext(SRC, ctx, { filename: "meridian-learn.js" });
  const ML = win.MeridianLearn;
  return { name, ML, win, store, bridge: win.MeridianData, sync: () => { ML._reset(); return ML.sync(); }, live: () => JSON.parse(JSON.stringify(ML.all())),
    raw: () => JSON.parse(store.get("m-learned") || "[]") };
}
const card = (t, m, extra) => Object.assign({ title: t, intent: t, method: m, category: "termux", from: "model:chat" }, extra || {});
const find = (a, pred) => a.live().find(pred);

/* 1. alone */
{
  const a = makeApp("chat", null);
  const r = a.ML.save(card("rsync fails to link", "pkg reinstall -y xxhash"));
  ok(r && !r.merged && a.live().length === 1 && a.ML.mode() === "", "without Core: the card is saved in the app and the app works alone");
  const r2 = a.ML.save(card("rsync fails to link", "pkg reinstall -y xxhash\npkg upgrade -y"));
  ok(r2.merged && a.live().length === 1 && /pkg upgrade/.test(a.live()[0].method) && a.ML.counts(a.live()[0], "uses") === 2, "the same title and intent is the same card: improved and counted, not duplicated");
}
/* 2. the old shared list comes along once, nothing lost */
{
  const core = makeCore();
  core.db.learned = { cards: { v: JSON.stringify([{ id: "L-old1", title: "Old one", intent: "old", method: "do x", uses: 3, at: "2026-11-01" }, { id: "L-old2", title: "Old two", intent: "old two", method: "do y" }]), t: 1 } };
  const chat = makeApp("chat", core, { "m-learned": JSON.stringify([{ id: "L-mine", title: "Chat only", intent: "c", method: "do z" }]) });
  const nc = makeApp("nullcloud", core);
  chat.sync(); nc.sync();
  const ids = a => a.live().map(c => c.id).sort().join(",");
  ok(ids(chat) === "L-mine,L-old1,L-old2" && ids(nc) === "L-mine,L-old1,L-old2", "the old shared list and each app's own cards reach every app", ids(nc));
  ok(Object.keys(core.db["learned.c"] || {}).length === 3 && chat.ML.mode() === "rows", "each card is its own row in Core");
  ok(nc.ML.counts(find(nc, c => c.id === "L-old1"), "uses") === 3, "an old card keeps its count");
}
/* 3. the bug that was there: a stale copy overwrote a newer one */
{
  const core = makeCore(), par = makeApp("parallel", core), nc = makeApp("nullcloud", core);
  const x = par.ML.save(card("git push asks for a password", "use a token in the credential helper")).card;
  nc.sync(); ok(!!find(nc, c => c.id === x.id), "NullCloud has the card");
  par.ML.save(card("git push asks for a password", "use a token in the credential helper\ngit config credential.helper store"));
  nc.sync();
  ok(/credential\.helper store/.test(find(nc, c => c.id === x.id).method), "NullCloud gets Parallel's newer version, not its own older copy");
  nc.ML.save(card("something else", "do q")); nc.sync(); par.sync();
  ok(/credential\.helper store/.test(JSON.parse(core.db["learned.c"][x.id].v).method) && /credential\.helper store/.test(find(par, c => c.id === x.id).method), "a later save in NullCloud does not put the old version back in Core");
}
/* 4. two apps change the same card at the same time */
{
  const core = makeCore(), chat = makeApp("chat", core), nc = makeApp("nullcloud", core);
  const x = chat.ML.save(card("pip fails with ssl", "pkg install openssl", { sources: ["https://a.example/1"] })).card; nc.sync();
  nc.bridge.online = false;
  nc.ML.save(card("pip fails with ssl", "pkg install openssl", { sources: ["https://b.example/2"], confirm: true }));
  chat.ML.save(card("pip fails with ssl", "pkg install openssl", { sources: ["https://c.example/3"], confirm: true }));
  nc.bridge.online = true; nc.sync(); chat.sync(); nc.sync();
  const a = find(chat, c => c.id === x.id), b = find(nc, c => c.id === x.id);
  ok(chat.ML.counts(a, "confirms") === 2 && nc.ML.counts(b, "confirms") === 2, "both apps' confirmations are kept (1 + 1 = 2), in both apps", JSON.stringify(a.confirms));
  ok(["https://a.example/1", "https://b.example/2", "https://c.example/3"].every(u => a.sources.includes(u) && b.sources.includes(u)), "the sources of both changes are kept");
  const canon = v => Array.isArray(v) ? "[" + v.map(canon).join(",") + "]" : v && typeof v === "object" ? "{" + Object.keys(v).sort().map(k => k + ":" + canon(v[k])).join(",") + "}" : JSON.stringify(v);
  const plain = c => { const o = Object.assign({}, c); delete o.ct; delete o.dirty; return canon(o); };
  ok(plain(a) === plain(b), "both apps end with the same card", plain(a) === plain(b) ? "" : plain(a) + " vs " + plain(b));
}
/* 5. a deleted card does not come back */
{
  const core = makeCore(), chat = makeApp("chat", core), nc = makeApp("nullcloud", core), par = makeApp("parallel", core);
  const x = chat.ML.save(card("wrong advice", "do something bad")).card; nc.sync(); par.sync();
  par.bridge.online = false;
  chat.ML.remove(x.id); nc.sync();
  ok(!find(nc, c => c.id === x.id) && !find(chat, c => c.id === x.id), "removed in Chat: gone in NullCloud too");
  par.bridge.online = true; par.sync(); nc.sync(); chat.sync();
  ok(!find(par, c => c.id === x.id) && !find(nc, c => c.id === x.id) && !find(chat, c => c.id === x.id), "Parallel was offline with the old copy: after it syncs the card stays gone everywhere");
}
/* 6. the same knowledge learned apart becomes one card in every app */
{
  const core = makeCore(), chat = makeApp("chat", core), par = makeApp("parallel", core);
  chat.bridge.online = par.bridge.online = false;
  const a = chat.ML.save(card("node-gyp fails on termux", "pkg install python make clang")).card;
  const b = par.ML.save(card("node-gyp fails on termux", "pkg install python make clang\nnpm rebuild")).card;
  ok(a.id !== b.id, "learned apart, two ids");
  chat.bridge.online = par.bridge.online = true; chat.sync(); par.sync(); chat.sync(); par.sync();
  const fpLive = x => x.live().filter(c => c.fp === a.fp);
  ok(fpLive(chat).length === 1 && fpLive(par).length === 1 && fpLive(chat)[0].id === fpLive(par)[0].id, "one card with that fingerprint, the same id in both apps", fpLive(chat).map(c => c.id).join(","));
  const keep = fpLive(par)[0], gone = keep.id === a.id ? b.id : a.id, tomb = par.raw().find(c => c.id === gone);
  ok(tomb && tomb.deleted && tomb.mergedInto === keep.id, "the other id is a tombstone that points to the card that stayed");
  ok(chat.ML.counts(keep, "uses") === 2, "both apps' uses are counted", JSON.stringify(keep.uses));
}
/* 7. similar is not the same: listed for the owner, never joined by itself */
{
  const core = makeCore(), chat = makeApp("chat", core), nc = makeApp("nullcloud", core);
  chat.ML.save(card("pip install fails with ssl error", "pkg install openssl"));
  chat.ML.save(card("pip install fails with ssl error on termux", "pkg install python-pip openssl-tool"));
  chat.ML.save(card("ffmpeg cannot open the camera", "termux-setup-storage"));
  nc.sync();
  const d = nc.ML.duplicates();
  ok(nc.live().length === 3 && d.length === 1 && /ssl error/.test(d[0].titles[0]), "two similar cards stay two cards; duplicates() lists the pair", JSON.stringify(d));
  nc.ML.keepBoth(d[0].a, d[0].b); chat.sync();
  ok(chat.ML.duplicates().length === 0 && nc.ML.duplicates().length === 0, "Keep both: the pair is not listed again, in either app");
  const core2 = makeCore(), c2 = makeApp("chat", core2), n2 = makeApp("nullcloud", core2);
  const p = c2.ML.save(card("git clone fails with tls", "pkg install ca-certificates")).card, q = c2.ML.save(card("git clone fails with tls error", "pkg upgrade -y openssl")).card;
  n2.sync(); const m = n2.ML.merge(p.id, q.id); c2.sync();
  const left = c2.live().filter(c => /git clone/.test(c.title));
  ok(m && left.length === 1 && left[0].id === p.id && /ca-certificates/.test(left[0].method) && /openssl/.test(left[0].method), "Merge: one card with both methods, in both apps");
}
/* 8. Gaming keeps only gaming cards; its own card reaches the others */
{
  const core = makeCore(), chat = makeApp("chat", core), g = makeApp("gaming", core);
  chat.ML.save(card("rsync fails to link", "pkg reinstall -y xxhash"));
  const gc = g.ML.save(card("fps drops when hot", "lower the target in Gaming's Tweaks yourself", { category: "gaming", from: "model:gaming" })).card;
  g.sync(); chat.sync();
  ok(g.live().length === 1 && g.live()[0].id === gc.id && !g.raw().some(c => /rsync/.test(c.title)), "Gaming keeps only its gaming card, not the others' knowledge");
  ok(chat.live().some(c => c.id === gc.id), "Gaming's card reaches Chat");
}
/* 9. an older Core (no since/putIf): one shared list, the newer version wins */
{
  const core = makeCore({ old: true }), chat = makeApp("chat", core), nc = makeApp("nullcloud", core);
  const x = chat.ML.save(card("old core card", "step one")).card;
  ok(nc.ML.mode() === "list" && nc.live().some(c => c.id === x.id), "older Core: the card still reaches the other app");
  const stale = nc.raw(); stale.push(Object.assign({}, x, { method: "stale", rev: 0, upd: 1 })); nc.store.set("m-learned", JSON.stringify(stale));
  chat.ML.save(card("old core card", "step one\nstep two"));
  ok(/step two/.test(find(nc, c => c.id === x.id).method), "older Core: the newer version wins over a stale copy in the app");
}
/* 10. 3000 cards in pages */
{
  const core = makeCore(), chat = makeApp("chat", core), nc = makeApp("nullcloud", core);
  const many = []; for (let i = 0; i < 3000; i++) many.push({ id: "L-m" + i, title: "card " + i, intent: "card number " + i, method: "step " + "x".repeat(1200), fp: "x:" + i, rev: 1, upd: 1000 + i, by: "chat", dirty: true });
  chat.store.set("m-learned", JSON.stringify(many)); chat.sync(); nc.sync();
  ok(nc.live().length === 3000, "3000 cards reach the other app", nc.live().length);
  ok(core.stats().biggest < 500000, "no answer from Core is near Android's 1 MB call limit", core.stats().biggest + " characters");
}
/* 11. personal data stays out */
{
  const a = makeApp("parallel", null);
  const t = a.ML.scrub("/data/data/com.termux/files/home/proj/run.py by u0_a213 token=abcd1234efgh ghp_ABCDEFGHIJKLMNOPQRSTUVWX alen@example.com /storage/emulated/0/Download/x.txt");
  ok(!/u0_a213|abcd1234efgh|ghp_|alen@|Download|com\.termux\/files\/home/.test(t) && /~\/proj\/run\.py/.test(t), "scrub: home paths, the Android user, tokens, addresses and storage paths are removed", t);
  ok(a.ML.personal("my key is ghp_ABCDEFGHIJKLMNOPQRSTUVWX") && !a.ML.personal(t), "personal() catches a key left in the text, and passes the scrubbed text");
}
console.log(fails ? fails + " FAILED" : "all passed");
process.exit(fails ? 1 : 0);
