#!/usr/bin/env python3
"""Smoke test for Meridian's offline source inventory."""
import json,subprocess,sys,importlib.util
from pathlib import Path
root=Path(__file__).resolve().parents[1]
p=subprocess.run([sys.executable,str(root/"tools/performance-audit.py"),"--json"],capture_output=True,text=True,timeout=20)
if p.returncode: raise SystemExit(p.stderr or p.stdout)
d=json.loads(p.stdout)
for k in ("files_scanned","total_source_bytes","total_source_lines","hotspots","largest_files","extensions"):
 if k not in d: raise SystemExit("missing field "+k)
if d["files_scanned"]<1: raise SystemExit("no source files scanned")
spec=importlib.util.spec_from_file_location("performance_audit",root/"tools/performance-audit.py")
m=importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
sample="setInterval(f,10); requestAnimationFrame(g); JSON.parse('{}'); XMLHttpRequest"
for k,want in {"intervals":1,"animation_frames":1,"json_parse":1,"sync_xhr":1}.items():
 if len(m.PATTERNS[k].findall(sample))!=want: raise SystemExit("pattern failed: "+k)
print("PASS performance audit scanner:",d["files_scanned"],"files; pattern smoke checks passed")
