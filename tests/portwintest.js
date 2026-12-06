/* 3.0.34 Tweaks › Ports as port cards and port windows (apps/chat/web/port-windows.js).
   1. Tweaks opens on Ports: one card per port (8080, 8081, 8082, the search model), each with Load, Stop, Open; the old
      Ports section is gone (its build part is in the windows); a model row puts a model on a port by its number.
   2. A port opens as a window: moved by its bar, resized by its corner, shrunk to a chip and opened again, closed; two at once.
   3. Its pages: Model, Build, Test, State, each with a back arrow to the terminal.
   4. New port: 8083 with its own role and build, in the cards, in the start scripts (its own pod and log, stops only
      itself); loading on 8080 no longer stops the other ports; Remove takes it away.
   5. The scripts are real shell: the shell keeps cd and export between commands, the live read and the quick answer parse
      what a real llama-server answers (a fake curl and HOME here).
   node tests/portwintest.js  (SHOTS=dir saves screenshots) */
const fs = require("fs"), os = require("os"), path = require("path"), { execFileSync } = require("child_process");
const { chromium } = require("playwright"), { launchOpts } = require("./chrome"), { chatSeed, model } = require("./chatseed");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };
const shot = async (p, n) => { if (process.env.SHOTS) await p.screenshot({ path: path.join(process.env.SHOTS, n + ".png") }); };
const bashOk = (s) => { try { execFileSync("bash", ["-n"], { input: s }); return true; } catch (e) { return false; } };

(async () => {
  const b = await chromium.launch(launchOpts({ args: ["--allow-file-access-from-files"] }));
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" }); const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(chatSeed, { x: { mesh: { models: [model("a1", "Qwen3.5-4B", 2.7), model("a2", "Qwen3.5-2B", 1.3), model("a3", "Qwen3.5-0.8B", 0.8)], loaded: "a1", lock: "a1" }, pipe: { v: 2, fixer: "a1", helper: "a2", judge: "", up: { helper: "a2" }, sig: {}, nctx: {}, ran: {} } } });
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(800);

  /* 1 */
  await p.evaluate(() => { drawerOpen = false; X.tweaksSec = "ports"; xsheet = "phone"; paint(); }); await p.waitForTimeout(400);
  const A = await p.evaluate(() => ({
    cards: [...document.querySelectorAll(".pw-card")].map((c) => c.getAttribute("data-pwopen")),
    tabs: [...document.querySelectorAll("[data-pgsec]")].map((t) => t.textContent),
    on: (document.querySelector("[data-pgsec].on") || {}).textContent,
    loads: document.querySelectorAll(".pw-card [data-pwload]").length, stops: document.querySelectorAll(".pw-card [data-pwstop]").length,
    c80: (document.querySelector('.pw-card[data-pwopen="8080"]') || {}).textContent || "", c81: (document.querySelector('.pw-card[data-pwopen="8081"]') || {}).textContent || "",
    nums: [...document.querySelectorAll("[data-pwput]")].filter((x) => x.classList.contains("on")).map((x) => x.getAttribute("data-pwput").split("|")[0] + ":" + x.getAttribute("data-pwput").split("|")[1])
  }));
  ok(A.cards.join() === "8080,8081,8082,8085,8089", "1 one card per port, the embedding and reranker ports too", A.cards.join());
  ok(A.on === "Ports" && A.tabs.join() === "Ports,llama.cpp,Auto-tweak,Framework,Guard", "1 Tweaks opens on Ports, one of five places (3.0.37: Pipeline is the Framework)", A.tabs.join(" "));
  ok(A.loads === 5 && A.stops === 4, "1 every card has Load (the search model: its own page), Stop on the model ports", A.loads + " " + A.stops);
  ok(/Qwen3\.5-4B/.test(A.c80) && /running/.test(A.c80) && /Qwen3\.5-2B/.test(A.c81), "1 each card shows its model and state", A.c80.slice(0, 80));
  ok(A.nums.sort().join() === "8080:a1,8081:a2", "1 a model row shows which port it is on", A.nums.join());
  await shot(p, "1-ports");
  await p.click('[data-pwput="8082|a3"]'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => pipeState().judge === "a3" && MeridianPortWin.modelOf(8082).id === "a3"), "1 tapping 8082 on a model puts it on 8082");

  /* 2 */
  await p.click('.pw-card[data-pwopen="8080"] .pw-model'); await p.waitForTimeout(300);
  const B = await p.evaluate(() => { const w = document.querySelector('.pw-win[data-pw="8080"]'); const r = w.getBoundingClientRect(); return { has: !!w, x: r.x, y: r.y, w: r.width, h: r.height, term: !!w.querySelector("[data-pwterm]"), cmd: !!w.querySelector("[data-pwin]"), nav: [...w.querySelectorAll(".pw-nav button")].map((x) => x.textContent) }; });
  ok(B.has && B.term && B.cmd && B.nav.join() === "Model,Build,Test,State", "2 a tap on a port opens its window: terminal, command line, Model Build Test State", B.nav.join());
  await shot(p, "2-window");
  const bar = await p.$('.pw-win[data-pw="8080"] .pw-bar b'); const bb = await bar.boundingBox();
  await p.mouse.move(bb.x + 5, bb.y + 5); await p.mouse.down(); await p.mouse.move(bb.x - 35, bb.y + 125, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(100);
  const C = await p.evaluate(() => document.querySelector('.pw-win[data-pw="8080"]').getBoundingClientRect().toJSON());
  ok(Math.abs(C.x - B.x + 40) < 3 && Math.abs(C.y - B.y - 120) < 3, "2 the bar moves the window", Math.round(C.x - B.x) + "," + Math.round(C.y - B.y));
  const rs = await (await p.$('.pw-win[data-pw="8080"] [data-pwrs]')).boundingBox();
  await p.mouse.move(rs.x + 10, rs.y + 10); await p.mouse.down(); await p.mouse.move(rs.x - 50, rs.y - 80, { steps: 5 }); await p.mouse.up();
  const C2 = await p.evaluate(() => document.querySelector('.pw-win[data-pw="8080"]').getBoundingClientRect().toJSON());
  ok(Math.abs(C2.width - C.width + 60) < 3 && Math.abs(C2.height - C.height + 90) < 3, "2 the corner resizes it", Math.round(C2.width) + "x" + Math.round(C2.height));
  ok(await p.evaluate(() => !!X.pwGeo && X.pwGeo[8080] && X.pwGeo[8080].y > 100), "2 where it was is kept");
  await p.evaluate(() => document.querySelector('.pw-card[data-pwopen="8081"] .pw-model').click()); await p.waitForTimeout(200);
  ok(await p.evaluate(() => document.querySelectorAll(".pw-win").length === 2), "2 two windows at once");
  await p.click('[data-pwmin="8081"]'); await p.waitForTimeout(100);
  const D1 = await p.evaluate(() => ({ wins: document.querySelectorAll(".pw-win").length, chip: (document.querySelector('.pw-chip[data-pwopen="8081"]') || {}).textContent || "" }));
  ok(D1.wins === 1 && /8081/.test(D1.chip), "2 – shrinks a window to a chip", D1.chip);
  await shot(p, "2-two-and-chip");
  await p.click('.pw-chip[data-pwopen="8081"]'); await p.waitForTimeout(100);
  ok(await p.evaluate(() => document.querySelectorAll(".pw-win").length === 2 && !document.querySelector(".pw-chip")), "2 the chip opens it again");
  await p.click('[data-pwx="8081"]'); await p.waitForTimeout(100);
  ok(await p.evaluate(() => document.querySelectorAll(".pw-win").length === 1 && !MeridianPortWin.wins().some((w) => w.port === 8081)), "2 × closes it");
  await p.evaluate(() => paint()); await p.waitForTimeout(100);
  ok(await p.evaluate(() => !!document.querySelector('.pw-win[data-pw="8080"]')), "2 a repaint of Chat leaves the window open");

  /* 3 */
  for (const [pg, rx] of [["model", /On this port[\s\S]*Qwen3\.5-4B[\s\S]*Put here[\s\S]*Load here[\s\S]*its own settings/], ["build", /GPU[\s\S]*only port 8080 uses it[\s\S]*Build now[\s\S]*Driver/], ["test", /Quick answer[\s\S]*Health[\s\S]*Speed test[\s\S]*Fit check/], ["state", /This port[\s\S]*This phone[\s\S]*Read now/]]) {
    await p.click('[data-pwpage="8080|' + pg + '"]'); await p.waitForTimeout(150);
    const t = await p.evaluate(() => ({ txt: document.querySelector('.pw-win[data-pw="8080"] .pw-in').textContent, back: !!document.querySelector('.pw-win[data-pw="8080"] .pw-back') }));
    ok(rx.test(t.txt) && t.back, "3 " + pg + " page, with a back arrow", t.txt.slice(0, 90).replace(/\s+/g, " "));
    await shot(p, "3-" + pg);
    await p.click('.pw-win[data-pw="8080"] .pw-back'); await p.waitForTimeout(100);
    ok(await p.evaluate(() => !!document.querySelector('.pw-win[data-pw="8080"] [data-pwterm]')), "3 back from " + pg + " is the terminal again");
  }
  await p.click('[data-pwpage="8080|build"]'); await p.click('[data-pwpre="8080|cpu"]'); await p.waitForTimeout(100);
  ok(await p.evaluate(() => MeridianPorts.profile(8080) === "cpu" && MeridianPorts.profile(8081) === "gpu"), "3 a build preset changes this port only");
  await p.click('.pw-win[data-pw="8080"] .pw-back');

  /* 4 */
  await p.evaluate(() => document.querySelector("[data-pwnew]").click()); await p.waitForTimeout(150);
  ok(await p.evaluate(() => document.getElementById("pwnport").value === "8083"), "4 New port offers the next free number, 8083");
  await shot(p, "4-newport");
  await p.click('[data-pwns="role|reranker"]'); await p.click('[data-pwns="preset|cpu"]'); await p.fill("#pwnname", "Rerank"); await p.click("[data-pwnsok]"); await p.waitForTimeout(300);
  const E = await p.evaluate(() => ({ cards: [...document.querySelectorAll(".pw-card")].map((c) => c.getAttribute("data-pwopen")).join(), extra: JSON.stringify(X.extraPorts), prof: MeridianPorts.profile(8083), win: !!document.querySelector('.pw-win[data-pw="8083"]'), page: (MeridianPortWin.wins().find((w) => w.port === 8083) || {}).page }));
  ok(E.cards === "8080,8081,8082,8083,8085,8089" && /"role":"reranker"/.test(E.extra) && E.prof === "cpu", "4 port 8083 is there with its role and build", E.cards + " " + E.extra);
  ok(E.win && E.page === "model", "4 its window opens on Model");
  await p.click('[data-pwhere="8083|a3"]').catch(() => {}); await p.waitForTimeout(300);
  const F = await p.evaluate(() => {
    const m = X.mesh.models.find((x) => x.id === "a3"); const I = MeridianPortWin;
    const tu = Object.assign({}, meshTuneFor(m), { extra: "--reranking --pooling rank" });
    return { model: (I.modelOf(8083) || {}).id, s83: meshScript(m, { port: 8083, tu: tu, log: "~/.meridian/ports/8083/server.log", kill: killPort(8083), noLora: true }), s80: meshScript(X.mesh.models[0]), log: I.logPath(8083), status: MeridianPorts.statusScript() };
  });
  ok(F.model === "a3", "4 a model loads on the new port");
  ok(/--port 8083 /.test(F.s83) && /ports\/8083\/server\.log/.test(F.s83) && /--reranking --pooling rank/.test(F.s83) && /ports\/8083/.test(F.s83) && !/pkill -x llama-server/.test(F.s83), "4 its start: its port, its log, its pod, --reranking, stops only itself");
  ok(!/pkill -x llama-server;/.test(F.s80) && /"--port 8081 "\*\|\*"--port 8082 "\*\|\*"--port 8083 "\*\|\*"--port 8085 "\*\|\*"--port 8089 "\*\) ;;/.test(F.s80), "4 loading on 8080 keeps 8081, 8082, 8083 and the search model running");
  ok(bashOk(F.s83) && bashOk(F.s80) && bashOk(F.status) && /--port 8083 /.test(F.status), "4 the scripts are valid shell, and the status read covers 8083");
  /* the kill on 8080 for real: two stand-in servers, only the one on 8080 and a stray one go */
  const H = fs.mkdtempSync(path.join(os.tmpdir(), "pw-")), SB = path.join(H, "bin"); fs.mkdirSync(SB);
  const killMainSh = await p.evaluate(() => killMain());
  fs.writeFileSync(path.join(H, "fake-llama.py"), "import time\ntime.sleep(30)\n");
  const kres = execFileSync("bash", ["-c", 'cd ' + H + '; F=fake-llama.py; for p in 8080 8083 9999; do python3 $F --port $p & done; sleep 0.5; pgrep() { command pgrep -f "[f]ake-llama.py --port"; }; ' + killMainSh + ' sleep 0.5; command pgrep -af "[f]ake-llama.py --port" | grep -o -- "--port [0-9]*"; pkill -f "[f]ake-llama.py --port" || true'], { encoding: "utf8" });
  ok(/--port 8083/.test(kres) && !/--port 8080/.test(kres) && !/--port 9999/.test(kres), "4 for real: 8080 and a stray server stop, 8083 runs on", kres.trim().replace(/\n/g, " / "));
  await p.evaluate(() => MeridianPortWin.open(8083, "state")); await p.waitForTimeout(100);
  await p.click('[data-pwrm="8083"]'); await p.waitForTimeout(150);
  await p.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /^Remove$/.test(x.textContent.trim())); if (b) b.click(); }); await p.waitForTimeout(1500);
  ok(await p.evaluate(() => !(X.extraPorts || []).length && !document.querySelector('.pw-card[data-pwopen="8083"]') && !document.querySelector('.pw-win[data-pw="8083"]')), "4 Remove takes the port away");

  /* 5 */
  const G = await p.evaluate(() => ({ sh1: MeridianPortWin.shellScript(8080, "", "cd /tmp && export FOO=bar && echo one"), sh2: MeridianPortWin.shellScript(8080, "/tmp", "echo $FOO; pwd"), ask: MeridianPortWin.askScript("http://127.0.0.1:8080"), props: MeridianPortWin.propsScript("http://127.0.0.1:8080"), poll: MeridianPortWin.pollScript() }));
  ok([G.sh1, G.sh2, G.ask, G.props].every(bashOk), "5 shell, quick answer and health are valid shell");
  const HH = fs.mkdtempSync(path.join(os.tmpdir(), "pwsh-")); const env = Object.assign({}, process.env, { HOME: HH });
  const o1 = execFileSync("sh", ["-c", G.sh1], { env, encoding: "utf8" }), o2 = execFileSync("sh", ["-c", G.sh2], { env, encoding: "utf8" });
  ok(/^one$/m.test(o1) && /@@CWD \/tmp/.test(o1) && /^bar$/m.test(o2) && /^\/tmp$/m.test(o2) && /@@RC 0/.test(o2), "5 for real: the shell keeps cd and export to the next command", o2.trim().replace(/\n/g, " / "));
  fs.writeFileSync(path.join(SB, "curl"), "#!/bin/sh\necho '{\"index\":0,\"content\":\" The sea, \\\"calm\\\", keeps its secrets.\",\"stop\":true,\"timings\":{\"prompt_n\":9,\"prompt_ms\":120.5,\"prompt_per_second\":74.68,\"predicted_n\":48,\"predicted_ms\":5016.0,\"predicted_per_second\":9.57}}'\n"); fs.chmodSync(path.join(SB, "curl"), 0o755);
  const oa = execFileSync("sh", ["-c", G.ask], { env: Object.assign({}, env, { PATH: SB + ":" + process.env.PATH }), encoding: "utf8" });
  ok(/^TG 9\.57$/m.test(oa) && /^PP 74\.68$/m.test(oa) && /^TEXT .*The sea, \\"calm\\", keeps its secrets\./m.test(oa), "5 for real: the quick answer reads the text and the server's timings", oa.trim().replace(/\n/g, " / "));
  const lg = path.join(HH, ".meridian"); fs.mkdirSync(lg, { recursive: true }); fs.writeFileSync(path.join(lg, "llama-server.log"), "main: server is listening on http://127.0.0.1:8080\neval time = 13376 ms / 128 tokens (9.57 t/s)\n");
  await p.evaluate(() => MeridianPortWin.open(8080, "home"));
  const poll = await p.evaluate(() => MeridianPortWin.pollScript());
  const op = execFileSync("sh", ["-c", poll], { env, encoding: "utf8" });
  await p.evaluate((o) => MeridianPortWin.take(o), op); await p.waitForTimeout(100);
  const term = await p.evaluate(() => document.querySelector('.pw-win[data-pw="8080"] [data-pwterm]').textContent);
  ok(/server is listening on http:\/\/127\.0\.0\.1:8080/.test(term) && /9\.57 t\/s/.test(term), "5 for real: the window shows the port's log as Termux has it", term.split("\n")[1]);
  await shot(p, "5-terminal");
  /* 6. search by meaning (3.0.37): 8085 embedding (Core starts it) and 8089 reranker, a closed port 8086 wakes */
  const SM = await p.evaluate(() => {
    const I = MeridianPortWin, c9 = I.semCfg(8089);
    c9.file = "/sdcard/Download/Qwen3-Reranker-0.6B-Q8_0.gguf"; saveX();
    I.open(8089, "model"); const rows = document.querySelector('.pw-win[data-pw="8089"]').textContent;
    const s9 = I.semScript(8089); MeridianPorts.setProfile(8089, "package"); const s9p = I.semScript(8089); MeridianPorts.setProfile(8089, "cpu");
    I.open(8085, "test"); const t85 = document.querySelector('.pw-win[data-pw="8085"]').textContent;
    return { s9, s9p, rows, t85, nums: !!document.querySelector('[data-pwput^="8089|"],[data-pwput^="8085|"]'), chat: meshModels().some((m) => /rerank|embed/i.test(m.file)),
      good: I.rerankVerdict("SCORE 0 0.9731\nSCORE 1 0.0012"), flat: I.rerankVerdict("SCORE 0 0.0000021\nSCORE 1 0.0000010"), bad: I.rerankVerdict("SCORE 0 0.1\nSCORE 1 0.8"), emb: I.embedVerdict("DIMS 1024"), rs: I.rerankScript("http://127.0.0.1:8089"), es: I.embedScript("http://127.0.0.1:8085") };
  });
  ok(/--reranking/.test(SM.s9) && !/--jinja|-rea|--lora|--embedding/.test(SM.s9) && /--port 8089 /.test(SM.s9) && /ports\/8089\/server\.log/.test(SM.s9) && /taskset -c 0-5/.test(SM.s9), "8089 starts with --reranking only, on the small cores, its own pod and log");
  ok(/NOBUILD/.test(SM.s9) && /S=\$HOME\/\.meridian\/ports\/8089\/bin\/llama-server/.test(SM.s9) && !/NOBUILD/.test(SM.s9p) && /S=\$PREFIX\/bin\/llama-server/.test(SM.s9p), "a closed port: its own build, or Termux's package only when that is its preset");
  ok([SM.s9, SM.s9p, SM.rs, SM.es].every(bashOk), "the scripts are valid shell");
  ok(/Model file/.test(SM.rows) && /Sleeps after/.test(SM.rows) && !/Thinking|Reply limit|Flash attention|Pooling/.test(SM.rows), "8089's window has only reranker settings, and when it sleeps", SM.rows.slice(0, 120));
  ok(/Make one vector/.test(SM.t85), "8085's window tests the embedding");
  ok(!SM.nums && !SM.chat, "they take no chat model, and their files are no chat model");
  ok(/^Right/.test(SM.good) && /near 0/.test(SM.flat) && /^Wrong order/.test(SM.bad) && /1024 numbers/.test(SM.emb), "the known pair and the vector are judged from the server's answer", SM.good);
  fs.writeFileSync(path.join(SB, "curl"), "#!/bin/sh\ncase \"$*\" in *rerank*) echo '{\"model\":\"x\",\"object\":\"list\",\"results\":[{\"index\":0,\"relevance_score\":0.9731},{\"index\":1,\"relevance_score\":0.0012}]}';; *) echo '{\"data\":[{\"embedding\":[0.1,-0.2,0.3,0.4],\"index\":0}]}';; esac\n"); fs.chmodSync(path.join(SB, "curl"), 0o755);
  const ro = execFileSync("sh", ["-c", SM.rs], { env: Object.assign({}, process.env, { PATH: SB + ":" + process.env.PATH }), encoding: "utf8" });
  const eo = execFileSync("sh", ["-c", SM.es], { env: Object.assign({}, process.env, { PATH: SB + ":" + process.env.PATH }), encoding: "utf8" });
  const V = await p.evaluate(([a, b]) => [MeridianPortWin.rerankVerdict(a), MeridianPortWin.embedVerdict(b)], [ro, eo]);
  ok(/^Right/.test(V[0]) && /4 numbers/.test(V[1]), "for real: the scripts read a llama-server rerank and embeddings answer", V.join(" / "));
  ok(!errs.length, "no page errors", errs.join(" | "));
  await b.close(); console.log(fails ? fails + " FAILED" : "all passed"); process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
