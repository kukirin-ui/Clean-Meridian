/* Gaming tuning: Core's prelude picks a writable HOME, and Apply refuses when the original value cannot be kept
   (Reviewer note on 7108268). Runs the real CORE_PRELUDE and WRITE_FN from www_gaming/index.html in sh, with the
   phone folders replaced by temp folders. No browser needed.   node tests/tuningfallbacktest.js */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };

const html = fs.readFileSync(path.join(ROOT, "out/assets/www_gaming/index.html"), "utf8");
const grab = (name) => {
  const m = html.match(new RegExp("^const " + name + " = [\\s\\S]*?;\\n(?=\\S)", "m"));
  if (!m) throw new Error("not found: " + name);
  return m[0];
};
// eslint-disable-next-line no-new-func
const { CORE_PRELUDE, WRITE_FN } = new Function(grab("CORE_PRELUDE") + grab("ORIG_DIR") + grab("WRITE_FN") + "return { CORE_PRELUDE, WRITE_FN };")();
ok(CORE_PRELUDE.indexOf("/data/local/tmp /sdcard") > 0, "prelude tries /data/local/tmp, then /sdcard");

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "tunefb-"));
const blocker = path.join(TMP, "blocker");            // a regular file: mkdir under it always fails, even as root
fs.writeFileSync(blocker, "");
const sys = path.join(TMP, "scaling_max_freq");

function run(dirs, home) {
  fs.writeFileSync(sys, "2304000\n");
  const script = CORE_PRELUDE.replace("#core\n", "").replace("/data/local/tmp /sdcard", dirs.join(" "))
    + WRITE_FN + 'W ' + sys + ' 1800000\necho "HOME=$HOME"\n';
  const env = Object.assign({}, process.env);
  if (home === undefined) delete env.HOME; else env.HOME = home;
  const r = spawnSync("sh", ["-c", script], { env, encoding: "utf8" });
  return { code: r.status, out: r.stdout + r.stderr, now: fs.readFileSync(sys, "utf8").trim() };
}
const orig = (d) => { try { return fs.readFileSync(path.join(d, ".meridian/tuning-orig", sys.replace(/[^A-Za-z0-9]/g, "_")), "utf8").trim(); } catch (e) { return ""; } };

const a = fs.mkdtempSync(path.join(TMP, "a-")), b = fs.mkdtempSync(path.join(TMP, "b-"));
let r = run([a, b], "/");
ok(r.code === 0 && r.out.indexOf("HOME=" + a) >= 0, "first folder writable: HOME is that folder", r.out.trim());
ok(orig(a) === "2304000" && r.now === "1800000", "original kept, value written");

const c = fs.mkdtempSync(path.join(TMP, "c-"));
r = run([path.join(blocker, "x"), c], "/");
ok(r.code === 0 && r.out.indexOf("HOME=" + c) >= 0, "first folder unwritable: falls back to the second", r.out.trim());
ok(orig(c) === "2304000", "original kept in the fallback folder");

r = run([path.join(blocker, "x"), path.join(blocker, "y")], "/");
ok(r.code === 1 && /MERIDIAN_NOACCESS/.test(r.out), "no writable folder, HOME=/: Apply refuses", r.out.trim());
ok(r.now === "2304000", "nothing written when the original cannot be kept");

r = run([path.join(blocker, "x"), path.join(blocker, "y")], undefined);
ok(r.code === 1 && /MERIDIAN_NOACCESS/.test(r.out) && r.now === "2304000", "no writable folder, HOME unset: Apply refuses");

fs.rmSync(TMP, { recursive: true, force: true });
console.log(fails ? fails + " FAIL" : "all ok");
process.exit(fails ? 1 : 0);
