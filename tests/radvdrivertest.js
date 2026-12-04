/* 3.0.32 Tweaks › Drivers › RADV for Xclipse (apps/chat/web/tweaks-pro.js envScript): the newest radv-xclipse*.zip in
   Download is unpacked once (also the zip GitHub wraps a workflow artifact in), an ICD file points the generic Vulkan loader
   at vulkan.radeon.so, and llama.cpp's starts read it (~/.meridian/vk_icd); without a zip Android's own driver stays.
   Run under dash rules (-nt with a missing file is false there). */
const path = require("path"), fs = require("fs"), os = require("os"), { execFileSync } = require("child_process");
const { chromium } = require("playwright"); const { launchOpts } = require("./chrome.js");
const ROOT = path.join(__dirname, ".."); let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(launchOpts({})); const p = await b.newPage();
  await p.addInitScript({ path: path.join(__dirname, "bridges.js") });
  await p.goto("file://" + path.join(ROOT, "out/assets/www/index.html")); await p.waitForTimeout(800);
  const sc = await p.evaluate(() => { const c = TweaksPro.cfg(); c.driver = "radv"; return { env: TweaksPro.envScript(c), pk: TweaksPro.packages({ driver: "radv", vulkan: true }) }; });
  ok(sc.pk.indexOf("vulkan-loader-generic") >= 0 && sc.pk.indexOf("unzip") >= 0, "it needs Termux's generic Vulkan loader and unzip");
  const T = fs.mkdtempSync(path.join(os.tmpdir(), "radv-")), Z = path.join(T, "z"); fs.mkdirSync(T + "/sd/Download", { recursive: true }); fs.mkdirSync(Z + "/in", { recursive: true });
  const shx = (s) => { try { return execFileSync("sh", ["-c", s], { env: Object.assign({}, process.env, { HOME: T }), stdio: ["ignore", "pipe", "pipe"] }).toString(); } catch (e) { return String(e.stdout || ""); } };
  const run = () => shx(sc.env.split("/sdcard").join(T + "/sd"));
  const none = run();
  ok(/NODRIVER radv-xclipse/.test(none) && !fs.existsSync(T + "/.meridian/vk_icd"), "no zip yet: it says so and Android's own driver stays");
  execFileSync("sh", ["-c", "cd " + Z + "/in && printf ELF1 > vulkan.radeon.so && echo {} > meta.json && zip -q ../radv-xclipse-abc.zip vulkan.radeon.so meta.json && cd .. && zip -q " + T + "/sd/Download/radv-xclipse-cc87.zip radv-xclipse-abc.zip"]);
  const one = run(), icd = fs.existsSync(T + "/.meridian/vk_icd") ? fs.readFileSync(T + "/.meridian/vk_icd", "utf8").trim() : "";
  const j = icd ? JSON.parse(fs.readFileSync(icd, "utf8")) : {};
  ok(/UNPACKED/.test(one) && /DRIVER /.test(one) && fs.readFileSync(T + "/.meridian/drivers/radv-xclipse/vulkan.radeon.so", "utf8") === "ELF1", "the artifact's zip inside a zip is unpacked to the driver file", one.split("\n")[0]);
  ok(j.ICD && j.ICD.library_path === T + "/.meridian/drivers/radv-xclipse/vulkan.radeon.so", "the ICD file points at it, and llama.cpp's starts read its path", icd);
  const two = run();
  ok(!/UNPACKED/.test(two) && /DRIVER /.test(two), "the same zip is not unpacked again");
  const ch = await p.evaluate(() => llamaEnv({ backend: "gpu" }));
  ok(/VK_ICD_FILENAMES="\$\(cat \$HOME\/\.meridian\/vk_icd\)"/.test(ch), "every llama.cpp start exports the chosen driver");
  await b.close(); console.log(fails ? fails + " failed" : "all ok"); process.exit(fails ? 1 : 0);
})();
