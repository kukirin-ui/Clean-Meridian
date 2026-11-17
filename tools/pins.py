#!/usr/bin/env python3
"""Per-app pins of shared web code: each app builds from the exact version of every shared file or folder it uses.

Why: shared/web is inlined into or copied into several apps. Without pins, one edit there changes all of them at once,
so a mistake in one place breaks five apps. With pins, an edit in shared/web reaches an app only when that app is
pinned to the new version, and the other apps keep building from the version they were tested with.

How: apps/<app>/web/shared.lock.json maps each shared item the app uses (shared/web/shared.json entries for the app,
and every /*#include x#*/ in its index.html) to a Git object id: the blob id of a file, the tree id of a folder.
Git is the store (content-addressed), so a pinned version is never lost once it is committed; CI checks out the full
history for that reason.

    python3 tools/pins.py status              which apps are pinned behind shared/web, item by item
    python3 tools/pins.py pin <app> <item>    pin one app to the current shared/web version of one item
    python3 tools/pins.py pin <app> all       pin one app to the current version of everything it uses
    python3 tools/pins.py check               every pin exists in Git (CI runs this; exit 1 if not)
"""
import json
import os
import re
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHARED = os.path.join(ROOT, "shared", "web")
APPS = ["chat", "gaming", "parallel", "nullcloud", "core"]
INCLUDE = re.compile(r"/\*#include ([\w./-]+)#\*/")


def git(*args, inp=None, env=None):
    r = subprocess.run(["git", "-C", ROOT] + list(args), input=inp, capture_output=True, env=env)
    if r.returncode:
        raise RuntimeError("git %s: %s" % (" ".join(args), r.stderr.decode(errors="replace").strip()))
    return r.stdout


def lock_path(app):
    return os.path.join(ROOT, "apps", app, "web", "shared.lock.json")


def read_lock(app):
    p = lock_path(app)
    return json.load(open(p, encoding="utf-8")) if os.path.isfile(p) else {}


def write_lock(app, lock):
    with open(lock_path(app), "w", encoding="utf-8") as f:
        json.dump(dict(sorted(lock.items())), f, indent=1)
        f.write("\n")


def used_items(app):
    """the shared items this app takes: as files (shared.json) and inline (/*#include x#*/ in its index.html)"""
    manifest = json.load(open(os.path.join(SHARED, "shared.json"), encoding="utf-8"))
    items = [n.rstrip("/") for n, apps in manifest.items() if app in apps]
    page = os.path.join(ROOT, "apps", app, "web", "index.html")
    if os.path.isfile(page):
        for name in INCLUDE.findall(open(page, encoding="utf-8").read()):
            if name not in items:
                items.append(name)
    return items


def current_id(item):
    """the Git object id of shared/web/<item> as it is in the working tree now (written into Git's object store)"""
    path = os.path.join(SHARED, item)
    if os.path.isfile(path):
        return git("hash-object", "-w", path).decode().strip()
    if os.path.isdir(path):
        with tempfile.TemporaryDirectory() as tmp:
            env = dict(os.environ, GIT_INDEX_FILE=os.path.join(tmp, "index"))
            git("add", "-f", "--", os.path.relpath(path, ROOT), env=env)
            tree = git("write-tree", "--prefix=" + os.path.relpath(path, ROOT).replace(os.sep, "/") + "/", env=env)
            return tree.decode().strip()
    raise FileNotFoundError("shared/web/" + item)


def kind(oid):
    return git("cat-file", "-t", oid).decode().strip()


def extract(oid, dst):
    """write the pinned version to dst (a file for a blob, a folder for a tree)"""
    if kind(oid) == "blob":
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        open(dst, "wb").write(git("cat-file", "blob", oid))
        return
    os.makedirs(dst, exist_ok=True)
    tar = git("archive", "--format=tar", oid)
    subprocess.run(["tar", "-x", "-C", dst], input=tar, check=True)


def read_pinned(oid):
    return git("cat-file", "blob", oid).decode("utf-8")


def cmd_status():
    behind = 0
    for app in APPS:
        lock = read_lock(app)
        for item in used_items(app):
            now = current_id(item)
            pin = lock.get(item)
            state = "not pinned" if not pin else "current" if pin == now else "pinned behind"
            if state != "current":
                behind += 1
                print("%-9s %-28s %s" % (app, item, state))
    if not behind:
        print("every app is pinned to the current shared/web")


def cmd_pin(app, what):
    if app not in APPS:
        sys.exit("unknown app: " + app)
    lock = read_lock(app)
    items = used_items(app) if what == "all" else [what]
    for item in items:
        if item not in used_items(app):
            sys.exit("%s does not use shared/web/%s" % (app, item))
        lock[item] = current_id(item)
        print("pinned %s %s -> %s" % (app, item, lock[item][:12]))
    for k in list(lock):   # an item the app no longer uses leaves the lock
        if k not in used_items(app):
            del lock[k]
    write_lock(app, lock)


def cmd_check():
    bad = 0
    for app in APPS:
        lock = read_lock(app)
        for item in used_items(app):
            pin = lock.get(item)
            if not pin:
                print("%s uses shared/web/%s but has no pin" % (app, item)); bad += 1; continue
            try:
                kind(pin)
            except RuntimeError:
                print("%s: the pin of %s (%s) is not in Git; commit the shared version first" % (app, item, pin[:12])); bad += 1
    print("pins ok" if not bad else "%d pin problem(s)" % bad)
    return 1 if bad else 0


if __name__ == "__main__":
    a = sys.argv[1:]
    if a[:1] == ["status"]:
        cmd_status()
    elif a[:1] == ["pin"] and len(a) == 3:
        cmd_pin(a[1], a[2])
    elif a[:1] == ["check"]:
        sys.exit(cmd_check())
    else:
        sys.exit(__doc__)
