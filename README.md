# Meridian Family

Five standalone Android apps: Core, Chat, Gaming, Parallel, NullCloud. Each works alone or in any combination.
Free software under the GNU General Public License version 3 (LICENSE); other people's code keeps its own licence (NOTICE). This repository is an archive: Meridian continues in Meridian-Code.

## Layout

- `apps/<app>/web` - the app's own web files (the UI and most of the logic).
- `apps/<app>/android` - the native part: Core is a Gradle project; Chat, Gaming, Parallel and NullCloud are apktool projects.
- `apps/<app>/build-java` - Java compiled into that app at build time. `added-java` is the source of classes already in its smali.
- `shared/web` - code and files used by more than one app, once. `shared.json` says which app gets which file;
  a page pulls shared code inline with `/*#include <file>#*/`.
- `shared/java` - Java compiled into the apps at build time.
- `knowledge/` - the recipe library: `sources` (the recipe archives), `pack` (Meridian cards, builder, engine).
- `brand/source` - the owner's original pictures; `tools/brand/make.py` makes the icons and logos from them.
- `docs/manual` - Aurora's manual: every part, page and control of the five apps and an answer for every problem Health can
  show. Edit the `.md` files, then `python3 tools/manual.py` (writes `manual.json`, which Core ships and imports into its Mind
  on every update). `tests/manualtest.js` fails when a problem Core can show has no answer in `troubleshooting.md`.
- `tests/`, `docs/`, `tools/`. `out/` is build output and is never in git.

Nothing is copied by hand: `python3 tools/assemble.py` builds `out/assets/` from `apps/*/web` and `shared/web`.

## Build, test, sign

- Build: push to GitHub; the `build` workflow makes five unsigned APKs (artifact `meridian-unsigned`).
  One app locally: `sh tools/build-app.sh chat|gaming|parallel|nullcloud`.
- Test: `sh tests/run.sh` (all) or `sh tests/run.sh glasstest` (one).
- Update in Termux, one command (build, sign, install): `sh tools/update.sh`. Sign only: `sh tools/sign-all.sh`. The key and its password stay with the owner, never in the repo.

## Release history and What's New

- `docs/history/README.md` is the full history of every version (2.5 to now): features, architecture and fixes, made by
  `python3 tools/history.py docs` from `docs/history/releases.json` (release notes, the site's old What's New, git).
  The in-depth write-ups of a version are in `docs/history/notes/<version>.md`.
- The website's What's New shows exactly the newest three published releases; all of them are also on the site's
  Documentation: Release history page (`history.html`, loaded on its own and lazily). `tools/update-website.sh` keeps
  both, history first. Do not add release history to the home page, What's New or Showcase.
