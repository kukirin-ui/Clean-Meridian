# Meridian Family

Five standalone Android apps: Core, Chat, Gaming, Parallel, NullCloud. Each works alone or in any combination.
All rights reserved.

## Layout

- `apps/<app>/web` - the app's own web files (the UI and most of the logic).
- `apps/<app>/android` - the native part: Core is a Gradle project; Chat, Gaming, Parallel and NullCloud are apktool projects.
- `apps/<app>/build-java` - Java compiled into the apps at build time. `added-java` is the source of classes already in their smali.
- `shared/web` - code and files used by more than one app, once. `shared.json` says which apps get which shared files or folders;
  a page pulls shared code inline with `/*#include <file>#*/`.
- `shared/java` - Java compiled into the apps at build time.
- `knowledge/` - the recipe library: `sources` (the recipe archives), `pack` (Meridian cards, builder, engine).
- `brand/source` - the owner's original pictures; `tools/brand/make.py` makes the icons and logos from them.
- `tests/`, `docs/`, `tools/`. `out/` is build output and is never in git.

Nothing is copied by hand: `python3 tools/assemble.py` builds `out/assets/` from `apps/*/web` and `shared/web`.

## Build, test, sign

- Build: push to GitHub; the `build` workflow makes five unsigned APKs (artifact `meridian-unsigned`).
  One app locally: `sh tools/build-app.sh chat|gaming|parallel|nullcloud`.
- Test: `sh tests/run.sh` (all) or `sh tests/run.sh glasstest` (one).
- Offline performance inventory: `python3 tools/performance-audit.py` (static hotspot report; no source changes).
- Update in Termux, one command (build, sign, install): `sh tools/update.sh`. Sign only: `sh tools/sign-all.sh`. The key and its password stay with the owner, never in the repo.
