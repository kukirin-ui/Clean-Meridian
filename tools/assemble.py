#!/usr/bin/env python3
"""Assemble the web part of the five apps into out/assets/ (build output, never kept in git).

Each app's own files are in apps/<app>/web. Code and files used by more than one app exist once, in shared/web:
  - shared/web/shared.json says which apps get which shared file or folder as a file;
  - a page pulls shared code inline with /*#include <file>#*/ (the file is taken from shared/web).

    python3 tools/assemble.py          build out/assets/{www,www_gaming,www_parallel,www_nullcloud,hub}

The output folder names are the ones the builds and the tests use: www = Chat, www_gaming = Gaming,
www_parallel = Parallel, www_nullcloud = NullCloud, hub = Core.
"""
import json
import os
import re
import shutil
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHARED = os.path.join(ROOT, "shared", "web")
OUT = os.path.join(ROOT, "out", "assets")
APPS = {"chat": "www", "gaming": "www_gaming", "parallel": "www_parallel", "nullcloud": "www_nullcloud", "core": "hub"}
INCLUDE = re.compile(r"/\*#include ([\w./-]+)#\*/")


def copy(src, dst):
    if os.path.isdir(src):
        shutil.copytree(src, dst, dirs_exist_ok=True)
    else:
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        shutil.copyfile(src, dst)


def include(match):
    path = os.path.join(SHARED, match.group(1))
    if not os.path.isfile(path):
        sys.exit("assemble: include not found: shared/web/" + match.group(1))
    return open(path, encoding="utf-8").read().strip()


def main():
    manifest = json.load(open(os.path.join(SHARED, "shared.json"), encoding="utf-8"))
    for app, folder in APPS.items():
        out = os.path.join(OUT, folder)
        shutil.rmtree(out, ignore_errors=True)
        for name, apps in manifest.items():
            if app in apps:
                copy(os.path.join(SHARED, name.rstrip("/")), os.path.join(out, name.rstrip("/")))
        copy(os.path.join(ROOT, "apps", app, "web"), out)   # the app's own files win over shared ones
        page = os.path.join(out, "index.html")
        html = open(page, encoding="utf-8").read()
        open(page, "w", encoding="utf-8").write(INCLUDE.sub(include, html))
        print("assembled out/assets/%s (%s)" % (folder, app))


if __name__ == "__main__":
    main()
