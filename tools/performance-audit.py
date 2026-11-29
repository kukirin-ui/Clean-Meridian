#!/usr/bin/env python3
"""Offline, non-mutating Meridian source-size and hotspot inventory."""
import argparse, json, re
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
ROOTS=(ROOT/"apps", ROOT/"shared")
EXTS={".js",".ts",".java",".kt",".cpp",".c",".h",".rs"}
PATTERNS={
 "intervals":re.compile(r"setInterval *[(]"),
 "animation_frames":re.compile(r"requestAnimationFrame *[(]"),
 "sync_xhr":re.compile(r"XMLHttpRequest"),
 "json_parse":re.compile(r"JSON[.]parse *[(]"),
 "bridge_markers":re.compile(r"(__meridianEvent|__coreAsync|__meridianData|meridianMesh)"),
 "sqlite_openers":re.compile(r"(SQLiteDatabase[.]open|SQLiteOpenHelper|Room[.]databaseBuilder)"),
}
def main():
 ap=argparse.ArgumentParser()
 ap.add_argument("--json",action="store_true")
 ap.add_argument("--large-js-kb",type=int,default=250)
 a=ap.parse_args(); rows=[]; hot=[]; total=0
 for root in ROOTS:
  if not root.exists(): continue
  for p in root.rglob("*"):
   if not p.is_file() or p.suffix.lower() not in EXTS: continue
   try: b=p.read_bytes()
   except OSError: continue
   s=b.decode("utf-8",errors="replace"); rel=str(p.relative_to(ROOT)); total+=len(b)
   counts={k:len(rx.findall(s)) for k,rx in PATTERNS.items()}
   row={"path":rel,"bytes":len(b),"lines":s.count(chr(10))+(1 if s else 0),"counts":counts}; rows.append(row)
   for k,n in counts.items():
    if n>= (25 if k in ("intervals","animation_frames") else 80): hot.append({"path":rel,"pattern":k,"count":n,"severity":"inspect"})
   if p.suffix.lower()==".js" and len(b)>=a.large_js_kb*1024: hot.append({"path":rel,"pattern":"large-js","bytes":len(b),"severity":"inspect"})
 report={"files_scanned":len(rows),"total_source_bytes":total,"total_source_lines":sum(x["lines"] for x in rows),"threshold_large_js_kb":a.large_js_kb,"extensions":{},"hotspots":hot,"largest_files":sorted(rows,key=lambda x:x["bytes"],reverse=True)[:30]}
 for r in rows:
  ext=Path(r["path"]).suffix.lower() or "[none]"; report["extensions"][ext]=report["extensions"].get(ext,0)+1
 if a.json: print(json.dumps(report,indent=2,sort_keys=True))
 else:
  print("MERIDIAN PERFORMANCE AUDIT (static, non-mutating)")
  print("files:",report["files_scanned"],"bytes:",total,"lines:",report["total_source_lines"])
  print("Review candidates (not confirmed defects):")
  for h in hot[:100]: print("-",h)
  print("Largest files:")
  for f in report["largest_files"][:20]: print(f'{f["bytes"]:>9,} B | {f["lines"]:>7,} lines | {f["path"]}')
 return 0
if __name__=="__main__": raise SystemExit(main())
