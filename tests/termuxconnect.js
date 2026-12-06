/* 2.5.2 Termux connect and the model picker. Phone size 340 x 740, shared bridge mock tests/bridges.js.
   - the shared shell (all four web apps): the header button is Termux (Connect / Connected); one tap copies the setup line
     and opens Termux when Termux does not take commands yet; Connected only after Termux really answered a job
   - a job slot left taken by an answer nobody read (the old "busy" for ever) is freed; a job someone is still reading is not touched
   - Chat: Model (top right) lists the models on this phone and finds new ones; online only with a saved key; Settings has no
     phone monitor and no Tweaks (they are in the Phone sheet and in Meridian Gaming)
   - NullCloud: Install engine checks Termux first, the engine block goes once the engine is there, models on the phone are listed
   - Core: Connect Termux copies the line that reopens Core and opens Termux
   node tests/termuxconnect.js */
const path = require("path");
const { chromium } = require("playwright");
const { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };
const W = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const b = await chromium.launch(launchOpts({ webgl: true, args: ["--allow-file-access-from-files"] }))   /* opens Core's page (WebGL2) */;
  const open = async (dir, init) => {
    const ctx = await b.newContext({ viewport: { width: 340, height: 740 }, reducedMotion: "reduce" });
    const p = await ctx.newPage(); const errs = [];
    p.on("pageerror", e => errs.push("pageerror: " + e.message));
    await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
    if (init) await p.addInitScript(init);
    await p.goto("file://" + path.join(ROOT, "out/assets/" + dir + "/index.html")); await p.waitForTimeout(900);
    return { p, errs, ctx };
  };

  /* 1. the stuck slot: a lost job keeps "busy"; nobody reads it, so the next job frees the slot */
  {
    const { p, errs, ctx } = await open("www", () => {
      const T = window.__tx = { held: true, cancels: 0, starts: 0, firsts: [] };
      window.__mf.over["MeridianPhone.startJob"] = function (cmd) { T.starts++; if (T.held) return "busy"; T.held = true; T.cmd = cmd; return "ok"; };
      window.__mf.over["MeridianPhone.jobStatus"] = function () { return JSON.stringify({ done: false, out: "", code: 0 }); };
      window.__mf.over["MeridianPhone.cancelJob"] = function () { T.cancels++; T.held = false; return "ok"; };
      window.__mf.over["MeridianPhone.firstConnect"] = function (line) { T.firsts.push(line); return "asked"; };
    });
    const r = await p.evaluate(() => String(MeridianPhone.startJob("echo one")));
    ok(r === "ok" && await p.evaluate(() => __tx.cancels) === 1, "a job slot nobody has read for 15 s is freed and the new job starts", r);
    await p.evaluate(() => { MeridianPhone.jobStatus(); });   /* someone is reading the running job now */
    const r2 = await p.evaluate(() => String(MeridianPhone.startJob("echo two")));
    ok(r2 === "busy" && await p.evaluate(() => __tx.cancels) === 1, "a job that is still being read is never stopped", r2);
    ok(errs.length === 0, "no page errors", errs.join(" | "));
    await ctx.close();
  }

  /* 2. Chat header: Connect -> setup line copied and Termux opened; a job answer makes it Connected */
  {
    const { p, errs, ctx } = await open("www", () => {
      const T = window.__tx = { firsts: [], job: null };
      window.__mf.over["MeridianPhone.startJob"] = function (cmd) { T.job = { done: true, out: "Termux blocked Meridian: allow-external-apps is off", code: 1 }; return "ok"; };
      window.__mf.over["MeridianPhone.jobStatus"] = function () { return JSON.stringify(T.job || { done: false }); };
      window.__mf.over["MeridianPhone.firstConnect"] = function (line) { T.firsts.push(line); return "asked"; };
      window.__mf.over["MeridianPhone.appId"] = function () { return "com.meridian.chat"; };
    });
    const label = await p.textContent("[data-mshell-conn]");
    ok(/Connect/.test(label) && !/Connected/.test(label), "the header button says Connect before Termux answered anything", label.trim());
    await p.click("[data-mshell-conn]"); await W(900);
    const firsts = await p.evaluate(() => __tx.firsts);
    ok(firsts.length === 1 && /allow-external-apps=true/.test(firsts[0]) && /am start -n com\.meridian\.chat\/com\.meridian\.shell\.MainActivity --ez meridian_linked true/.test(firsts[0]),
      "one tap: Termux refused the test job, so the setup line (back to Chat) is copied and Termux opens", (firsts[0] || "").slice(-90));
    await p.evaluate(() => { __tx.job = { done: true, out: "MERIDIAN_TERMUX_OK\n", code: 0 }; MeridianPhone.jobStatus(); });
    await W(100);
    ok(/Connected/.test(await p.textContent("[data-mshell-conn]")), "after Termux really answered a job the button says Connected");
    /* 45ce482: Chat's connectors are GitHub, Hugging Face and Web search; Termux is only the header button, measured once */
    /* the error a busy Termux gives is not "connect Termux" */
    ok(await p.evaluate(() => !/Connect/.test(termuxWhy("busy")) && /another job/.test(termuxWhy("busy"))), "a busy Termux says it is busy, not 'Connect Termux'");
    ok(errs.length === 0, "no page errors", errs.join(" | "));
    await ctx.close();
  }

  /* 3. Chat: Model (top right) */
  {
    const { p, errs, ctx } = await open("www", () => {
      window.__mf.over["MeridianPhone.startJob"] = function () { window.__job = { done: true, code: 0, out: "GGUF|1100000000|/data/data/com.termux/files/home/models/Qwen3.5-2B-Q4_K_M.gguf\nGGUF|2500000000|/sdcard/Download/granite-4.2-3b-Q4_K_M.gguf\nGGUF|900000000|/sdcard/Download/mmproj-x.gguf\nSCAN_END" }; return "ok"; };
      window.__mf.over["MeridianPhone.jobStatus"] = function () { return JSON.stringify(window.__job || { done: false }); };
    });
    /* since 7b582ed / 45ce482 / 2277ed5 the model is picked on the Tweaks page: it finds the .gguf files on the phone by itself,
       "+ Add" puts one in the list, 1 makes it the model that answers */
    await p.evaluate(() => { X.mesh.models = []; X.choice = ""; saveX(); xsheet = "phone"; paint(); }); await W(1500);
    let txt = await p.textContent(".x-sheet");
    ok(/Find models/.test(txt) && !/groq/i.test(txt) && !await p.$('[data-pgchat="online"]'), "no models and no key: Tweaks offers the phone's models, nothing online by default", txt.slice(0, 160));
    await p.click('[data-pgfp="found"]'); await W(200);   /* found models open as a fast pick (3.0.35) */
    const rows = await p.$$eval("[data-pgadd]", a => a.map(e => (e.closest(".tw-m") || e.parentNode.parentNode).textContent));
    ok(rows.length === 2 && /Qwen3\.5-2B/.test(rows.join()) && !/mmproj/.test(rows.join()), "the .gguf files on the phone are listed (image projectors left out)", rows.join(" / "));
    await p.click("[data-pgadd]"); await W(300);
    await p.evaluate(() => document.querySelector('[data-pwput^="8080|"]').click()); await W(300);
    ok(await p.evaluate(() => X.choice === "local" && X.mesh.models.length === 1 && X.mesh.lock === X.mesh.models[0].id), "Add, then 1: the model joins the list and answers", await p.evaluate(() => JSON.stringify([X.choice, X.mesh.lock, X.mesh.models.length])));
    await p.evaluate(() => { __mf.over["MeridianPhone.hasProviderKey"] = function () { return "1"; }; paint(); });
    ok(!!await p.$('[data-pgchat="online"]'), "with a saved key the online model is offered too");
    /* Settings: no monitor, no Tweaks; the menu has Tweaks, which shows this phone once */
    await p.evaluate(() => { xsheet = "settings"; paint(); });
    ok(!await p.$(".x-sheet #xphone") && !await p.$(".x-sheet #pgtemps") && !await p.$('.x-sheet [data-xgo="tweaks"]'), "Settings has no phone monitor and no Tweaks");
    await p.evaluate(() => { xsheet = null; drawerOpen = true; paint(); });
    ok(!!await p.$('#xdrawer [data-xgo="phone"]'), "the menu has Tweaks");
    await p.evaluate(() => { drawerOpen = false; PhonePage.section("cpu"); xsheet = "phone"; paint(); });   /* 3.0.35: CPU, Memory and Phone are gone; the old name leads to Ports */
    ok(await p.$$eval(".x-sheet #pghtemps", a => a.length) === 1 && await p.evaluate(() => X.tweaksSec === "models" && !!document.querySelector(".pw-card.mini")), "Tweaks: the temperatures once, at the top; CPU leads to Ports");
    /* Phase C: Chat keeps no copy of Gaming's tweaks: no Tweaks sheet, no tweaks section (Gaming owns them) */
    ok(await p.evaluate(() => typeof chooseBody === "undefined" && !document.querySelector('[data-xgo="tweaks"]') && typeof tweaksBody === "undefined" && !/xsheet === "tweaks"/.test(document.documentElement.innerHTML + Array.prototype.map.call(document.scripts, function (x) { return x.text; }).join(""))), "no separate Tweaks sheet and no old chooser");
    /* Hugging Face: a pasted link goes straight to its file */
    await p.evaluate(() => { xsheet = "mesh"; paint(); }); await W(1500);   /* the new model's size is read first (one repaint) */
    await p.fill("#hf-q", "https://huggingface.co/unsloth/Qwen3-4B-GGUF/blob/main/Qwen3-4B-Q4_K_M.gguf"); await p.click("#hf-search"); await W(150);
    ok(await p.evaluate(() => hfUi.repo === "unsloth/Qwen3-4B-GGUF" && hfUi.files && hfUi.files[0].path === "Qwen3-4B-Q4_K_M.gguf") && !!await p.$("[data-hfget]"), "a huggingface.co file link pasted in the box is ready to download, no second paste", await p.evaluate(() => JSON.stringify([xsheet, hfUi.q, hfUi.repo, hfUi.busy])));
    ok(errs.length === 0, "no page errors", errs.join(" | "));
    await ctx.close();
  }

  /* 4. NullCloud: the engine is checked before anything installs; the block goes once it is there; models on the phone */
  {
    const { p, errs, ctx } = await open("www_nullcloud", () => {
      window.__ran = [];
      window.__mf.over["NC.termuxJob"] = function (id, script) {
        window.__ran.push(script);
        const out = /dpkg -s/.test(script) ? "HAVE llama-cpp\nHAVE llama-cpp-backend-vulkan\nHAVE vulkan-loader-android\nENGINE ok\nSTORAGE ok\nCHECK_END"
          : /iname/.test(script) ? "GGUF|1020000000|/data/data/com.termux/files/home/models/LFM3-1.7B-Q4_K_M.gguf\nGGUF|2550000000|/sdcard/Download/Qwen3.5-4B-Q4_K_M.gguf\nSCAN_END" : "MERIDIAN_TERMUX_OK";
        setTimeout(function () { window.ncJob(id, JSON.stringify({ code: 0, out: out })); }, 20);
        return "sent";
      };
      window.__mf.over["NC.termux"] = function (s) { window.__ran.push("VISIBLE " + s); return "sent"; };
    });
    await p.evaluate(() => { cfg.mode = "solo"; saveCfg(); go("tools"); });
    await W(300);
    ok(!!await p.$("#installengine") && !/allow-external-apps/.test(await p.textContent("main")), "the engine block has no Termux line to paste (Connect is at the top)");
    await p.click("#installengine"); await W(300);
    const ran = await p.evaluate(() => window.__ran);
    ok(ran.length === 1 && /dpkg -s/.test(ran[0]) && !ran.some(s => /pkg install/.test(s)), "Install engine first reads what Termux has; with everything there nothing installs", ran.join(" || ").slice(0, 160));
    ok(await p.evaluate(() => cfg.engineOk === true) && !await p.$("#installengine"), "the engine block is gone once the engine is there");
    await p.click("#scanmodels"); await W(300);
    const found = await p.$$eval("[data-usescan]", a => a.map(e => e.textContent));
    ok(found.length === 2 && /LFM3-1\.7B/.test(found[0]), "the models on the phone are listed to pick, smallest first", found.join(" / "));
    ok(errs.length === 0, "no page errors", errs.join(" | "));
    await ctx.close();
  }

  /* 5. Core: Connect Termux */
  {
    const { p, errs, ctx } = await open("hub", () => {
      window.__core = { copied: "", launched: "" };
      window.HubNative = { copy: function (t) { window.__core.copied = t; }, launch: function (id) { window.__core.launched = id; return true; }, haptic: function () {}, selfTest: function () { return "[]"; } };
    });
    await p.evaluate(() => { const b = document.getElementById("txconnect"); if (b) b.click(); });
    const c = await p.evaluate(() => window.__core);
    ok(c.launched === "termux" && /allow-external-apps=true/.test(c.copied) && /am start -n com\.meridian\.core\/com\.meridian\.hub\.HubActivity/.test(c.copied), "Core: one tap copies the line that reopens Core and opens Termux", c.launched);
    ok(errs.length === 0, "Core: no page errors", errs.join(" | "));
    await ctx.close();
  }
  await b.close();
  console.log(fails ? fails + " FAILED" : "all ok");
  process.exit(fails ? 1 : 0);
})();
