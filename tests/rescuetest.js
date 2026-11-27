/* Chat's last step (3.0.00): the only local model does not start. With an online key, the online seat answers and says
   why; without one, the reason comes with the closest library card. Two checks. node tests/rescuetest.js */
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const { chatSeed, model } = require("./chatseed");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + String(x).slice(0, 220).replace(/\n/g, " ") : "")); if (!c) fails++; };

function fakes() {
  try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "off", level: "low", showcase: "off" })); } catch (e) { }
  const T = window.__t = { reqs: [], key: true };
  const over = window.__mf.over;
  over["MeridianPhone.hasProviderKey"] = function (p) { return p === "custom" ? true : T.key; };
  over["MeridianPhone.agentStart"] = function (json) {
    const req = JSON.parse(json), id = "t" + T.reqs.length; T.reqs.push(req);
    setTimeout(function () { window.__meridianEvent({ type: "agent-done", id: id, result: { ok: true, content: "Online answer." } }); }, 30);
    return id;
  };
}

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
  const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(fakes);
  await p.addInitScript(chatSeed, { x: { choice: "local", web: "off", online: true, mesh: { on: true, models: [model("m2", "Only 2B", 2)] } } });
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(900);
  await p.evaluate(() => { window.meshLoad = function () { return Promise.resolve({ ok: false, msg: "llama-server exited (code 1)" }); }; });
  const send = async text => {
    await p.evaluate(() => { xsheet = null; drawerOpen = false; paint(); });
    await p.fill("#draft", text); await p.click("#send");
    await p.waitForFunction(() => !busy, null, { timeout: 15000 }).catch(() => null); await p.waitForTimeout(300);
    return p.evaluate(() => { const m = curChat().messages; return m[m.length - 1].content; });
  };

  let r = await send("termux says permission denied on storage, how do I fix it");
  ok(/did not start|exited/.test(r) && /answered online by/.test(r) && /Online answer\./.test(r), "no local model starts, a key is there: the online seat answers and says why", r);

  /* 3.0.00 privacy: a key alone sends nothing; Online when local fails is the owner's switch */
  const n0 = await p.evaluate(() => __t.reqs.length);
  await p.evaluate(() => { X.online = false; });
  r = await send("termux says permission denied on storage, how do I fix it");
  ok(!/Online answer/.test(r) && await p.evaluate(n => __t.reqs.length === n, n0), "Online when local fails is off: a saved key sends nothing, the library card answers", r);
  await p.evaluate(() => { X.online = true; });

  await p.evaluate(() => { __t.key = false; });
  r = await send("termux says permission denied on storage, how do I fix it");
  ok(/exited/.test(r) && /closest card from Meridian's library|No card in Meridian's library/.test(r) && !/Online answer/.test(r), "no key: the reason and the closest library card", r);

  if (errs.length) ok(false, "page errors", errs.join(" | "));
  await b.close();
  console.log(fails ? fails + " failed" : "all passed");
  process.exit(fails ? 1 : 0);
})();
