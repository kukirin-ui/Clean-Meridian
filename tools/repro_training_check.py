#!/usr/bin/env python3
"""tools/repro_training_check.py: check a Repro Lab training export (meridian.repro.training.v1 JSONL) with jsonschema.

Repro Lab's training adapter (apps/parallel/web/meridian-repro-train.js) writes Download/meridian-train/
repro-training-<yyyymmdd>.v1.jsonl, one record per line. This reads such files and validates every line against
docs/schemas/meridian.repro.training.v1.schema.json with the jsonschema package (Draft 2020-12), independently of the
page's own checker, and refuses:
  - a line that is not JSON, or not an object, or names another schema version
  - a record the schema refuses
  - a record_id seen before (in this file or an earlier one given on the command line): the same proven repair twice
  - a trust other than OBSERVED or VERIFIED (the schema says so too; a Sandbox proof is OBSERVED in Core)
It prints "<n> record(s) valid" and exits 0 only when every line passed; otherwise each problem with its file and line,
and exit 1. With --merge OUT the valid, deduplicated records of all files are written to OUT (one per line).

  python3 tools/repro_training_check.py FILE.jsonl [MORE.jsonl ...] [--merge OUT.jsonl]

Needs: pip install jsonschema (4.18 or newer)."""
import argparse, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SCHEMA = os.path.join(HERE, "..", "docs", "schemas", "meridian.repro.training.v1.schema.json")
SCHEMA_ID = "meridian.repro.training.v1"


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("files", nargs="+")
    ap.add_argument("--merge", default="")
    ap.add_argument("--schema", default=SCHEMA)
    a = ap.parse_args(argv)
    try:
        from jsonschema import Draft202012Validator
    except ImportError:
        print("jsonschema is not installed (pip install jsonschema): nothing was checked", file=sys.stderr)
        return 2
    with open(a.schema, encoding="utf-8") as f:
        schema = json.load(f)
    Draft202012Validator.check_schema(schema)
    v = Draft202012Validator(schema)
    seen, good, bad = set(), [], 0
    for path in a.files:
        try:
            with open(path, encoding="utf-8") as f:
                lines = f.read().split("\n")
        except OSError as e:
            print("%s: cannot be read (%s)" % (path, e.strerror)); bad += 1; continue
        if lines and lines[-1] == "":
            lines.pop()
        for n, line in enumerate(lines, 1):
            where = "%s:%d" % (path, n)
            try:
                rec = json.loads(line)
            except ValueError as e:
                print("%s: not JSON (%s)" % (where, e)); bad += 1; continue
            if not isinstance(rec, dict) or rec.get("schema") != SCHEMA_ID:
                print("%s: not a %s record" % (where, SCHEMA_ID)); bad += 1; continue
            errs = sorted(v.iter_errors(rec), key=lambda e: list(e.absolute_path))
            if errs:
                for e in errs[:8]:
                    print("%s: %s: %s" % (where, "/".join(str(x) for x in e.absolute_path) or "$", e.message))
                bad += 1; continue
            if rec["record_id"] in seen:
                print("%s: duplicate record_id %s" % (where, rec["record_id"])); bad += 1; continue
            seen.add(rec["record_id"])
            good.append(line)
    if bad:
        print("%d record(s) valid, %d refused" % (len(good), bad))
        return 1
    if a.merge:
        with open(a.merge, "w", encoding="utf-8") as f:
            f.write("".join(l + "\n" for l in good))
    print("%d record(s) valid" % len(good))
    return 0


if __name__ == "__main__":
    sys.exit(main())
