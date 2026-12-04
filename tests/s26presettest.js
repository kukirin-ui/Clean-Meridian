/* Chat 3.0.32: the owner's measured S26 set (github.com/kukirin-ui/s26-llamacpp-tuning). On an Xclipse GPU a model with no
   flash attention setting of its own starts with it off and an f16 KV cache, and the start script says -fa off; a model
   the owner set keeps his choice; the CPU backend and other GPUs are untouched; GPU layers, threads and cores never come
   from the set. Tweaks › Presets has "Alen S26 (measured)" first, without GPU layers, threads or cores, with the
   armv8.6-a+fp16 Vulkan build; the build's ARM architecture list offers armv8.6-a+fp16.
   node tests/s26presettest.js */
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const { chatSeed } = require("./chatseed");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" && !c ? "  | " + x : "")); if (!c) fails++; };

async function page(b, gpu) {
  const p = await b.newPage({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
  const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(g => { try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "off", level: "low", showcase: "off" })); localStorage.setItem("m-gpu", g); } catch (e) { } }, gpu);
  await p.addInitScript(chatSeed, { x: { choice: "local", web: "off" } });
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(900);
  return { p, errs };
}

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const { p, errs } = await page(b, "Samsung Xclipse 960");
  const r = await p.evaluate(() => {
    const plain = meshTuneFor({ id: "a", tune: { ngl: 40, threads: 3, cores: "6-8" } });
    const mine = meshTuneFor({ id: "b", tune: { fa: "on" } });
    const cpu = meshTuneFor({ id: "c", tune: { backend: "cpu" } });
    return { plain: { fa: plain.fa, ctk: plain.ctk, ngl: plain.ngl, threads: plain.threads, cores: plain.cores }, mine: mine.fa, cpu: cpu.fa };
  });
  ok(r.plain.fa === "off" && r.plain.ctk === "f16", "on Xclipse with the GPU: flash attention off, KV f16", JSON.stringify(r));
  ok(r.plain.ngl === 40 && r.plain.threads === 3 && r.plain.cores === "6-8", "GPU layers, threads and cores stay the owner's", JSON.stringify(r.plain));
  ok(r.mine === "on", "a model the owner set keeps his flash attention choice", r.mine);
  ok(r.cpu === "auto", "the CPU backend is untouched", r.cpu);
  const tp = await p.evaluate(() => {
    const first = TweaksPro.builtin[0], arch = TweaksPro.cats.find(c => c.id === "cpu").items.find(i => i.k === "arch");
    return { name: first.name, run: first.run, build: first.build, note: first.note || "", arch: arch.o.map(o => o[0]) };
  });
  ok(tp.name === "Alen S26 (measured)" && tp.run.fa === "off" && tp.run.ctk === "f16", "Presets: the owner's measured set comes first", JSON.stringify(tp.run));
  ok(!("ngl" in tp.run) && !("threads" in tp.run) && !("cores" in tp.run) && !("backend" in tp.run), "it carries no GPU layers, threads, cores or backend", JSON.stringify(tp.run));
  ok(tp.build.arch === "armv8.6-a+fp16" && tp.build.vulkan === true && tp.build.kleidi === false && tp.build.native === false, "its build: armv8.6-a+fp16 with Vulkan, no KleidiAI, not native", JSON.stringify(tp.build));
  ok(tp.arch.indexOf("armv8.6-a+fp16") >= 0, "the build's ARM architecture list offers armv8.6-a+fp16");
  ok(/Xclipse/.test(tp.note) && /10/.test(tp.note), "the preset says what it does and why", tp.note);
  ok(!errs.length, "no page errors", errs.join(" | "));
  await p.close();

  const o = await page(b, "Adreno (TM) 830");
  const r2 = await o.p.evaluate(() => meshTuneFor({ id: "a", tune: {} }).fa);
  ok(r2 === "auto", "another GPU (Adreno): untouched", r2);
  await o.p.close();
  await b.close();
  console.log(fails ? fails + " failed" : "all passed"); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
