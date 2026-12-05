#!/data/data/com.termux/files/usr/bin/sh
# Tidy Termux's home into categories. Nothing is deleted: everything is only moved.
#   sh tidy-termux.sh          shows the plan, changes nothing
#   sh tidy-termux.sh --apply  does it
# Left where they are on purpose (Meridian and its tools look for them there):
#   meridian, meridian-site, meridian-sandbox, meridian-keys*, meridian-lib*, models, storage, go, node_modules,
#   projects, and every hidden (dot) file and folder.
# Moves: loose scripts -> ~/scripts, logs and bench results -> ~/logs, model files from ~/Models -> ~/models,
#        old Meridian-2.x copies -> ~/archive, side projects -> ~/projects. A file that .bashrc, .profile or a
#        crontab names, or that a running process uses, is not moved.
set -u
cd "$HOME" || exit 1
APPLY=0; [ "${1:-}" = "--apply" ] && APPLY=1
REFS="$(cat .bashrc .profile .bash_profile 2>/dev/null; crontab -l 2>/dev/null)"
n=0
say() { printf '%s\n' "$*"; }
used() {   # named in a startup file or a crontab, or held open by a running process
  case "$REFS" in *"$1"*) return 0;; esac
  for p in /proc/[0-9]*; do ls -l "$p/cwd" "$p/fd" 2>/dev/null | grep -q -- "$HOME/$1" && return 0; done
  return 1
}
mv_to() {  # mv_to <item> <folder>
  src="$1"; dst="$2"
  [ -e "$src" ] || return 0
  if used "$src"; then say "  keep   $src  (in use or named in .bashrc/crontab)"; return 0; fi
  if [ -e "$dst/$(basename "$src")" ]; then say "  keep   $src  ($dst already has one with that name)"; return 0; fi
  say "  move   $src  ->  ~/${dst#$HOME/}"; n=$((n+1))
  [ $APPLY = 1 ] && { mkdir -p "$dst" && mv "$src" "$dst/"; }
}
[ $APPLY = 1 ] && say "Tidying ~ (moving, never deleting):" || say "Plan (nothing changes until you add --apply):"

say "Scripts -> ~/scripts"
for f in *.sh; do [ -f "$f" ] && mv_to "$f" "$HOME/scripts"; done

say "Logs and bench results -> ~/logs"
seen=" "; for f in *.log bench-*; do case "$seen" in *" $f "*) continue;; esac; seen="$seen$f "; [ -f "$f" ] && mv_to "$f" "$HOME/logs"; done
# watch-logs stays if a script or .bashrc writes to it by name
if [ -d watch-logs ]; then
  if grep -qs watch-logs ./*.sh .bashrc .profile; then say "  keep   watch-logs  (a script writes to it by name)"; else mv_to watch-logs "$HOME/logs"; fi
fi

say "Models: ~/Models -> ~/models (one folder for all .gguf files)"
if [ -d Models ]; then
  for f in Models/* Models/.[!.]*; do [ -e "$f" ] && mv_to "$f" "$HOME/models"; done
  if [ $APPLY = 1 ]; then rmdir Models 2>/dev/null && say "  removed the empty ~/Models"; fi
fi

say "Old Meridian copies -> ~/archive"
for d in Meridian-2*; do [ -e "$d" ] && mv_to "$d" "$HOME/archive"; done

say "Side projects -> ~/projects"
for d in hf-sign navidrome termux-pr; do [ -e "$d" ] && mv_to "$d" "$HOME/projects"; done

say ""
if [ $APPLY = 1 ]; then
  say "Done: $n moved. Chat finds moved model files by itself on its next scan (Tweaks › folder button)."
  say "Home now:"; ls -1 --group-directories-first "$HOME" 2>/dev/null || ls -1 "$HOME"
else
  say "$n would move. Run again with --apply to do it."
fi
