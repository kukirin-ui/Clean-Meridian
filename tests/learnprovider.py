"""Core's shared data (FamilyDataProvider.java), the 2026-11-16 methods "since" and "putif": the SQL strings are read out of the
Java file and run in SQLite with the arguments bound as text, the way Android's rawQuery binds them. The loop around the SQL
(page budget, cursor, the conflict check) is the Java code's logic written again here, so a change to it must be made in both.
Not run on Android: no device and no Android SDK here.
python3 tests/learnprovider.py"""
import os, re, sqlite3, sys, json
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JAVA = open(os.path.join(ROOT, "apps/core/android/core/src/main/java/com/meridian/core/data/FamilyDataProvider.java")).read()
fails = 0
def ok(c, n, x=""):
    global fails
    print(("ok   " if c else "FAIL ") + n + (("  | " + str(x)) if x != "" else ""))
    if not c: fails += 1

create = re.search(r'execSQL\("(CREATE TABLE data [^"]+)"\)', JAVA).group(1)
since_sql = re.search(r'"(SELECT k, v, t FROM data WHERE ns=\? AND \(t>\? OR \(t=\? AND k>\?\)\) ORDER BY t, k LIMIT )" \+ \(SINCE_ROWS \+ 1\)', JAVA).group(1)
rows_max = int(re.search(r"SINCE_ROWS = (\d+)", JAVA).group(1)); budget = int(re.search(r"SINCE_BUDGET = (\d+)", JAVA).group(1))
getrow = re.search(r'"putif"[\s\S]*?rawQuery\("(SELECT v, t FROM data WHERE ns=\? AND k=\?)"', JAVA).group(1)
ok(bool(create and since_sql and getrow), "the SQL of since and putif was found in the Java file")

db = sqlite3.connect(":memory:"); db.execute(create)
last = [0]
def tick(now):
    last[0] = max(now, last[0] + 1); return last[0]
def put(ns, k, v, now): db.execute("INSERT OR REPLACE INTO data (ns,k,v,t) VALUES (?,?,?,?)", (ns, k, v, tick(now)))
def since(ns, cursor):
    st, sk = 0, ""
    if cursor:
        bar = cursor.find("|")
        try: st = int(cursor if bar < 0 else cursor[:bar])
        except ValueError: st = 0
        sk = "" if bar < 0 else cursor[bar + 1:]
    rows, size, more, lt, lk = [], 0, False, st, sk
    for ck, cv, ct in db.execute(since_sql + str(rows_max + 1), (ns, str(st), str(st), sk)):   # text arguments, as Android binds them
        n = len(ck) + (0 if cv is None else len(cv)) + 40
        if rows and (size + n > budget or len(rows) >= rows_max): more = True; break
        rows.append({"k": ck, "v": cv, "t": ct}); size += n; lt, lk = ct, ck
    return {"rows": rows, "next": "%d|%s" % (lt, lk), "more": more}
def putif(ns, k, v, want, now):
    r = db.execute(getrow, (ns, k)).fetchone()
    cur_t = r[1] if r else 0
    if cur_t != want: return {"conflict": True, "v": r[0] if r else None, "t": str(cur_t)}
    t = tick(now); db.execute("INSERT OR REPLACE INTO data (ns,k,v,t) VALUES (?,?,?,?)", (ns, k, v, t)); return {"ok": True, "t": str(t)}

# times compare as numbers although bound as text (10 > 9, not "10" < "9")
put("learned.c", "a", "1", 9); put("learned.c", "b", "2", 10)
r = since("learned.c", "9|a"); ok([x["k"] for x in r["rows"]] == ["b"], "a text-bound time compares as a number", r)
ok(since("learned.c", "")["rows"][0]["k"] == "a" and len(since("learned.c", "")["rows"]) == 2, "an empty cursor gives every row, oldest first")
ok(since("learned.c", "9000000000000000")["rows"] == [], "a cursor in the future gives none (how a page asks whether Core knows since)")
ok(since("other", "")["rows"] == [], "only the asked namespace")

# the clock standing still: same millisecond, rows still come in order and none is skipped
db.execute("DELETE FROM data")
for i in range(5): put("learned.c", "k%d" % (5 - i), "v", 1000)
r = since("learned.c", ""); ts = [x["t"] for x in r["rows"]]
ok(len(set(ts)) == 5 and ts == sorted(ts), "rows written in the same millisecond get growing times (tick)", ts)
mid = since("learned.c", "")["rows"][2]; c2 = "%d|%s" % (mid["t"], mid["k"])
put("learned.c", "a0", "late", 1000)   # written later, in the same millisecond as the others
ok([x["k"] for x in since("learned.c", c2)["rows"]] == ["k2", "k1", "a0"], "a row written after a pull, in the same millisecond, is not missed")

# paging: 3000 cards of 1.5 kB, no answer over the budget, every card exactly once
db.execute("DELETE FROM data")
for i in range(3000): put("learned.c", "L-%04d" % i, json.dumps({"id": "L-%04d" % i, "method": "x" * 1500}), 5000 + i)
cur, seen, pages, biggest = "", [], 0, 0
while True:
    r = since("learned.c", cur); pages += 1; biggest = max(biggest, len(json.dumps(r)))
    seen += [x["k"] for x in r["rows"]]; cur = r["next"]
    if not r["more"]: break
ok(len(seen) == 3000 and len(set(seen)) == 3000, "3000 cards come in pages, each exactly once", "%d pages" % pages)
ok(biggest < 2 * budget and biggest < 500000, "no single answer is near Android's 1 MB call limit", "%d characters" % biggest)

# putif: write only when nobody wrote in between
db.execute("DELETE FROM data")
a = putif("learned.c", "L-x", "v1", 0, 7000); ok(a.get("ok"), "putif with t 0 creates a new row")
b = putif("learned.c", "L-x", "v2", 0, 7001); ok(b.get("conflict") and b["v"] == "v1" and b["t"] == a["t"], "putif with a stale time is refused and returns the current row", b)
c = putif("learned.c", "L-x", "v2", int(a["t"]), 7002); ok(c.get("ok") and db.execute("SELECT v FROM data WHERE k='L-x'").fetchone()[0] == "v2", "putif with the current time writes")
ok("beginTransaction" in JAVA.split('"putif"')[1].split('"clear"')[0] and "setTransactionSuccessful" in JAVA, "putif reads and writes in one transaction")
ok('if (getContext().checkCallingOrSelfPermission(PERM)' in JAVA, "the family permission is still checked before any method")
print(("%d FAILED" % fails) if fails else "all passed")
sys.exit(1 if fails else 0)
