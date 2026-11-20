/* No mesh role names left in what Parallel and Chat ship: config.json (both apps), the sandbox sets and the
   skills-workspace rules use model levels, not Scout / Scribe / Mid / Lead; the page catches the mesh answer by a
   role-free marker. Old file names on the phone (cpu_scout_0b5.gguf) and the heal step that migrates old role files
   are allowed. Run: node tests/meshroles.js */
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const P = "out/assets/www_parallel/";
let fails = 0;
const ok = (c, n, x) => { console.log((c ? "ok   " : "FAIL ") + n + (x ? "  | " + x : "")); if (!c) fails++; };
const ROLE = /\b(Scout|Scribe|SCOUT|SCRIBE|Mid|Lead|scout-scribe|scribe_model_path|mid_model_path|lead_model_path|execution_mode|speech_face)\b|"(scout|scribe|mid|lead)"\s*:/;
const files = ["out/assets/www/config.json", P + "config.json", P + "sandbox-sets/INDEX.md", P + "skills-workspace/POLICY.md", P + "skills-workspace/agent.md"]
  .concat(["set-a", "set-b"].flatMap(s => ["mesh.json", "task-template.txt", "queue.txt"].map(f => P + "sandbox-sets/" + s + "/" + f)));
/* 2.6.58: Parallel's mesh, its config.json, sandbox sets and skills-workspace rules were removed in Phase C (1887e4a, "remove
   Parallel's hidden mesh"); what still ships is checked, and Parallel's files must stay gone or role-free */
for (const f of files.filter(f => fs.existsSync(path.join(ROOT, f)))) {
  const lines = fs.readFileSync(path.join(ROOT, f), "utf8").split("\n");
  const hit = lines.map((l, i) => ROLE.test(l) ? (i + 1) + ": " + l.trim().slice(0, 80) : null).filter(Boolean);
  ok(!hit.length, f + ": no mesh role names", hit.slice(0, 2).join(" || "));
}
ok(fs.existsSync(path.join(ROOT, "out/assets/www/config.json")), "Chat ships config.json");
for (const f of ["out/assets/www/config.json", P + "config.json", P + "sandbox-sets/set-a/mesh.json", P + "sandbox-sets/set-b/mesh.json"].filter(f => fs.existsSync(path.join(ROOT, f)))) {
  const c = JSON.parse(fs.readFileSync(path.join(ROOT, f), "utf8"));
  ok(c.mesh && Array.isArray(c.mesh.models) && c.mesh.models.every(m => m.file && m.level >= 1 && m.level <= 4), f + ": mesh is a model list with levels 1-4");
}
if (fs.existsSync(path.join(ROOT, P + "config.json"))) ok(fs.statSync(path.join(ROOT, P + "config.json")).size <= 4096, "Parallel config.json fits the bridge's 4 KB read (MeridianPhone.meshConfig)");
const page = fs.readFileSync(path.join(ROOT, P + "index.html"), "utf8");
ok(!/meshCatchScribe|MERIDIAN_SCRIBE/.test(page), "the page catches the mesh answer without the Scribe name");
const marks = (page.match(/MERIDIAN_MESH_ANSWER_END/g) || []).length;
ok(marks === 2 || marks === 0, "the run script prints the marker the page catches (or the mesh is gone from Parallel, Phase C)", marks);
console.log(fails ? fails + " FAILED" : "all ok");
process.exit(fails ? 1 : 0);
