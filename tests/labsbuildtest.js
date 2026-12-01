/* Labs › Build (meridian-android-gen.js), the Android map (meridian-android-map.js) and the Library's GitHub search.
   Part 1, no browser: every component at every number of files is clean under Android Lab's parsers and Labs' own checks;
   faults are placed and found; the repair ladder fixes them without the answer key, and the answer key (the clean case's
   facts and C tokens) confirms each one.
   Part 2, Parallel's page, a real bash for Termux in a throwaway HOME: a practice case runs end to end (written into
   gen/<case>, repaired, verified, counted), a component is made into the sandbox as material and tested by Labs › Test,
   your own pasted files are checked and repaired, the map lists the whole phone, and the GitHub search reads GitHub's
   answer (a fixed answer stands in for the network) and adds a source with its license, part, phone and chip.
   node tests/labsbuildtest.js */
const path = require("path"), fs = require("fs"), os = require("os"), vm = require("vm"), cp = require("child_process"), { chromium } = require("playwright"), { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (!c && x !== undefined ? "  | " + String(x).slice(0, 400) : "")); if (!c) fails++; };
const HOME = fs.mkdtempSync(path.join(os.tmpdir(), "labsbuild-"));
function sh(script) {
  if (/search\/repositories/.test(script)) return "__VIA curl\n" + JSON.stringify({ total_count: 2, items: [
    { full_name: "LineageOS/android_device_samsung_sm8550-common", clone_url: "https://github.com/LineageOS/android_device_samsung_sm8550-common.git", html_url: "https://github.com/LineageOS/android_device_samsung_sm8550-common", description: "Common device tree for Samsung SM8550 devices", stargazers_count: 41, pushed_at: "2026-11-20T10:00:00Z", license: { spdx_id: "Apache-2.0" }, default_branch: "lineage-23.2", language: "Makefile", archived: false },
    { full_name: "TheMuppets/proprietary_vendor_samsung_sm8550-common", clone_url: "https://github.com/TheMuppets/proprietary_vendor_samsung_sm8550-common.git", html_url: "https://github.com/TheMuppets/proprietary_vendor_samsung_sm8550-common", description: "", stargazers_count: 3, pushed_at: "2026-04-08T10:00:00Z", license: null, default_branch: "lineage-23.2", language: "Makefile", archived: false }] });
  const r = cp.spawnSync("bash", ["-c", script], { env: Object.assign({}, process.env, { HOME, TERMUX_VERSION: "0.119.0-test" }), encoding: "utf8", timeout: 120000 });
  return (r.stdout || "") + (r.stderr || "");
}
const until = async (p, fn, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 15000)) { if (await p.evaluate(fn)) return true; await p.waitForTimeout(150); } return false; };

/* ---------- part 1: the generator and the ladder, in Node ---------- */
(function () {
  const doc = { addEventListener() { }, getElementById() { return null; }, createElement() { return { style: {}, setAttribute() { }, appendChild() { } }; }, head: { appendChild() { } }, documentElement: { setAttribute() { } }, readyState: "complete", querySelectorAll() { return []; } };
  const W = { document: doc, localStorage: { _: {}, getItem(k) { return this._[k] || null; }, setItem(k, v) { this._[k] = v; } }, setTimeout, clearTimeout, setInterval() { }, btoa: s => Buffer.from(s, "binary").toString("base64"), atob: s => Buffer.from(s, "base64").toString("binary"), console };
  W.window = W; const ctx = vm.createContext(W);
  ["shared/web/meridian-secrets.js", "shared/web/modules/android-lab/meridian-android-eng.js", "apps/parallel/web/meridian-android-map.js", "apps/parallel/web/meridian-android-gen.js"].forEach(f => vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), ctx, { filename: f }));
  const G = W.MeridianAndroidGen, Mp = W.MeridianAndroidMap, comps = [].concat(...G.components().map(g => g.items.map(x => x.id)));
  ok(comps.length >= 22 && G.hals().length >= 12 && G.drivers().length >= 4, "the generator covers 12 HAL stacks, 4 kernel drivers and the single parts", comps.length);
  let dirty = [];
  comps.forEach(c => [1, 2, 4, 5, 6].forEach(n => { const f = G.files(c, n, G.rng(3 + n)), k = G.check(f); if (k.errors) dirty.push(c + "/" + n + ": " + k.findings.filter(x => x.level === "error").map(x => x.rule + " " + x.msg).join("; ")); }));
  ok(dirty.length === 0, "every generated file is clean under Android Lab's parsers and Labs' own checks", dirty.slice(0, 3).join(" | "));
  const stack = G.halFiles("vibrator", { lazy: true }), byPart = {}; stack.forEach(f => { byPart[f.part] = f.text; });
  ok(/cc_binary \{[\s\S]*relative_install_path: "hw"[\s\S]*init_rc: \["android\.hardware\.vibrator-service\.meridian\.rc"\][\s\S]*vintf_fragments[\s\S]*vendor: true/.test(byPart.bp), "a HAL stack's Android.bp: cc_binary, hw, init_rc, vintf_fragments, vendor");
  ok(/<hal format="aidl">[\s\S]*<name>android\.hardware\.vibrator<\/name>[\s\S]*<fqname>IVibrator\/default<\/fqname>/.test(byPart.vintf) && /interface aidl android\.hardware\.vibrator\.IVibrator\/default\n    oneshot\n    disabled/.test(byPart.rc), "its VINTF fragment ($package.$type/$instance) and a lazy .rc service");
  ok(/hal_server_domain\(hal_vibrator_default, hal_vibrator\)/.test(byPart.te) && /u:object_r:hal_vibrator_default_exec:s0/.test(byPart.contexts) && /AServiceManager_addService/.test(byPart.cpp), "its SELinux domain, file label and main.cpp registering the service");
  const drv = G.drvFiles("drv-i2c-iio", {}), d = {}; drv.forEach(f => { d[f.part] = f.text; });
  ok(/module_i2c_driver\(/.test(d.c) && /MODULE_DEVICE_TABLE\(of, meridian_i2c_iio_of_match\)/.test(d.c) && /compatible = "meridian,i2c-iio"/.test(d.dts) && /\.compatible = "meridian,i2c-iio"/.test(d.c) && /^config MERIDIAN_I2C_IIO\n\ttristate/m.test(d.kconfig) && /CONFIG_MERIDIAN_I2C_IIO=m/.test(d.defconfig), "a driver stack: the I2C driver, its device tree node with the same compatible, Kconfig and defconfig");
  let tot = 0, fixedN = 0, found = 0, bad = [];
  comps.forEach(c => [1, 2, 4, 6].forEach(n => { for (let s = 1; s <= 6; s++) [1, 2, 3].forEach(k => {
    const r = G.rng(s * 101 + k * 7 + n), clean = G.files(c, n, r), br = clean.map(f => ({ path: f.path, text: f.text, part: f.part })), fl = G.inject(br, k, r); if (!fl.length) return;
    tot++; const ck = G.check(clean), key = G.meaning(clean, ck), first = G.check(br); if (first.errors > ck.errors) found++;
    const lad = G.ladder(br), m = G.meaning(lad.files, lad.check); if (lad.check.errors <= ck.errors && Object.keys(key).every(x => key[x] === m[x])) fixedN++; else bad.push(c + ": " + fl.map(f => f.what).join("+"));
  }); }));
  ok(tot > 1000 && found === tot, "every placed fault is found by the checks (" + tot + " cases)", (tot - found) + " not found");
  ok(fixedN === tot, "the repair ladder fixes all of them, and the answer key confirms each (" + fixedN + "/" + tot + ")", bad.slice(0, 3).join(" | "));
  const own = G.own([{ path: "vendor/etc/init/my.rc", text: "service my-hal vendor/bin/hw/my-hal\n    clas hal\n    user system\n" }]);
  ok(own.first.errors === 2 && own.after.errors === 0 && /\+service my-hal \/vendor\/bin\/hw\/my-hal/.test(own.diff) && /\+    class hal/.test(own.diff), "your own .rc: two errors found and repaired (path, misspelled option)", JSON.stringify(own.used));
  const dn = G.denialRules("avc:  denied  { read } for name=x scontext=u:r:hal_camera_default:s0 tcontext=u:object_r:vendor_camera_prop:s0 tclass=file permissive=0\navc:  denied  { open } for name=x scontext=u:r:hal_camera_default:s0 tcontext=u:object_r:vendor_camera_prop:s0 tclass=file permissive=0\n  3×  hal_audio_default → sysfs : file { write }");
  ok(dn.lines === 3 && dn.rules.length === 2 && /allow hal_camera_default vendor_camera_prop:file \{ open read \};/.test(dn.files.map(f => f.text).join("")) && /allow hal_audio_default sysfs:file write;/.test(dn.files.map(f => f.text).join("")) && dn.check.errors === 0, "denials to rules: grouped, permissions merged, both log forms read, the rules parse", JSON.stringify(dn.files));
  const ps = G.policySearch([{ path: "sepolicy/vendor/hal_camera_default.te", text: "type hal_camera_default, domain;\nallow hal_camera_default vendor_camera_prop:file { read open getattr };\nallow hal_camera_default sysfs:dir search;\nneverallow hal_camera_default system_file:file write;\n" }], { src: "hal_camera_default", tgt: "", cls: "file", perm: "" });
  ok(ps.length === 2 && ps.some(x => x.kind === "neverallow") && ps.some(x => x.tgt.indexOf("vendor_camera_prop") >= 0), "policy search: allow and neverallow rules for a source and class", JSON.stringify(ps));
  const cv = Mp.coverage(), layers = Mp.layers().map(l => l.id);
  ok(["hardware", "boot", "kernel", "drivers", "hal", "native", "security", "treble", "framework", "apps", "build", "firmware"].every(x => layers.includes(x)) && cv.components >= 55, "the map: 12 layers from the hardware to firmware, " + cv.components + " parts", JSON.stringify(cv));
  ok(Mp.components().every(c => c.test.every(t => /^(dev|k|hal|svc|sel|stab|mat|src|env)\./.test(t)) && c.make.every(m => comps.includes(m))), "every test and template the map names exists");
  ok(Mp.fill("android_device_{vendor}_{codename}", { maker: "samsung", device: "pa3q" }) === "android_device_samsung_pa3q" && Mp.fill("android_kernel_{vendor}_{soc}", { maker: "samsung" }) === "", "GitHub searches are filled from this phone, and left out when a value is unknown");
})();

/* ---------- part 2: the page ---------- */
(async () => {
  const b = await chromium.launch(launchOpts()), p = await b.newPage({ viewport: { width: 412, height: 915 } }), errs = [];
  p.on("pageerror", e => errs.push(String(e)));
  await p.exposeFunction("__sh", sh);
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(() => { try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "off" })); } catch (e) { } });
  await p.goto("file://" + path.join(ROOT, "out/assets/www_parallel/index.html")); await p.waitForTimeout(1200);
  await p.evaluate(() => { const run = { termux: (s, cb) => { window.__sh(s).then(cb); }, core: (s, cb) => { window.__sh(s).then(cb); } }; window.doctorRun = () => run; MeridianRepro.use(run);
    window.MeridianCap = { level: () => "shell", state: () => ({}), has: () => true, root: () => false, shell: () => true, onChange: () => { } };
    window.MeridianExec = { runP: () => Promise.resolve({ ok: true, code: 0, out: "", err: "", via: "core" }) }; });

  await p.evaluate(() => goNav({ view: "labs", more: "build", openCmd: "" })); await p.waitForTimeout(500);
  ok(await p.evaluate(() => { const t = Array.from(document.querySelectorAll(".lbx-tabs [data-lbxtab]")).map(b => b.getAttribute("data-lbxtab")); return t.join(",") === "test,build,repro,engine,material,library" && !!document.getElementById("agroot"); }), "Labs: Test, Build, Reproduce, Engineer, Material, Library; Build shows the generator");
  ok(await p.evaluate(() => document.querySelectorAll('#agroot [data-ag="comp"]').length >= 22 && document.querySelectorAll('#agroot [data-ag="level"]').length === 4 && !!document.querySelector('#agroot [data-ag="feed"]') && document.querySelectorAll('#agroot [data-agset]').length === 4), "practice: parts to pick (several), four levels, files, faults, pause and cases sliders, Auto feed");
  await p.click('#agroot [data-ag="level"][data-v="hard"]'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => document.querySelector('[data-agset="files"]').value === "4" && document.querySelector('[data-agset="faults"]').value === "2"), "a level sets the sliders (Hard: 4 files, 2 faults)");
  await p.evaluate(() => MeridianAndroidGen.set({ comps: ["hal:camera.provider"] }));
  await p.click('#agroot [data-ag="one"]');
  ok(await until(p, () => MeridianAndroidGen.count().cases >= 1 && !MeridianAndroidGen.busy(), 60000), "one practice case runs to its verdict");
  const rc = await p.evaluate(() => MeridianAndroidGen.recent().slice(-1)[0]);
  ok(rc.verdict === "fixed" && rc.by === "ladder" && rc.faults.length === 2, "the camera provider stack with 2 faults is fixed by the ladder", JSON.stringify(rc));
  const sid = await p.evaluate(() => MeridianLabs.target().sandbox.split("/").pop());
  const genDir = path.join(HOME, ".meridian", "labs", sid, "gen", rc.id);
  ok(fs.existsSync(path.join(genDir, "hardware/meridian/camera/Android.bp")) && fs.existsSync(path.join(genDir, "sepolicy/vendor/hal_camera_default.te")), "the case's files are written into gen/<case> in the sandbox", genDir);
  ok(await p.evaluate(() => /Kept as a card|Not kept/.test(document.getElementById("agcase").textContent) && /fixed 1/.test(document.getElementById("agcount").textContent)), "the page shows the case's steps and the counters");

  /* make a component: a driver stack, saved as material, then tested by Labs › Test */
  await p.click('#agroot [data-ag="kind"][data-v="make"]'); await p.waitForTimeout(200);
  await p.selectOption("#agmk-comp", "drv-i2c-iio"); await p.waitForTimeout(200);
  await p.fill("#agmk-name", "meridian_als"); await p.click('#agroot [data-ag="make"]');
  ok(await until(p, () => /PASS/.test((document.getElementById("agroot") || {}).textContent || "") && /saved in/.test(document.getElementById("agroot").textContent), 30000), "Make it: the I2C sensor driver stack passes its checks and is saved");
  const made = path.join(HOME, ".meridian", "labs", sid, "import", "repo", "meridian_als");
  ok(fs.existsSync(path.join(made, "drivers/meridian/meridian_als.c")) && /compatible = "meridian,als"/.test(fs.readFileSync(path.join(made, "arch/arm64/boot/dts/meridian/labs-board.dts"), "utf8")), "the made driver and its device tree node (same compatible) are in import/repo/<name>", made);
  ok(await p.evaluate(() => MeridianLabs.items().some(x => x.kind === "repo" && x.name === "meridian_als")), "it is Labs material now");
  await p.click('#agroot [data-ag="test"]'); await p.waitForTimeout(500);
  ok(await p.evaluate(() => !!document.getElementById("lbxtest") && /^item:/.test(document.getElementById("ltetarget").value)), "Test it opens Labs › Test on the made part");
  await p.click('[data-lte="run"]');
  ok(await until(p, () => !MeridianLabsEngine.busy() && MeridianLabsEngine.last() && /^item:/.test(MeridianLabsEngine.last().target), 60000), "Labs › Test runs on it");
  const st = await p.evaluate(() => MeridianLabsEngine.last().results.filter(r => r.id === "mat.static")[0]);
  ok(st && st.status === "PASS" && st.evidence === "SOURCE", "the made stack passes Android Lab's checks in Labs › Test too", JSON.stringify(st));

  /* your own files */
  await p.evaluate(() => goNav({ view: "labs", more: "build", openCmd: "" })); await p.waitForTimeout(300);
  await p.click('#agroot [data-ag="kind"][data-v="own"]'); await p.waitForTimeout(200);
  await p.fill('[data-agown="path"][data-i="0"]', "sepolicy/vendor/file_contexts");
  await p.fill('[data-agown="text"][data-i="0"]', "/vendor/bin/hw/android\\.hardware\\.light-service\\.x    u:object_r:hal_light_default_exec\n");
  await p.click('#agroot [data-ag="owncheck"]'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => /before: 1 errors/.test(document.getElementById("agroot").textContent) && /after the ladder: 0 errors/.test(document.getElementById("agroot").textContent) && /hal_light_default_exec:s0/.test(document.getElementById("agroot").textContent)), "your own file_contexts: the missing :s0 is found and repaired, shown as a diff");

  /* the whole phone */
  await p.click('#agroot [data-ag="kind"][data-v="map"]'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => document.querySelectorAll("#agroot > section > details").length === 12 && /parts in 12 layers/.test(document.getElementById("agroot").textContent)), "the map: 12 layers, every part with test, make, build and find");

  /* the Library's GitHub search */
  await p.evaluate(() => goNav({ view: "labs", more: "library", openCmd: "" })); await p.waitForTimeout(300);
  await p.fill("#lblghq", "samsung sm8550"); await p.selectOption("#lblghkind", "device"); await p.click('[data-lbl="ghsearch"]');
  ok(await until(p, () => /android_device_samsung_sm8550-common/.test((document.getElementById("lblgh") || {}).textContent || ""), 15000), "Find on GitHub lists GitHub's answer with stars, update and license");
  await p.click('[data-lbl="ghadd"][data-id="LineageOS/android_device_samsung_sm8550-common"]'); await p.waitForTimeout(200);
  await p.click('[data-lbl="ghadd"][data-id="TheMuppets/proprietary_vendor_samsung_sm8550-common"]'); await p.waitForTimeout(200);
  const srcs = await p.evaluate(() => MeridianLabsLibrary.sources().filter(s => s.gh).map(s => ({ n: s.name, r: s.reuse, k: s.kind, l: s.lic, b: s.branch })));
  ok(srcs.length === 2 && srcs[0].r === "ok" && srcs[0].l === "Apache-2.0" && srcs[0].k === "device" && srcs[0].b === "lineage-23.2" && srcs[1].r === "check" && srcs[1].l === "Not stated", "added sources keep their part, branch and license; one without a license goes to Check before reuse", JSON.stringify(srcs));

  ok(errs.length === 0, "no page errors", errs.join(" | "));
  await b.close();
  console.log(fails ? fails + " failed" : "all passed"); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
