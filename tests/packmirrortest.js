/* 3.0.00: the knowledge pack lives in Meridian Core only. The apps carry the engine, not the pack, and read it from Core's
   mirror (MeridianData.mirrorSection("pack")); with no Core the pack is empty and the app keeps working; when Core comes up
   later (or has a newer pack) the engine takes it; Core's own page reads the same section and has the Knowledge tree.
   node tests/packmirrortest.js */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const { PACK } = require("./corepack");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x && !c ? "  | " + String(x).slice(0, 260) : "")); if (!c) fails++; };
const pack = fs.readFileSync(PACK, "utf8").trim();

/* a Core whose mirror can be switched on later: window.__core(true) brings it up with the pack */
function fakeCore(T) {
  let up = false, v = 0;
  window.__core = function (on) { up = on; if (on) v++; };
  window.__reads = 0;
  window.MeridianData = {
    available: () => (up ? "1" : "0"), get: () => "", put: () => "ok", list: () => "{}", watch: () => "ok",
    mirrorIndex: () => (up ? JSON.stringify({ version: v, sections: { pack: v } }) : ""),
    mirrorSection: (n) => { if (!up || n !== "pack") return ""; window.__reads++; return T; }
  };
}

(async () => {
  const b = await chromium.launch(launchOpts({ webgl: true, args: ["--allow-file-access-from-files"] }));
  const errs = [];

  const p = await b.newPage({ viewport: { width: 360, height: 760 } });
  p.on("pageerror", e => errs.push("chat: " + e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(fakeCore, pack);
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(1200);
  const alone = await p.evaluate(() => ({ n: MeridianKnowledge.pack().cards, hits: MeridianKnowledge.search("termux storage permission denied").length, deck: !!window.MeridianDeck }));
  ok(alone.n === 0 && alone.hits === 0 && alone.deck, "without Core the pack is empty and the app still works", JSON.stringify(alone));

  await p.evaluate(() => __core(true));
  const up = await p.evaluate(() => { const r = MeridianKnowledge.pack(); return { n: r.cards, fromCore: r.fromCore, hit: (MeridianKnowledge.search("termux storage permission denied") || []).length, reads: __reads, data: window.MERIDIAN_KNOWLEDGE_DATA.cards.length }; });
  ok(up.n > 3000 && up.fromCore && up.hit > 0 && up.data === up.n, "when Core comes up, the engine reads the pack from Core's mirror", JSON.stringify(up));
  const again = await p.evaluate(() => { MeridianKnowledge.pack(); MeridianKnowledge.pack(); return __reads; });
  ok(again === up.reads, "the same version is not read again", again + " vs " + up.reads);
  const edit = await p.evaluate(() => {
    const id = "r1-big-moe-model-on-a-small-gpu-llama-cpp";
    MeridianCards.correct(id, "Lower --n-cpu-moe step by step until VRAM is nearly full; wrenmark", "");
    __core(true); MeridianKnowledge.pack();          /* Core has a newer pack: the owner's edits are applied to it again */
    MeridianCards.apply(true);
    return /wrenmark/.test(MeridianCards.card(id).body) && MeridianKnowledge.search("lower n-cpu-moe step by step wrenmark").some(h => h.card.id === id);
  });
  ok(edit, "a new pack from Core keeps the owner's edits");
  const hid = await p.evaluate(() => {
    const id = "r10-llama-server-prompt-cache-skip-prefill"; MeridianCards.hide(id);
    __core(true); MeridianKnowledge.pack();          /* another new pack while a card is hidden */
    const n = MeridianKnowledge.pack().cards, inList = MeridianCards.cards().filter(c => c.id === id).length, stash = MeridianCards.hidden().filter(c => c.id === id).length;
    MeridianCards.unhide(id);
    return { n, inList, stash, back: MeridianCards.cards().filter(c => c.id === id).length };
  });
  ok(hid.inList === 0 && hid.stash === 1 && hid.back === 1, "a hidden card stays hidden in a new pack and comes back once", JSON.stringify(hid));

  /* Core's own page: the same section, the Knowledge tree works there */
  const h = await b.newPage({ viewport: { width: 360, height: 760 } });
  h.on("pageerror", e => errs.push("core: " + e.message));
  await h.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await h.addInitScript(fakeCore, pack);
  await h.addInitScript(() => __core(true));
  await h.goto("file://" + path.join(ROOT, "out/assets/hub/index.html")); await h.waitForTimeout(1500);
  const core = await h.evaluate(() => ({ n: MeridianKnowledge.pack().cards, cards: !!window.MeridianCards && MeridianCards.cards().length, branches: window.MeridianCards ? MeridianCards.branches().length : 0 }));
  ok(core.n > 3000 && core.cards > 3000 && core.branches > 40, "Core's page reads the pack from its mirror", JSON.stringify(core));
  await h.evaluate(() => MeridianDeck.tree()); await h.waitForTimeout(400);
  ok(await h.evaluate(() => /Knowledge tree/.test((document.querySelector(".mdk-gv .top b") || {}).textContent || "")), "the Knowledge tree opens in Core");

  ok(!errs.length, "no page errors", errs.slice(0, 3).join(" | "));
  await b.close();
  console.log(fails ? fails + " failed" : "all passed");
  process.exit(fails ? 1 : 0);
})();
