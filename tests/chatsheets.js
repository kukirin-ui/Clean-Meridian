/* 2.5.0 U: Chat has one look. The old Desk and Library pages (with their own header) are gone: the menu opens
   Termux files and About as sheets; old role seat names become Seat 1, 2, 3; Online (BYOK) holds the provider, model, key, answer and privacy settings and
   keeps each change; the old Desk's projects and imported notes move into Projects and Files once.
   Phone size 340 x 740, shared bridge mock tests/bridges.js.   node tests/chatsheets.js   (needs the Node playwright package) */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const { chatSeed } = require("./chatseed");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const fs_src = fs.readFileSync(path.join(ROOT, "out/assets/www/chat.js"), "utf8").replace(/const OLD_SEAT = [^\n]*/, "");
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const ctx = await b.newContext({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", e => errs.push("pageerror: " + e.message));
  p.on("console", m => { if (m.type() === "error") errs.push(m.text().slice(0, 200)); });
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(() => { if (!sessionStorage.getItem("desk-seeded")) { sessionStorage.setItem("desk-seeded", "1"); localStorage.setItem("m-chat-cfg", JSON.stringify({ activeSeat: "clerk", seats: [{ id: "clerk", name: "Clerk", stay: true, mode: "online", provider: "groq", model: "openai/gpt-oss-120b" }, { id: "scout", name: "Research", stay: false, mode: "online", provider: "openai", model: "gpt-4o-mini" }] })); localStorage.setItem("m-chat-desk", JSON.stringify({ projects: [{ id: "d1", name: "Garden", note: "Plants and water" }], imports: [{ id: "i1", name: "todo.txt", kind: "text", text: "buy seeds" }] })); } });
  await p.addInitScript(() => { window.__mf.over["MeridianPhone.entries"] = function () { return "models/\nnotes.txt\n"; }; window.__mf.over["MeridianPhone.readFile"] = function () { return "hello from termux"; }; });
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(900);
  const menu = async () => { await p.evaluate(() => { xsheet = null; drawerOpen = true; paint(); }); await p.waitForTimeout(150); };
  const oneHeader = () => p.evaluate(() => document.querySelectorAll("#app header").length === 1 && !document.querySelector(".stage, .plate, #settingsheet"));

  // 0. seats: an old role name becomes Seat 1, a name you gave stays
  const seats = await p.evaluate(() => cfg.seats.map(x => x.name).join(","));
  ok(seats === "Seat 1,Research", "an old default seat name becomes Seat 1; your own name stays", seats);
  ok(!/\b(Clerk|Scout|Scribe)\b/.test(fs_src), "no role names left in Chat's code");

  ok(await p.evaluate(() => { const e = document.getElementById("xmodel"); return e && e.scrollWidth <= e.clientWidth; }), "the model button fits the header at 340 px");

  // 1. the menu: Termux files and About, no Desk or Library
  await menu();
  const items = await p.evaluate(() => Array.from(document.querySelectorAll("#xdrawer [data-xgo]")).map(b => b.getAttribute("data-xgo")));
  ok(items.includes("tfiles") && items.includes("about") && !items.includes("desk") && !items.includes("library"), "the menu has Termux files and About, no Desk or Library", items.join(" "));

  // 2. Termux files: list, open a file, back
  await p.click('[data-xgo="tfiles"]'); await p.waitForTimeout(300);
  const tf = await p.evaluate(() => ({ t: document.querySelector(".x-sheeth b").textContent, rows: Array.from(document.querySelectorAll("[data-tx]")).map(b => b.getAttribute("data-tx")) }));
  ok(tf.t === "Termux files" && tf.rows.join(",") === "models/,notes.txt", "Termux files lists folders first, then files", JSON.stringify(tf));
  ok(await oneHeader(), "one header, no old page parts");
  await p.click('[data-tx="notes.txt"]'); await p.waitForTimeout(250);
  ok(/hello from termux/.test(await p.evaluate(() => (document.querySelector(".x-pre") || {}).textContent || "")), "a file opens inside the sheet");
  await p.click("#tx-back"); await p.waitForTimeout(150);
  ok(await p.evaluate(() => document.querySelectorAll("[data-tx]").length === 2), "Back returns to the list");

  // 3. About
  await menu(); await p.click('[data-xgo="about"]'); await p.waitForTimeout(250);
  const ab = await p.evaluate(() => document.querySelector(".x-sheet").innerText);
  ok(/All rights reserved/.test(ab) && !/open source|seat you tap/i.test(ab) && /kalyx\.solutions@proton\.me/.test(ab), "About: all rights reserved, current text, support address");
  ok(await oneHeader(), "About is a sheet, one header");

  // 4. Online (BYOK): one sheet, each change kept, the key saved with Save
  await p.evaluate(() => { xsheet = "online"; paint(); }); await p.waitForTimeout(250);
  ok(await p.evaluate(() => !!document.getElementById("cfg-prov") && !!document.getElementById("cfg-key") && !!document.getElementById("cfg-icm") && !!document.getElementById("cfg-vpn") && !!document.getElementById("seat-add")), "Online holds provider, key, ICM, VPN and seats");
  await p.selectOption("#cfg-prov", "openrouter"); await p.waitForTimeout(200);
  ok(await p.evaluate(() => cfg.provider === "openrouter" && !document.getElementById("ormodels").hidden && JSON.parse(localStorage.getItem("m-chat-cfg")).provider === "openrouter"), "a new provider is kept and its own options show");
  await p.fill("#cfg-model", "test/model-a"); await p.dispatchEvent("#cfg-model", "change");
  ok(await p.evaluate(() => JSON.parse(localStorage.getItem("m-chat-cfg")).model === "test/model-a"), "the model id is kept when it changes");
  const icm0 = await p.evaluate(() => cfg.icm !== false);
  await p.click("#cfg-icm"); await p.waitForTimeout(100);
  ok(await p.evaluate(was => (JSON.parse(localStorage.getItem("m-chat-cfg")).icm !== false) === !was, icm0), "the ICM switch is kept at once");
  await p.fill("#cfg-key", "sk-test"); await p.click("#savecfg"); await p.waitForTimeout(200);
  ok(await p.evaluate(() => window.__mf.calls.some(c => c.bridge === "MeridianPhone" && c.method === "saveProviderKey")), "Save stores the pasted key");
  ok(await oneHeader(), "Online is a sheet, one header");

  // 5. the old Desk moved into Projects and Files, once
  const mig = await p.evaluate(() => ({ proj: X.projects.filter(x => x.name === "Garden").length, inst: (X.projects.find(x => x.name === "Garden") || {}).instructions, file: X.files.filter(f => f.name === "todo.txt").length }));
  ok(mig.proj === 1 && mig.inst === "Plants and water" && mig.file === 1, "the old Desk's project and note are in Projects and Files", JSON.stringify(mig));
  await p.reload(); await p.waitForTimeout(800);
  ok(await p.evaluate(() => X.projects.filter(x => x.name === "Garden").length === 1 && X.files.filter(f => f.name === "todo.txt").length === 1), "a second start does not copy them again");

  ok(!errs.length, "no console errors", errs.slice(0, 3).join(" | "));
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})();
