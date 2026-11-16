/* Core's daily notice counts look-alike learned cards in Java (LearnDups.java); the Merge review lists them in the page
   (MeridianLearn.duplicates() in shared/web/meridian-learn.js). Both must give the same number for the same cards: this runs both
   on generated card sets (similar titles, Croatian words, keywords, kept-apart pairs, tombstones, the same fingerprint) and compares.
   Needs javac and java; LearnDups.java uses no Android classes.
   node tests/learndups.js */
const fs = require("fs"), path = require("path"), vm = require("vm"), os = require("os"), { execFileSync } = require("child_process");
const ROOT = path.resolve(__dirname, ".."), JAVA = path.join(ROOT, "apps/core/android/core/src/main/java/com/meridian/core/data/LearnDups.java");
let fails = 0; const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x !== undefined && x !== "" ? "  | " + x : "")); if (!c) fails++; };
try { execFileSync("javac", ["-version"], { stdio: "ignore" }); } catch (e) { console.log("skip: no javac here"); process.exit(0); }
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ldups-"));
fs.mkdirSync(path.join(dir, "src/com/meridian/core/data"), { recursive: true });
fs.copyFileSync(JAVA, path.join(dir, "src/com/meridian/core/data/LearnDups.java"));
fs.writeFileSync(path.join(dir, "src/Harness.java"), `
import com.meridian.core.data.LearnDups;
import java.nio.file.*; import java.util.*;
public class Harness { public static void main(String[] a) throws Exception {
  List<LearnDups.Card> cs = new ArrayList<>();
  for (String line : Files.readAllLines(Paths.get(a[0]), java.nio.charset.StandardCharsets.UTF_8)) {
    if (line.isEmpty()) continue; String[] f = line.split("\\t", -1); LearnDups.Card c = new LearnDups.Card();
    c.id = f[0]; c.fp = f[1]; c.title = f[2]; c.intent = f[3]; if (!f[4].isEmpty()) c.keys.addAll(Arrays.asList(f[4].split(" ")));
    if (!f[5].isEmpty()) c.distinct.addAll(Arrays.asList(f[5].split(" "))); c.deleted = f[6].equals("1"); cs.add(c); }
  System.out.println(LearnDups.count(cs)); } }`);
execFileSync("javac", ["-encoding", "UTF-8", "-d", path.join(dir, "out"), path.join(dir, "src/com/meridian/core/data/LearnDups.java"), path.join(dir, "src/Harness.java")], { stdio: ["ignore", "ignore", "inherit"] });
const SRC = fs.readFileSync(path.join(ROOT, "shared/web/meridian-learn.js"), "utf8");
function jsCount(cards) {
  const store = new Map([["m-learned", JSON.stringify(cards)]]);
  const win = { MERIDIAN_APP: "core" };
  vm.runInContext(SRC, vm.createContext({ window: win, localStorage: { getItem: k => store.has(k) ? store.get(k) : null, setItem: (k, v) => store.set(k, v) }, console }));
  return win.MeridianLearn.duplicates().length;
}
function javaCount(cards) {
  const f = path.join(dir, "cards.tsv");
  fs.writeFileSync(f, cards.map(c => [c.id, c.fp || "", c.title, c.intent || "", (c.keys || []).join(" "), (c.distinct || []).join(" "), c.deleted ? "1" : "0"].join("\t")).join("\n"), "utf8");
  return Number(execFileSync("java", ["-Dfile.encoding=UTF-8", "-cp", path.join(dir, "out"), "Harness", f], { encoding: "utf8" }).trim());
}
const T = ["pip install fails with ssl error", "pip install fails with an ssl error on termux", "git clone fails with tls error", "git clone fails with tls",
  "rsync cannot link libxxhash", "rsync fails: library libxxhash.so.0 not found", "ffmpeg cannot open camera", "kako popraviti pip ssl grešku", "pip ssl greška kako popraviti",
  "node-gyp fails on termux", "node-gyp build fails on termux arm64", "llama-server crashes with sigill", "llama-cli crashes with illegal instruction sigill",
  "fps drops after ten minutes", "fps drops after ten minutes of play", "npm install eacces permission denied", "npm install fails with eacces"];
let seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const sets = [];
sets.push(T.map((t, i) => ({ id: "L-" + i, title: t, intent: t })));
sets.push(T.map((t, i) => ({ id: "L-" + i, title: t, intent: i % 3 ? "how to fix " + t : "", keys: i % 2 ? t.split(" ").slice(0, 2) : [] })));
sets.push(T.map((t, i) => ({ id: "L-" + i, title: t, intent: t, distinct: i === 1 ? ["L-0"] : i === 3 ? ["L-2"] : [], deleted: i === 6 })));
sets.push(T.map((t, i) => ({ id: "L-" + i, title: t, intent: t, fp: i < 4 ? "mbd:x" : "" })));
for (let s = 0; s < 6; s++) sets.push(Array.from({ length: 40 }, (_, i) => { const a = T[Math.floor(rnd() * T.length)], b = T[Math.floor(rnd() * T.length)].split(" "); return { id: "L-r" + s + "-" + i, title: a, intent: a + " " + b.slice(0, 1 + Math.floor(rnd() * 3)).join(" ") }; }));
sets.forEach((cards, i) => { const j = jsCount(cards), k = javaCount(cards); ok(j === k, "set " + (i + 1) + ": page and Core count the same look-alike pairs", "page " + j + ", Core " + k); });
ok(jsCount(sets[0]) > 0 && jsCount(sets[2]) < jsCount(sets[0]), "kept-apart pairs and tombstones lower the count", jsCount(sets[0]) + " -> " + jsCount(sets[2]));
fs.rmSync(dir, { recursive: true, force: true });
console.log(fails ? fails + " FAILED" : "all passed");
process.exit(fails ? 1 : 0);
