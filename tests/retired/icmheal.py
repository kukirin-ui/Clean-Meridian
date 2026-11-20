"""2.5.0 S: the universal ICM heal (Parallel's ICM_HEAL, run with bash in a temporary HOME).
Any card prefix gets the six fields, every skill folder gets its contract and output/, a tree gets a bibliography,
an old role mesh.json becomes the model list (its files keep their names, levels from the role), a second run changes nothing,
and no role names are left in the script.   python3 tests/icmheal.py"""
import json, os, re, subprocess, sys, tempfile
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
html = open(os.path.join(ROOT, "out/assets/www_parallel/index.html")).read()
script = json.loads(re.search(r'^const ICM_HEAL = (".*");$', html, re.M).group(1))
fails = 0
def ok(c, n, x=""):
    global fails
    print(("ok   " if c else "FAIL ") + n + (("  | " + str(x)) if x != "" else "")); fails += 0 if c else 1
h = tempfile.mkdtemp(); sk = os.path.join(h, "meridian-sandbox/skills-workspace/branch-5/gguf")
os.makedirs(os.path.join(sk, "references")); os.makedirs(os.path.join(h, "meridian-mesh-v2"))
open(os.path.join(sk, "references/M-09.md"), "w").write("# M-09 Quant choice\n## Why it matters\nSize vs quality.\n")
open(os.path.join(h, "meridian-mesh-v2/mesh.json"), "w").write(json.dumps({"models_dir": "~/models", "roles": {"scout": {"model": "cpu_scout_0b5.gguf"}, "lead": {"model": "gpu_lead_7B.gguf"}}}))
os.symlink("/etc", os.path.join(h, "meridian-sandbox/skills-workspace/link"))
f = os.path.join(h, "s.sh"); open(f, "w").write(script)
run = lambda: subprocess.run(["bash", f], capture_output=True, text=True, env=dict(os.environ, HOME=h), timeout=60).stdout
out = run()
card = open(os.path.join(sk, "references/M-09.md")).read()
ok(all(k in card for k in ("How it works", "What you can change", "How it is learned", "Proof of mastery", "Sources")) and card.count("Why it") == 1, "a card with any prefix gets the missing fields, the field it had is kept")
ctx = open(os.path.join(sk, "CONTEXT.md")).read()
ok(all(k in ctx for k in ("## Inputs", "## Process", "## Outputs")) and os.path.isdir(os.path.join(sk, "output")), "the skill folder gets its contract and output/")
ok(os.path.exists(os.path.join(h, "meridian-sandbox/skills-workspace/bibliography.md")), "the tree gets a bibliography")
m = json.load(open(os.path.join(h, "meridian-mesh-v2/mesh.json")))
ok([(x["file"].split("/")[-1], x["level"]) for x in m["models"]] == [("cpu_scout_0b5.gguf", 1), ("gpu_lead_7B.gguf", 4)] and m["jobs"]["plan"] == 4, "an old role mesh.json becomes the model list; the files keep their names", m["models"])
ok("MERIDIAN_ICM_HEAL_END" in out and re.search(r"Fixes: [1-9]", out), "the first run reports its fixes", out.strip().splitlines()[-2])
again = run()
ok("Fixes: 0." in again, "a second run changes nothing", again.strip().splitlines()[-2])
ok(not re.search(r"\b(Scout|Scribe|Set B|set-b|Qwen roster)\b", script), "no role names or fixed model sets in the script")
sys.exit(1 if fails else 0)
