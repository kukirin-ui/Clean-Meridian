/* Labs' test engine (meridian-labs-engine.js) and the Android Auto feed.
   Termux is a real bash in a throwaway HOME (as in labstest.js). The phone's privileged side (Meridian Core's helper,
   MeridianExec as the shell user) answers from a fixed record of a phone, so every status is checked against a known
   truth: PASS, FAIL, BLOCKED (no root for the kernel log), UNKNOWN with a follow-up test (a HAL not registered, which is
   lazy), regressions between runs, imported material checked with Android Lab's parsers and a real readelf.
   node tests/labsenginetest.js */
const path = require("path"), fs = require("fs"), os = require("os"), cp = require("child_process"), { chromium } = require("playwright"), { launchOpts } = require("./chrome");
const ROOT = path.resolve(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (!c && x !== undefined ? "  | " + String(x).slice(0, 400) : "")); if (!c) fails++; };
const HOME = fs.mkdtempSync(path.join(os.tmpdir(), "labsengine-"));
function sh(script) {
  /* Google's GKI release list for the branch, as it would come from source.android.com (no network in tests) */
  if (/release-builds\.json/.test(script)) return JSON.stringify({ name: "android16-6.12", branches: [{ name: "android16-6.12-2026-09", kernel_version: "6.12.30", releases: [{ tag: "android16-6.12-2026-09_r1", sha1: "1234abcd5678ef90aabbccdd" }] }, { name: "android16-6.12-2026-06", kernel_version: "6.12.23", releases: [{ tag: "android16-6.12-2026-06_r1", sha1: "99887766554433221100aabb" }] }] });
  const r = cp.spawnSync("bash", ["-c", script], { env: Object.assign({}, process.env, { HOME, TERMUX_VERSION: "0.119.0-test" }), encoding: "utf8", timeout: 120000 });
  return (r.stdout || "") + (r.stderr || "");
}
const until = async (p, fn, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 15000)) { if (await p.evaluate(fn)) return true; await p.waitForTimeout(150); } return false; };

(async () => {
  /* material: a kernel tree with a broken init .rc and an x86-64 library (this host's libc), outside the sandbox */
  const src = path.join(HOME, "storage", "downloads", "S942B_kernel"); fs.mkdirSync(path.join(src, "arch", "arm64", "configs"), { recursive: true }); fs.mkdirSync(path.join(src, "vendor", "etc", "init"), { recursive: true }); fs.mkdirSync(path.join(src, "vendor", "lib64"), { recursive: true });
  fs.writeFileSync(path.join(src, "Makefile"), "VERSION = 6\nPATCHLEVEL = 12\nSUBLEVEL = 30\nEXTRAVERSION =\n");
  fs.writeFileSync(path.join(src, "arch", "arm64", "configs", "gki_defconfig"), "CONFIG_ARM64=y\n");
  fs.writeFileSync(path.join(src, "vendor", "etc", "init", "camera.rc"), "service camera-provider /vendor/bin/hw/camera-provider\n    class hal\n    user cameraserver\n    bogus_option here\non boot\n    start camera-provider\n");
  const libc = ["/lib/x86_64-linux-gnu/libz.so.1", "/usr/lib/x86_64-linux-gnu/libz.so.1", "/lib/x86_64-linux-gnu/libc.so.6"].filter(f => fs.existsSync(f))[0];
  if (libc) fs.copyFileSync(libc, path.join(src, "vendor", "lib64", "libsample.so"));

  /* the phone the helper reads: Android 16, GKI 6.12, Treble, green boot, Enforcing, shell user only (no root) */
  const PROPS = { "ro.product.manufacturer": "samsung", "ro.product.model": "SM-S942B", "ro.product.device": "pa3q", "ro.build.fingerprint": "samsung/pa3qxeea/pa3q:16/BP2A/S942BXXS4BZIG:user/release-keys",
    "ro.vendor.build.fingerprint": "samsung/pa3qxeea/pa3q:16/BP2A/S942BXXS4BZIG:user/release-keys", "ro.build.version.release": "16", "ro.build.version.sdk": "36", "ro.build.version.security_patch": "2026-11-01",
    "ro.vendor.build.security_patch": "2026-11-01", "ro.treble.enabled": "true", "ro.boot.verifiedbootstate": "green", "ro.build.type": "user", "ro.boot.hypervisor.vm.supported": "1" };
  const MANIFEST = '<manifest version="8.0" type="device"><hal format="aidl"><name>android.hardware.power</name><fqname>IPower/default</fqname></hal>'
    + '<hal format="aidl"><name>vendor.samsung.hardware.camera</name><interface><name>ISehCamera</name><instance>default</instance></interface></hal></manifest>';
  await fs.promises.writeFile(path.join(HOME, "phone.json"), JSON.stringify({ PROPS, MANIFEST }));

  const b = await chromium.launch(launchOpts()), p = await b.newPage({ viewport: { width: 412, height: 915 } }), errs = [];
  p.on("pageerror", e => errs.push(String(e)));
  await p.exposeFunction("__sh", sh);
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.addInitScript(() => { try { localStorage.setItem("m-prefs", JSON.stringify({ motion: "off" })); } catch (e) { }
    window.MERIDIAN_KNOWLEDGE_DATA = { version: "test", cards: [
      { id: "t-cam", kind: "fix", status: "proven", cat: "03-root-roms-recovery", area: "android", title: "T01. Galaxy camera does not open after a vendor mismatch", problem: "the camera app shows a black screen", symptoms: "logcat shows `CamX: Failed to open sensor module 0`", body: "- **Answer:** Flash the vendor that matches the system build.\n`getprop ro.vendor.build.fingerprint`\n`fastboot flash vendor vendor.img`" },
      { id: "t-wifi", kind: "fix", status: "inbox", cat: "inbox", area: "android", title: "T02. Wi-Fi drops on a custom ROM", problem: "wifi disconnects", symptoms: "`wlan: firmware crashed, restarting`", body: "" },
      { id: "t-llama", kind: "fix", status: "verified", cat: "qa-5.4", area: "localai", title: "GPU offload on a PC", problem: "llama.cpp GPU OOM", symptoms: "", body: "" }] }; });
  await p.goto("file://" + path.join(ROOT, "out/assets/www_parallel/index.html")); await p.waitForTimeout(1200);
  const phone = JSON.parse(fs.readFileSync(path.join(HOME, "phone.json"), "utf8"));
  await p.evaluate((phone) => {
    const run = { termux: (s, cb) => { window.__sh(s).then(cb); }, core: (s, cb) => { window.__sh(s).then(cb); } }; window.doctorRun = () => run; MeridianRepro.use(run);
    /* Meridian Core's helper as the shell user: a fixed phone. window.__crash adds a crash for the regression check */
    window.__calls = [];
    window.MeridianCap = { level: () => "shell", state: () => ({ level: "shell", root: false, shell: true }), has: n => n !== "root", root: () => false, shell: () => true, onChange: () => { } };
    window.MeridianExec = { runP: (s, need) => {
      window.__calls.push(need + ": " + s.slice(0, 60));
      const R = (out, ok) => Promise.resolve({ ok: ok !== false, code: ok === false ? 1 : 0, out: out, err: "", via: need === "root" ? "core+su" : "core" });
      if (need === "root") return Promise.resolve({ ok: false, code: -1, out: "", err: "", via: "none", why: "This phone has no root, so this cannot run." });
      if (/getprop ro\./.test(s) && /uname/.test(s)) return R(Object.keys(phone.PROPS).map(k => k + "=" + phone.PROPS[k]).join("\n") + "\nuname=6.12.30-android16-6-g1234abcd-4k\nunamev=#1 SMP PREEMPT");
      if (/^getenforce/.test(s)) return R("Enforcing");
      if (/cat \/proc\/modules/.test(s)) return R("exynos_drm 409600 0 - Live 0x0\nsec_debug 81920 2 - Live 0x0\n");
      if (/^dmesg/.test(s)) return R("dmesg: klogctl: Permission denied", false);
      if (/config\.gz/.test(s)) return R("__NOCFG");
      if (/__MAN/.test(s)) return R("__MAN\n" + phone.MANIFEST + "\n__AIDL\nFound 2 services:\n0\tandroid.hardware.power.IPower/default: [android.hardware.power.IPower]\n__HIDL\nlshal: not found\n__END");
      if (/__H vendor\.samsung/.test(s) || /grep -rlF/.test(s)) return R("__H vendor.samsung.hardware.camera.ISehCamera/default\nF=/vendor/etc/init/vendor.samsung.hardware.camera-service.rc\nN=vendor.camera-seh\nL=DIS ONE \nP=stopped\n");
      if (/init\\\.svc/.test(s) || /init\.svc/.test(s)) return R("[init.svc.servicemanager]: [running]\n[init.svc.vendor.camera-seh]: [stopped]\n[init.svc.audioserver]: [running]\n");
      if (/avc:  denied/.test(s)) return R("12-01 10:00:01.123 1234 1234 W init: type=1400 audit(0.0:5): avc:  denied  { read } for name=\"u:object_r:vendor_camera_prop:s0\" scontext=u:r:hal_camera_default:s0 tcontext=u:object_r:vendor_camera_prop:s0 tclass=file permissive=0\n");
      if (/-b crash/.test(s)) return R(window.__crash ? "12-01 10:05:00 E AndroidRuntime: FATAL EXCEPTION: main\n12-01 10:05:00 E AndroidRuntime: Process: com.sec.android.app.camera, PID: 4242\n" : "");
      if (/am_anr/.test(s)) return R("");
      if (/__DM/.test(s)) return R("12-01 10:00:00 E CamX: Failed to open sensor module 0\n__DM\n__GP\n[ro.product.model]: [SM-S942B]\n");
      return R("");
    } };
  }, phone);

  /* the Test tab, first in Labs */
  await p.evaluate(() => goNav({ view: "labs", more: "test", openCmd: "" })); await p.waitForTimeout(600);
  ok(await p.evaluate(() => !!document.getElementById("lbxtest") && !!document.getElementById("ltetarget") && !!document.querySelector('[data-lte="feed"]')), "the Test tab: target, Run all, the Android Auto feed");
  const ids = await p.evaluate(() => MeridianLabsEngine.discover("phone"));
  ok(["env.access", "env.tools", "dev.identity", "dev.treble", "dev.avb", "sel.mode", "k.version", "k.modules", "k.log", "k.config", "hal.running", "svc.init", "sel.denials", "stab.crash", "stab.anr", "run.emu"].every(i => ids.includes(i)) && !ids.some(i => /^mat\.|^src\./.test(i)), "Discover for this phone: device, kernel, HAL, SELinux, stability and runner tests; no material tests", ids.join(","));

  /* run 1 */
  await p.click('[data-lte="run"]');
  ok(await until(p, () => !MeridianLabsEngine.busy() && MeridianLabsEngine.last() && MeridianLabsEngine.last().results.length > 10, 60000), "Run all finishes");
  const r1 = await p.evaluate(() => { const o = {}; MeridianLabsEngine.last().results.forEach(r => { o[r.id] = r.status + "|" + r.evidence + "|" + r.detail; }); return o; });
  const st = id => (r1[id] || "").split("|")[0], ev = id => (r1[id] || "").split("|")[1];
  ok(st("dev.identity") === "PASS" && ev("dev.identity") === "DEVICE" && /SM-S942B/.test(r1["dev.identity"]), "identity: PASS, DEVICE evidence", r1["dev.identity"]);
  ok(st("dev.treble") === "PASS" && st("dev.avb") === "PASS" && st("sel.mode") === "PASS", "Treble, verified boot green and Enforcing pass");
  ok(st("k.version") === "PASS" && /android16-6\.12/.test(r1["k.version"]), "the kernel's common-kernel branch is named (android16-6.12)", r1["k.version"]);
  ok(st("k.modules") === "PASS" && /2 modules/.test(r1["k.modules"]), "loaded modules read through the helper", r1["k.modules"]);
  ok(st("k.log") === "BLOCKED" && /klogctl|root/.test(r1["k.log"]), "the kernel log is BLOCKED for the shell user on a user build, with the reason (never PASS without evidence)", r1["k.log"]);
  ok(st("k.config") === "BLOCKED", "the kernel config is BLOCKED without root", r1["k.config"]);
  ok(st("hal.running") === "UNKNOWN" && /2 declared/.test(r1["hal.running"]) && /1 not registered/.test(r1["hal.running"]), "HALs: 2 declared, 1 not registered now: UNKNOWN until the follow-up decides", r1["hal.running"]);
  ok(st("hal.lazy") === "PASS" && /1 lazy/.test(r1["hal.lazy"]), "the follow-up test finds the unregistered HAL is lazy (disabled + oneshot): PASS", r1["hal.lazy"]);
  ok(st("sel.denials") === "FAIL" && /1 denials, 1 distinct/.test(r1["sel.denials"]), "one SELinux denial: FAIL", r1["sel.denials"]);
  ok(st("svc.init") === "PASS" && st("stab.crash") === "PASS" && st("stab.anr") === "PASS", "no restarting services, crashes or ANRs: PASS");
  ok(["run.kbuild", "run.qemu", "run.emu", "run.vts"].every(i => st(i) === "BLOCKED" && /runner/i.test(r1[i])), "runner work is BLOCKED and says how the runner gets it, never skipped");
  ok(st("dev.avf") === "PASS" && /Non-protected VMs are supported/.test(r1["dev.avf"]), "AVF: the phone declares non-protected VMs", r1["dev.avf"]);
  ok(st("k.gki") === "PASS" && /android16-6\.12-2026-09_r1/.test(r1["k.gki"]), "the kernel's commit is in Google's GKI release list: Google's own build", r1["k.gki"]);
  ok(st("kt.symptoms") === "FAIL" && /1 known problems found/.test(r1["kt.symptoms"]) && ev("kt.symptoms") === "DEVICE", "the knowledge tree: a card's symptom is found in this phone's log (FAIL, with the card)", r1["kt.symptoms"]);
  const kt = await p.evaluate(() => MeridianLabsEngine.last().results.filter(r => r.id === "kt.symptoms")[0].log);
  ok(/T01\. Galaxy camera does not open/.test(kt) && /fix: Flash the vendor/.test(kt) && !/T02/.test(kt), "it names the card and its fix, and only the card whose symptom is there", kt);
  const kix = await p.evaluate(() => { const K = MeridianLabsKnowledge, ix = K.index(), cam = ix.all.filter(e => e.id === "t-cam")[0]; return { placed: ix.all.map(e => e.id).sort().join(","), parts: cam.parts.join(","), ro: cam.cmd.test.join(";"), man: cam.cmd.manual.join(";"), hw: K.summary("hal-camera") }; });
  ok(kix.placed === "t-cam,t-wifi" && /hal-camera/.test(kix.parts), "cards are placed on parts of the phone (the PC llama.cpp card is not)", JSON.stringify(kix));
  ok(kix.ro === "getprop ro.vendor.build.fingerprint" && /fastboot flash vendor/.test(kix.man), "a card's read-only command can run; fastboot flash stays a manual step", JSON.stringify(kix));
  /* runner results become the runner tests' results */
  await p.evaluate(() => MeridianLabsRunner.set({ runs: [{ id: "emu1", job: "emulator", at: Date.now(), done: Date.now(), state: "done", results: [{ id: "run.emu", name: "Boot an Android image in the emulator", status: "PASS", evidence: "EMULATOR", detail: "Android 36 booted in 95 s" }, { id: "emu.selinux", name: "SELinux: Enforcing, no denials", status: "FAIL", evidence: "EMULATOR", detail: "Enforcing, 2 denials" }] }, { id: "ker1", job: "kernel", at: Date.now(), state: "in_progress" }] }));
  ok(st("env.tools") === "PASS" && ev("env.tools") === "HOST", "the Termux tool inventory ran (HOST evidence)", r1["env.tools"]);
  ok(await p.evaluate(() => !MeridianLabsEngine.last().results.some(r => r.status === "PASS" && !r.log)), "no PASS without the output it came from");
  ok(await p.evaluate(() => !__calls.some(c => /setenforce|reboot|dd |mount -o|rm -rf \//.test(c))), "device commands only read");
  ok(await until(p, () => !!MeridianLabsEngine.last().saved, 15000), "the report is written to the sandbox");
  const saved = await p.evaluate(() => MeridianLabsEngine.last().saved.replace(/^~\//, ""));
  const md = sh("cat \"$HOME/" + saved + "/report.md\""), js = sh("cat \"$HOME/" + saved + "/report.json\"");
  ok(/# Labs report: This phone/.test(md) && /BLOCKED/.test(md) && /FAIL 2/.test(md) && JSON.parse(js).results.length > 10, "report.md and report.json in runs/<id>/", md.slice(0, 200));
  await p.click('#lter-sel\\.denials .lte-h'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => /hal_camera_default → vendor_camera_prop/.test(document.getElementById("lter-sel.denials").textContent) && !!document.querySelector('#lter-sel\\.denials [data-lte="fix"]')), "a failed test opens to its evidence and offers Open in the Fixer");

  /* run 2: a crash appears, the Auto feed (one cycle) marks it as a regression */
  await p.evaluate(() => { window.__crash = 1; }); await p.waitForTimeout(100);
  await p.evaluate(() => { const r = document.querySelector('[data-lteset="cycles"]'); r.value = "1"; r.dispatchEvent(new Event("input", { bubbles: true })); });
  await p.click('[data-lte="feed"]');
  ok(await until(p, () => MeridianLabsEngine.runs().length >= 2 && !MeridianLabsEngine.busy(), 60000), "the Android Auto feed runs a cycle");
  const crash = await p.evaluate(() => MeridianLabsEngine.last().results.filter(r => r.id === "stab.crash")[0]);
  ok(crash.status === "FAIL" && crash.change === "regression" && /com\.sec\.android\.app\.camera/.test(crash.detail), "a PASS that turns FAIL is a regression", JSON.stringify(crash));
  const emu = await p.evaluate(() => MeridianLabsEngine.last().results.filter(r => r.id === "run.emu" || r.id === "run.kbuild"));
  ok(emu[0] && emu.filter(r => r.id === "run.emu")[0].status === "PASS" && emu.filter(r => r.id === "run.emu")[0].evidence === "EMULATOR" && /1 of 2 runner checks passed/.test(emu.filter(r => r.id === "run.emu")[0].detail), "the runner's virtual phone result is the emulator test's result (EMULATOR evidence)", JSON.stringify(emu));
  ok(emu.filter(r => r.id === "run.kbuild")[0].status === "UNKNOWN" && /running on GitHub/.test(emu.filter(r => r.id === "run.kbuild")[0].detail), "a kernel build still running is UNKNOWN, not a pass or a failure");
  ok(await p.evaluate(() => !!document.getElementById("lrun") && document.querySelectorAll('[data-lrun="start"]').length === 2), "the Test tab has the runner: start a virtual phone or a kernel build");
  ok(await until(p, () => !document.querySelector('[data-lte="feed"][aria-checked="true"]'), 8000), "Auto feed stops after the cycles you set");

  /* material: copy the kernel tree in, then test it */
  await p.click('[data-lbxtab="material"]'); await p.waitForTimeout(300);
  await p.fill("#lbxsrc", src); await p.click('[data-lbx="check"]');
  await until(p, () => !document.querySelector('[data-lbx="copy"]').disabled, 15000);
  await p.click('[data-lbx="copy"]');
  ok(await until(p, () => /Copied S942B_kernel/.test((document.getElementById("lbxout") || {}).textContent || ""), 30000), "material copied into the sandbox");
  await p.click('[data-lbxtab="test"]'); await p.waitForTimeout(400);
  const key = await p.evaluate(() => Array.from(document.querySelectorAll("#ltetarget option")).map(o => o.value).filter(v => /^item:/.test(v))[0]);
  ok(!!key, "the imported tree is a target");
  await p.selectOption("#ltetarget", key); await p.waitForTimeout(300);
  const mids = await p.evaluate(() => MeridianLabsEngine.discover());
  ok(["mat.unpack", "mat.kver", "mat.defconfig", "mat.static", "mat.elf", "mat.ko", "mat.vsack"].every(i => mids.includes(i)) && !mids.includes("sel.denials"), "Discover for a kernel tree: material tests, no phone tests", mids.join(","));
  await p.click('[data-lte="run"]');
  ok(await until(p, () => !MeridianLabsEngine.busy() && /^item:/.test(MeridianLabsEngine.last().target), 90000), "the material run finishes");
  const m = await p.evaluate(() => { const o = {}; MeridianLabsEngine.last().results.forEach(r => { o[r.id] = r.status + "|" + r.evidence + "|" + r.detail; }); return o; });
  ok(/^PASS\|SOURCE/.test(m["mat.kver"]) && /same release/.test(m["mat.kver"]), "kernel version: the tree's Makefile (6.12.30) matches the phone's release", m["mat.kver"]);
  ok(/^PASS/.test(m["mat.defconfig"]) && /gki_defconfig/.test(m["mat.defconfig"]), "the arm64 defconfig is found", m["mat.defconfig"]);
  ok(/^FAIL\|SOURCE/.test(m["mat.static"]) && /errors/.test(m["mat.static"]), "Android Lab's parsers find the broken init .rc option: FAIL", m["mat.static"]);
  const haveRe = /readelf/.test(sh("command -v llvm-readelf || command -v readelf"));
  if (libc && haveRe) ok(/^FAIL/.test(m["mat.elf"]) && /architecture/.test(m["mat.elf"]), "an x86-64 library in vendor/lib64 fails the architecture check (real readelf)", m["mat.elf"]);
  else ok(/^BLOCKED/.test(m["mat.elf"]) || /^FAIL/.test(m["mat.elf"]), "without readelf the ELF check is BLOCKED and names the package", m["mat.elf"]);
  ok(/^NOT TESTED/.test(m["mat.ko"]), "no .ko files: NOT TESTED, said so", m["mat.ko"]);
  ok(/^BLOCKED/.test(m["mat.vsack"]) && /Android Common Kernel is not fetched/.test(m["mat.vsack"]), "the comparison with the common kernel is BLOCKED until it is fetched", m["mat.vsack"]);
  ok(/^NOT TESTED/.test(m["mat.unpack"]), "a folder needs no unpacking", m["mat.unpack"]);

  /* the Library hands a source to the Test tab */
  await p.click('[data-lbxtab="library"]'); await p.waitForTimeout(300);
  await p.click('[data-lbl="test"][data-id="ack"]'); await p.waitForTimeout(500);
  ok(await p.evaluate(() => !!document.getElementById("lbxtest") && document.getElementById("ltetarget").value === "lib:ack"), "Library › Test this source opens Test with that source");
  const lids = await p.evaluate(() => MeridianLabsEngine.discover());
  ok(["src.reach", "src.license", "src.fsck", "src.sig"].every(i => lids.includes(i)), "source tests: reachable, license, integrity, signature", lids.join(","));

  /* parser unit check: AIDL and HIDL entries, fqname and interface forms */
  const parsed = await p.evaluate(() => MeridianLabsEngine.parseManifest('<hal format="hidl"><name>android.hardware.gnss</name><version>2.1</version><interface><name>IGnss</name><instance>default</instance></interface></hal><hal format="aidl"><name>a.b</name><fqname>IX/x</fqname></hal>').map(h => h.inst));
  ok(parsed.join(",") === "android.hardware.gnss@2.1::IGnss/default,a.b.IX/x", "the VINTF manifest parser reads HIDL and AIDL instances", parsed.join(","));

  ok(errs.length === 0, "no page errors", errs.join(" | "));
  await b.close();
  console.log(fails ? fails + " failed" : "all passed"); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
